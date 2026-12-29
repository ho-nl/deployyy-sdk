"use client"

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react"
import { useFormState, type Control, type FieldValues } from "react-hook-form"

import { Button } from "../components/Button"
import { toast } from "../lib/toast"
import { useT } from "@deployyy/ui/I18n"

/** A submit button that loads while the form submits. */
export function SubmitButton<T extends FieldValues>({
  control,
  disabled,
  loading = false,
  children,
  ...props
}: ComponentProps<typeof Button> & { control: Control<T> }) {
  const { isSubmitting } = useFormState({ control })
  return (
    <Button
      type="submit"
      {...props}
      disabled={disabled}
      loading={isSubmitting || loading}
    >
      {children}
    </Button>
  )
}

/** The `root` error of each failed submit, in a persistent bottom-right toast. */
export function FormErrorSnackbar<T extends FieldValues>({
  control,
  action,
}: {
  control: Control<T>
  action?: ReactNode
}) {
  const t = useT()
  const id = `form-error:${useId()}`
  const { errors, submitCount } = useFormState({ control })
  const message = errors.root?.message
  const lastSubmit = useRef(0)
  const show = useEffectEvent((text: string) => {
    toast.error(text.split("\n").map(t.message).join("\n"), { id, action })
  })

  useEffect(() => {
    if (!message) {
      toast.dismiss(id)
      return
    }
    if (submitCount > 0 && submitCount !== lastSubmit.current) {
      lastSubmit.current = submitCount
      show(message)
    }
  }, [id, message, submitCount])

  return null
}

/** `children` in a bottom-right success toast after each successful submit. */
export function FormSuccessSnackbar<T extends FieldValues>({
  control,
  action,
  children,
}: {
  control: Control<T>
  /** A button beside the message, such as a link to the written item. */
  action?: ReactNode
  children: ReactNode
}) {
  const id = `form-success:${useId()}`
  const { isSubmitSuccessful, submitCount } = useFormState({ control })
  const lastSubmit = useRef(0)
  const show = useEffectEvent(() => {
    toast.success(children, { id, action })
  })

  useEffect(() => {
    if (
      isSubmitSuccessful &&
      submitCount > 0 &&
      submitCount !== lastSubmit.current
    ) {
      lastSubmit.current = submitCount
      show()
    }
  }, [isSubmitSuccessful, submitCount])

  return null
}
