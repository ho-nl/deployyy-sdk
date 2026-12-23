import { useEffect, useState } from "react"
import {
  useForm,
  useFormState,
  useWatch,
  type DefaultValues,
  type FieldValues,
  type Path,
  type UseFormProps,
  type UseFormReturn,
} from "react-hook-form"
import { useMutation, type UseMutationConfig } from "react-relay"
import type { GraphQLTaggedNode, MutationParameters } from "relay-runtime"

import {
  graphQLErrorMessages,
  graphQLResponseErrors,
  type GraphQLErrorLike,
} from "./graphqlError.ts"
import { storedValues } from "./storedValues.ts"

/**
 * Commits the mutation; resolves to the response, or to null after it sets the errors. `onRefusal` reads the response
 * errors first, and a true result sets no error.
 */
export type Mutate<M extends MutationParameters> = (
  config: Omit<UseMutationConfig<M>, "onCompleted" | "onError"> & {
    onRefusal?: (errors: ReturnType<typeof graphQLResponseErrors>) => boolean
  }
) => Promise<M["response"] | null>

export type MutationForm<
  M extends MutationParameters,
  V extends FieldValues = FieldValues,
> = UseFormReturn<V> & {
  handleMutation: (
    onValid: (values: V, mutate: Mutate<M>, fields: FormData | undefined) => unknown
  ) => ReturnType<UseFormReturn<V>["handleSubmit"]>
}

/**
 * A react-hook-form form for one Relay mutation. `handleMutation` validates the
 * fields, then calls the handler with the values, `mutate` and the native fields of the submitted form.
 * A response error with `extensions.field` sets the error of that form field; each other error sets the `root` error,
 * with the `extensions.code` of the first one as its `type`.
 */
export function useMutationForm<M extends MutationParameters, V extends FieldValues = FieldValues>(
  mutation: GraphQLTaggedNode,
  props?: UseFormProps<V>
): MutationForm<M, V> {
  // A mutation payload updates `values`; the success state of that submit stays.
  const form = useForm<V>({
    ...props,
    resetOptions: { keepIsSubmitSuccessful: true, keepSubmitCount: true, ...props?.resetOptions },
  })
  const mutate = useFormMutation<M, V>(form, mutation)
  return {
    ...form,
    handleMutation: (onValid) => (event) => {
      // The form disables its controls while it submits, and FormData skips disabled controls.
      const fields =
        event?.target instanceof HTMLFormElement ? new FormData(event.target) : undefined
      return form.handleSubmit((values) => onValid(values, mutate, fields))(event)
    },
  }
}

/** The `mutate` of another mutation of `form`, such as a second owner; it sets the errors of `form` as `useMutationForm()` does. */
export function useFormMutation<M extends MutationParameters, V extends FieldValues = FieldValues>(
  form: UseFormReturn<V>,
  mutation: GraphQLTaggedNode
): Mutate<M> {
  const [commit] = useMutation<M>(mutation)
  const fail = (error: GraphQLErrorLike) => {
    const values = form.getValues()
    const errors = graphQLResponseErrors(error)
    const unplaced = errors.filter((payload) => {
      const field = payload.extensions?.field
      if (typeof field !== "string" || !isField(values, field)) return true
      form.setError(field, { type: "server", message: payload.message })
      return false
    })
    if (errors.length && !unplaced.length) return
    const code = unplaced[0]?.extensions?.code
    form.setError("root", {
      type: typeof code === "string" ? code : "server",
      message: graphQLErrorMessages(unplaced.length ? unplaced : error).join("\n"),
    })
  }
  return ({ onRefusal, ...config }) =>
    new Promise((resolve) => {
      const refuse = (error: GraphQLErrorLike) => {
        if (!onRefusal?.(graphQLResponseErrors(error))) fail(error)
        resolve(null)
      }
      commit({
        ...config,
        onCompleted: (response, errors) => {
          if (errors?.length) return refuse(errors)
          resolve(response)
        },
        onError: refuse,
      })
    })
}

export type PageForm<
  M extends MutationParameters,
  V extends FieldValues = FieldValues,
> = MutationForm<M, V> & {
  /** True while a form value differs from its stored value. The save bar shows while it is true. */
  changed: boolean
  /** Sets each field to its stored value. */
  discard: () => void
  /**
   * A submit that calls `save` with the changed fields, or discards when no field changed. After `save` resolves to a
   * response, the form holds the submitted values.
   */
  handleSave: (
    save: (changes: Partial<V>, mutate: Mutate<M>, values: V) => Promise<unknown>
  ) => ReturnType<UseFormReturn<V>["handleSubmit"]>
}

/**
 * The form of a page with a save bar, for one Relay mutation, with `stored` from the fragment. A change of `stored`
 * sets each field that the person did not edit, and keeps each edit. Each comparison uses `sameValue()`.
 */
export function usePageForm<M extends MutationParameters, V extends FieldValues>(
  mutation: GraphQLTaggedNode,
  stored: V & DefaultValues<V>
): PageForm<M, V> {
  const form = useMutationForm<M, V>(mutation, { defaultValues: stored })
  const [values] = useState(() => storedValues(form, stored))
  const changed = useWatch({ control: form.control, compute: values.changed })
  const { isSubmitting } = useFormState({ control: form.control })
  // A submit holds the payload until it ends: the save then moves the form values first.
  useEffect(() => {
    if (!isSubmitting) values.receive(stored)
  })
  return {
    ...form,
    changed,
    discard: values.discard,
    handleSave: (save) =>
      form.handleMutation(async (submitted, mutate) => {
        const changes = values.changes(submitted)
        if (!Object.keys(changes).length) return values.discard()
        if (await save(changes, mutate, submitted)) values.saved(submitted)
      }),
  }
}

function isField<V extends FieldValues>(values: V, name: string): name is Path<V> {
  return Object.hasOwn(values, name)
}
