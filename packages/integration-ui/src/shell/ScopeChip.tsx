"use client"

import { PlusIcon, XIcon } from "lucide-react"
import Link from "@deployyy/ui/Link"
import {
  createContext,
  use,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"

import {
  Combobox,
  ComboboxAddRow,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxTrigger,
} from "@deployyy/ui/Combobox"
import { Spinner } from "@deployyy/ui/Spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@deployyy/ui/Tooltip"
import { cn } from "@deployyy/ui/lib/utils"
import { useT } from "@deployyy/ui/I18n"

/** One item in a scope chip selector. */
export interface ScopeOption {
  value: string
  label: string
  icon?: ReactNode
}

/** Create action for a scope level: the footer row of the menu, or the chip itself when empty. */
export interface ScopeCreate {
  label: string
  href?: string
  onOpen?: () => void
  refused?: string
}

/** One level rendered by `ScopeBarView`, such as Project. */
export interface ScopeLevel {
  noun: string
  value?: string
  chosen?: ReactNode
  options: readonly ScopeOption[]
  onPick: (value: string) => void
  onRemove?: () => void
  disabled?: string
  pending?: boolean
  create?: ScopeCreate
}

/** Generic cascading scope chip bar for the dark top bar. */
export function ScopeBarView({
  levels,
  className,
  ...props
}: Omit<ComponentProps<"div">, "children"> & {
  levels: readonly ScopeLevel[]
}) {
  return (
    <ScopeChipRow
      data-testid="scope-bar"
      className={cn(
        "flex min-w-0 [scrollbar-width:none] items-center gap-2 overflow-x-auto",
        className
      )}
      {...props}
    >
      {levels.map((level) => (
        <ScopeChip key={level.noun} {...level} />
      ))}
    </ScopeChipRow>
  )
}

const HoveredChip = createContext<string | null>(null)

/** The row of chips on the dark bar: one chip at a time shows its remove button on hover. */
export function ScopeChipRow(props: ComponentProps<"div">) {
  const [hovered, setHovered] = useState<string | null>(null)
  const settled = useRef(0)
  return (
    <HoveredChip value={hovered}>
      <div
        {...props}
        onPointerMove={(event) => {
          const chip =
            event.target instanceof Element
              ? event.target.closest("[data-chip]")?.getAttribute("data-chip")
              : null
          if (!chip || chip === hovered || event.timeStamp < settled.current)
            return
          settled.current = event.timeStamp + 250
          setHovered(chip)
        }}
        onPointerLeave={() => setHovered(null)}
      />
    </HoveredChip>
  )
}

const CHIP =
  "inline-flex h-7 max-w-56 min-w-0 items-center rounded-full bg-white/6 text-xs font-medium tracking-[-0.12px] whitespace-nowrap text-sidebar-foreground shadow-[inset_0_0_0_1px_rgb(255_255_255/0.02),inset_0_1px_1px_0_rgb(255_255_255/0.06),inset_0_0_12px_1px_rgb(255_255_255/0.06),0_1px_2px_0_rgb(0_0_0/0.1),0_0_0_1px_rgb(0_0_0/0.1)] transition-colors hover:bg-white/11 has-[[data-popup-open]]:bg-white/11"

const ADD_CHIP =
  "relative inline-flex h-7 items-center gap-1 rounded-full pr-3 pl-2 text-xs font-medium whitespace-nowrap text-sidebar-muted-foreground outline-1 -outline-offset-1 outline-[#4a4a4a] outline-dashed hover:bg-white/6 hover:outline-[#6a6a6a] focus-visible:ring-2 focus-visible:ring-sidebar-ring data-popup-open:bg-white/6 [&_svg]:size-4"

/**
 * One scope level chip on the dark top bar, matching Console's exact ScopeChip:
 * dashed `+ <noun>` when unset, solid pill with hover-revealed remove button when selected.
 */
export function ScopeChip({
  noun,
  chosen,
  value,
  options,
  onPick,
  onRemove,
  disabled,
  pending,
  create,
}: ScopeLevel) {
  const t = useT()
  const hovered = use(HoveredChip) === noun
  const [query, setQuery] = useState("")
  const popup = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const removable = !!onRemove && !disabled
  const direct = !chosen && !options.length && create
  const reason = disabled ?? (direct ? create.refused : undefined)

  const sortedOptions = [...options].sort((a, b) =>
    a.label.localeCompare(b.label)
  )

  const addLabel = (
    <>
      <span className={cn("contents", pending && "invisible")}>
        {chosen ?? (
          <>
            <PlusIcon aria-hidden />
            {noun}
          </>
        )}
      </span>
      {pending ? (
        <Spinner className="absolute top-1/2 left-1/2 size-4! -translate-x-1/2 -translate-y-1/2 [&_circle]:stroke-white/20 [&_path]:stroke-sidebar-foreground" />
      ) : null}
    </>
  )

  const picked = options.find((option) => option.value === value) ?? null

  const select = (
    <Combobox<ScopeOption>
      items={sortedOptions}
      open={open}
      onOpenChange={setOpen}
      value={null}
      onValueChange={(option) => {
        if (option) onPick(option.value)
      }}
      inputValue={query}
      onInputValueChange={(next) => {
        if (popup.current && !query)
          popup.current.style.width = getComputedStyle(popup.current).width
        setQuery(next)
      }}
      itemToStringLabel={(option) => option.label}
      disabled={!!disabled}
    >
      <ComboboxTrigger
        data-testid="scope-chip"
        data-level={noun.toLowerCase()}
        aria-label={
          chosen
            ? `${noun}: ${picked?.label ?? value}`
            : t("Select {noun}", { noun: noun.toLowerCase() })
        }
        aria-busy={pending || undefined}
        className={
          chosen
            ? "relative flex h-full min-w-0 items-center gap-1.5 rounded-full pr-2.5 pl-1.5 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            : ADD_CHIP
        }
      >
        {addLabel}
      </ComboboxTrigger>
      <ComboboxContent
        ref={popup}
        className="w-max max-w-[min(--spacing(72),var(--available-width))] min-w-(--anchor-width) overflow-hidden p-0"
        disableAnchorTracking
      >
        <ComboboxSearch placeholder={t("Search")} autoFocus items={options.length} />
        <ComboboxEmpty className="py-3">{t("No match")}</ComboboxEmpty>
        <ComboboxList className="p-1">
          {(option: ScopeOption) => (
            <ComboboxItem key={option.value} value={option}>
              {option.icon}
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
        {!create ? null : create.refused ? (
          <Tooltip>
            <TooltipTrigger
              render={<span className="block cursor-not-allowed" />}
            >
              <ComboboxAddRow disabled className="pointer-events-none">
                {create.label}
              </ComboboxAddRow>
            </TooltipTrigger>
            <TooltipContent>{create.refused}</TooltipContent>
          </Tooltip>
        ) : (
          <ComboboxAddRow
            render={
              create.href ? (
                <Link prefetch={false} href={create.href} />
              ) : undefined
            }
            onClick={() => {
              setOpen(false)
              create.onOpen?.()
            }}
          >
            {create.label}
          </ComboboxAddRow>
        )}
      </ComboboxContent>
    </Combobox>
  )

  const chip = direct ? (
    <span className={cn(reason && "pointer-events-none opacity-40")}>
      {create.href && !reason ? (
        <Link
          prefetch={false}
          href={create.href}
          data-testid="scope-chip"
          data-level={noun.toLowerCase()}
          aria-label={create.label}
          className={ADD_CHIP}
        >
          {addLabel}
        </Link>
      ) : (
        <button
          type="button"
          data-testid="scope-chip"
          data-level={noun.toLowerCase()}
          aria-label={create.label}
          aria-busy={pending || undefined}
          disabled={!!reason}
          className={ADD_CHIP}
          onClick={create.onOpen}
        >
          {addLabel}
        </button>
      )}
    </span>
  ) : chosen ? (
    <span
      data-chip={noun}
      data-hovered={hovered || undefined}
      className={cn(
        CHIP,
        "group/chip",
        disabled && "pointer-events-none bg-white/3 opacity-40 shadow-none"
      )}
    >
      {select}
      {removable ? (
        <button
          type="button"
          aria-label={t("Remove {noun}", { noun: noun.toLowerCase() })}
          className="flex h-5 w-0 shrink-0 items-center justify-center overflow-hidden rounded-full opacity-0 transition-[width,margin,opacity] duration-250 ease-emphasized outline-none group-data-hovered/chip:mr-1 group-data-hovered/chip:-ml-2 group-data-hovered/chip:w-5 group-data-hovered/chip:opacity-100 hover:bg-white/14 focus-visible:mr-1 focus-visible:-ml-2 focus-visible:w-5 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-sidebar-ring motion-reduce:transition-none [&_svg]:size-3.5 [&_svg]:shrink-0"
          onClick={onRemove}
        >
          <XIcon aria-hidden />
        </button>
      ) : null}
    </span>
  ) : (
    select
  )

  return reason ? (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex cursor-not-allowed" />}>
        {chip}
      </TooltipTrigger>
      <TooltipContent>{reason}</TooltipContent>
    </Tooltip>
  ) : (
    chip
  )
}
