"use client"

import { CopyIcon, EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import * as React from "react"
import { useForm } from "react-hook-form"

import { Alert } from "@deployyy/ui/Alert"
import { Button } from "@deployyy/ui/Button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
  useDialogItem,
} from "@deployyy/ui/Dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { FieldVariant } from "@deployyy/ui/form/fieldVariant"
import { SubmitButton } from "@deployyy/ui/form/formStatus"
import { TextField } from "@deployyy/ui/form/textFields"

import { useTableViews } from "../hooks/useTableViews.ts"

export type SidebarViewActionTarget = {
  id: string
  name: string
  query: string
  columns: readonly string[]
  table: string
  baseHref: string
  saved: boolean
}

type ViewDraft = {
  id?: string
  name: string
  query: string
  columns: readonly string[]
  table: string
  baseHref: string
}

/**
 * Abstract, extensible sidebar table-view actions (`...` hover menu with
 * Rename, Duplicate, Delete) backed by the shared Operator `TableView` mutations.
 */
export function useSidebarViewActions({
  teamSlug,
  table,
  activeView,
}: {
  teamSlug: string
  table: string
  activeView: string | null
}) {
  const router = useRouter()
  const { teamViews, views } = useTableViews(teamSlug, table)
  const saving = useDialogItem<ViewDraft>()
  const deleting = useDialogItem<SidebarViewActionTarget>()
  const [removing, setRemoving] = React.useState(false)
  const [deleteError, setDeleteError] = React.useState("")
  const form = useForm<{ name: string }>({ defaultValues: { name: "" } })

  const openDraft = (draft: ViewDraft) => {
    form.reset({ name: draft.name })
    saving.show(draft)
  }

  const renderMenu = (target: SidebarViewActionTarget) => (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={`More actions for ${target.name}`}
            onClick={(event) => event.stopPropagation()}
            className="absolute top-1 right-1 flex size-[22px] items-center justify-center rounded-element text-sidebar-muted-foreground opacity-0 transition-opacity duration-150 group-focus-within/menu-sub-item:opacity-100 group-hover/menu-sub-item:opacity-100 hover:bg-sidebar-hover hover:text-sidebar-accent-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid data-popup-open:opacity-100 sidebar-folded:hidden"
            data-testid="sidebar-view-actions"
          />
        }
      >
        <EllipsisIcon className="size-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="right" sideOffset={6}>
        {target.saved ? (
          <DropdownMenuItem
            onClick={() =>
              openDraft({
                id: target.id,
                name: target.name,
                query: target.query,
                columns: target.columns,
                table: target.table,
                baseHref: target.baseHref,
              })
            }
            data-testid="sidebar-view-rename"
          >
            <PencilIcon aria-hidden />
            Rename view
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          onClick={() =>
            openDraft({
              name: `Copy of ${target.name}`,
              query: target.query,
              columns: target.columns,
              table: target.table,
              baseHref: target.baseHref,
            })
          }
          data-testid="sidebar-view-duplicate"
        >
          <CopyIcon aria-hidden />
          Duplicate view
        </DropdownMenuItem>
        {target.saved ? (
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              setDeleteError("")
              deleting.show(target)
            }}
            data-testid="sidebar-view-delete"
          >
            <Trash2Icon aria-hidden />
            Delete view
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const dialogs = (
    <>
      <Dialog {...saving.root}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={saving.item?.id ? PencilIcon : CopyIcon}>
              {saving.item?.id ? "Rename view" : "Duplicate view"}
            </DialogTitle>
          </DialogHeader>
          <FieldVariant value="pill">
            <form
              noValidate
              className="grid gap-2"
              onSubmit={form.handleSubmit(async ({ name }) => {
                const next = saving.item
                const trimmed = name.trim()
                if (!next || !teamViews) return
                if (!trimmed) {
                  form.setError("name", { message: "Enter a name" })
                  return
                }
                const payload = {
                  table: next.table,
                  name: trimmed,
                  query: next.query,
                  columns: [...next.columns],
                }
                const result = next.id
                  ? await teamViews.update(next.id, payload)
                  : await teamViews.create(payload)
                if ("error" in result) {
                  form.setError("name", { message: result.error })
                  return
                }
                form.reset({ name: trimmed })
                saving.close()
                if (!next.id) {
                  router.push(
                    `${next.baseHref}?view=${encodeURIComponent(result.id)}`
                  )
                }
              })}
            >
              <TextField
                control={form.control}
                name="name"
                label="View name"
                maxLength={40}
                required
                autoFocus
              />
              <DialogFormFooter
                form={form}
                submit={
                  <SubmitButton
                    control={form.control}
                    data-testid="sidebar-view-save-submit"
                  >
                    Save
                  </SubmitButton>
                }
              />
            </form>
          </FieldVariant>
        </DialogContent>
      </Dialog>

      <Dialog {...deleting.root}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={Trash2Icon}>
              Delete view {deleting.item?.name}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Each member of the team loses this view.
          </p>
          {deleteError ? (
            <Alert variant="destructive">{deleteError}</Alert>
          ) : null}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button
              tone="critical"
              loading={removing}
              onClick={async () => {
                const gone = deleting.item
                if (!gone || !teamViews) return
                setRemoving(true)
                const result = await teamViews.remove(gone.id)
                setRemoving(false)
                if ("error" in result) {
                  setDeleteError(result.error)
                  return
                }
                setDeleteError("")
                deleting.close()
                if (activeView === gone.id) router.push(gone.baseHref)
              }}
              data-testid="sidebar-view-delete-confirm"
            >
              Delete view
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )

  return { views, teamViews, renderMenu, dialogs }
}
