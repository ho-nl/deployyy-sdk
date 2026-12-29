"use client"

import { ChevronRightIcon, ChevronsUpDownIcon, FolderIcon } from "lucide-react"
import { useContext, useId, useMemo, useState, type ReactNode } from "react"
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
  type RegisterOptions,
} from "react-hook-form"

import { CHOSEN_PILL } from "./Pill"
import { Popover, PopoverContent, PopoverTrigger } from "./Popover"
import { RadioGroup, RadioGroupItem } from "./RadioGroup"
import { ScrollArea } from "./ScrollArea"
import { SearchInput } from "./SearchInput"
import { FormFieldLayout } from "../form/FormFieldLayout"
import { FieldVariant } from "../form/fieldVariant"
import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

/** Classic form trigger look for a directory selector: input surface with folder icon and chevrons. */
export const FOLDER_BUTTON =
  "flex h-7.5 w-full min-w-0 items-center gap-2 rounded-control bg-card px-3 text-left text-sm shadow-input outline-none focus-visible:shadow-input-focus enabled:not-focus-visible:hover:bg-accent enabled:not-focus-visible:hover:shadow-input-hover disabled:cursor-not-allowed disabled:text-disabled-foreground disabled:shadow-input-disabled aria-invalid:shadow-input-critical data-popup-open:shadow-input-focus dark:focus-visible:bg-muted"

export type DirectoryNode = {
  /** Full path relative to the repository/workspace root (`""` for root, e.g. `"apps/web"`). */
  path: string
  /** Optional display label (defaults to last path segment or `"/"` for root). */
  name?: string
  /** Nested child directories. */
  children?: readonly DirectoryNode[]
}

export type DirectoryTreeProps = {
  /** Directory tree nodes (typically starting with a root node `{ path: "", children: [...] }`). */
  nodes: readonly DirectoryNode[]
  /** Currently selected directory path (`""` for root). */
  selected: string
  /** Search query; when non-empty, flattens and filters all paths matching the query. */
  search?: string
  onSelect: (path: string) => void
  /** Trailing content on the chosen row (e.g. detected framework/app badge or error). */
  chosenEnd?: ReactNode
  /** Content rendered underneath the chosen row (e.g. validation hint). */
  chosenBelow?: ReactNode
  /** Accessible label for the radio group. Defaults to `"Folders"`. */
  ariaLabel?: string
  /** Empty state message when search finds no folders. Defaults to `"No match"`. */
  emptyLabel?: string
}

function flattenNodes(nodes: readonly DirectoryNode[]): DirectoryNode[] {
  const out: DirectoryNode[] = []
  const visit = (items: readonly DirectoryNode[]) => {
    for (const item of items) {
      out.push(item)
      if (item.children?.length) visit(item.children)
    }
  }
  visit(nodes)
  return out
}

function initialExpanded(selected: string, nodes: readonly DirectoryNode[]) {
  const set = new Set<string>()
  for (const node of nodes) {
    if (node.path === "") set.add("")
  }
  if (selected) {
    const parts = selected.split("/")
    for (let i = 0; i < parts.length; i += 1) {
      set.add(parts.slice(0, i).join("/"))
    }
  }
  return set
}

/**
 * Expandable & searchable folder radio tree extracted from Deployyy Console's `RepositoryFolders`.
 */
export function DirectoryTree({
  nodes,
  selected,
  search = "",
  onSelect,
  chosenEnd,
  chosenBelow,
  ariaLabel: ownAriaLabel,
  emptyLabel: ownEmptyLabel,
}: DirectoryTreeProps) {
  const t = useT()
  const emptyLabel = ownEmptyLabel ?? t("No match")
  const ariaLabel = ownAriaLabel ?? t("Folders")
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() =>
    initialExpanded(selected, nodes)
  )

  const toggle = (path: string) => {
    setExpanded((before) => {
      const after = new Set(before)
      if (!after.delete(path)) after.add(path)
      return after
    })
  }

  const query = search.trim().toLowerCase()
  const found = useMemo(() => {
    if (!query) return null
    return flattenNodes(nodes).filter((node) => {
      const display = (node.name ?? (node.path || "/")).toLowerCase()
      return (
        node.path.toLowerCase().includes(query) || display.includes(query)
      )
    })
  }, [nodes, query])

  const renderRow = (
    node: DirectoryNode,
    depth: number,
    expandable: boolean
  ) => {
    const chosen = node.path === selected
    const hasChildren = Boolean(node.children?.length)
    const open = expanded.has(node.path)
    const label = expandable
      ? (node.name ?? (node.path.split("/").at(-1) || "/"))
      : (node.path || "/")

    return (
      <li key={node.path || "__root__"}>
        <div
          className="flex items-center gap-0.5"
          style={{ paddingLeft: `${depth * 1.25}rem` }}
        >
          {expandable ? (
            hasChildren ? (
              <button
                type="button"
                aria-label={label}
                aria-expanded={open}
                onClick={() => toggle(node.path)}
                className="rounded-tag p-1 text-muted-foreground hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <ChevronRightIcon
                  className={cn(
                    "size-4 transition-transform",
                    open && "rotate-90"
                  )}
                />
              </button>
            ) : (
              <span className="inline-block size-6 shrink-0" aria-hidden />
            )
          ) : null}
          <label
            className={cn(
              "flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-element px-2 py-1.5 text-sm hover:bg-muted has-focus-visible:bg-muted",
              chosen && "bg-muted font-medium"
            )}
          >
            <RadioGroupItem value={node.path} />
            <span className="truncate">{label}</span>
            {chosen && chosenEnd ? (
              <span className="ml-auto flex shrink-0 items-center gap-2 font-normal">
                {chosenEnd}
              </span>
            ) : null}
          </label>
        </div>
        {chosen && chosenBelow ? (
          <div
            style={{
              paddingLeft: `${depth * 1.25 + (expandable ? 2.25 : 0.5)}rem`,
            }}
          >
            {chosenBelow}
          </div>
        ) : null}
        {expandable && hasChildren && open ? (
          <ul>
            {node.children!.map((child) => renderRow(child, depth + 1, true))}
          </ul>
        ) : null}
      </li>
    )
  }

  return (
    <RadioGroup
      aria-label={ariaLabel}
      value={selected}
      onValueChange={(path) => onSelect(String(path))}
      className="block"
    >
      {found ? (
        found.length ? (
          <ul>{found.map((node) => renderRow(node, 0, false))}</ul>
        ) : (
          <p className="px-2 py-1.5 text-sm text-muted-foreground">
            {emptyLabel}
          </p>
        )
      ) : (
        <ul>{nodes.map((node) => renderRow(node, 0, true))}</ul>
      )}
    </RadioGroup>
  )
}

export type DirectoryPickerProps = {
  id?: string
  value: string
  onChange: (path: string) => void
  onBlur?: () => void
  nodes: readonly DirectoryNode[]
  /** Override `FieldVariant` context (`"classic"` shows `FOLDER_BUTTON` with `FolderIcon`; `"pill"` shows `CHOSEN_PILL`). */
  variant?: "classic" | "pill"
  /** Label shown for the root path `""`. Defaults to `"/"`. */
  rootLabel?: string
  /** Trailing content on the chosen row inside the tree (e.g. detected framework/app name or error). */
  chosenEnd?: ReactNode
  /** Content rendered underneath the chosen row inside the tree. */
  chosenBelow?: ReactNode
  disabled?: boolean
  invalid?: boolean
  searchPlaceholder?: string
  popoverClassName?: string
  className?: string
}

/**
 * Popover directory picker with live search and expandable folder radio tree,
 * supporting both Classic (`FOLDER_BUTTON`) and Pill (`CHOSEN_PILL`) variants via `FieldVariant`.
 */
export function DirectoryPicker({
  id,
  value,
  onChange,
  onBlur,
  nodes,
  variant,
  rootLabel = "/",
  chosenEnd,
  chosenBelow,
  disabled,
  invalid,
  searchPlaceholder: ownSearchPlaceholder,
  popoverClassName,
  className,
}: DirectoryPickerProps) {
  const t = useT()
  const searchPlaceholder = ownSearchPlaceholder ?? t("Search")
  const contextVariant = useContext(FieldVariant)
  const pill = (variant ?? contextVariant) === "pill"
  const [search, setSearch] = useState("")

  return (
    <Popover
      onOpenChange={(open) => {
        if (open) return
        setSearch("")
        onBlur?.()
      }}
    >
      <PopoverTrigger
        id={id}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(pill ? CHOSEN_PILL : FOLDER_BUTTON, className)}
      >
        {pill ? null : (
          <FolderIcon className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span className="min-w-0 truncate">{value || rootLabel}</span>
        <ChevronsUpDownIcon className="ml-auto size-4 shrink-0 text-icon-secondary" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn("w-80 gap-2 p-2", popoverClassName)}
      >
        <SearchInput
          value={search}
          onValueChange={setSearch}
          aria-label={t("Search folders")}
          placeholder={searchPlaceholder}
          autoFocus
        />
        <ScrollArea className="max-h-[min(--spacing(120),calc(var(--available-height)---spacing(14)))]">
          <DirectoryTree
            nodes={nodes}
            selected={value}
            search={search}
            onSelect={onChange}
            chosenEnd={chosenEnd}
            chosenBelow={chosenBelow}
          />
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}

export type DirectoryPickerFieldProps<TValues extends FieldValues> = {
  control: Control<TValues>
  name: FieldPath<TValues>
  label?: ReactNode
  description?: ReactNode
  nodes: readonly DirectoryNode[]
  variant?: "classic" | "pill"
  rootLabel?: string
  chosenEnd?: ReactNode
  chosenBelow?: ReactNode
  disabled?: boolean
  rules?: RegisterOptions<TValues, FieldPath<TValues>>
}

/**
 * `react-hook-form` field wrapper around `DirectoryPicker`, mirroring Console's `RootDirectoryField`.
 * Renders with `FOLDER_BUTTON` in Classic forms and `CHOSEN_PILL` inside `<InlinePills>` / `<FieldVariant value="pill">`.
 */
export function DirectoryPickerField<TValues extends FieldValues>({
  control,
  name,
  label: ownLabel,
  description,
  nodes,
  variant,
  rootLabel = "/",
  chosenEnd,
  chosenBelow,
  disabled,
  rules,
}: DirectoryPickerFieldProps<TValues>) {
  const t = useT()
  const label = ownLabel ?? t("Root directory")
  const id = useId()
  const {
    field: { value, onChange, onBlur },
    fieldState,
  } = useController({ control, name, rules })

  return (
    <FormFieldLayout
      layout={{
        id,
        label,
        description,
        error: fieldState.error,
      }}
    >
      <DirectoryPicker
        id={id}
        value={typeof value === "string" ? value : ""}
        onChange={onChange}
        onBlur={onBlur}
        nodes={nodes}
        variant={variant}
        rootLabel={rootLabel}
        chosenEnd={chosenEnd}
        chosenBelow={chosenBelow}
        disabled={disabled}
        invalid={fieldState.invalid}
      />
    </FormFieldLayout>
  )
}
