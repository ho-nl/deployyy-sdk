"use client"

import { passwordManagerProps } from "../lib/passwordManagerProps"
import {
  columnFilteringFeature,
  columnOrderingFeature,
  columnVisibilityFeature,
  constructFilterFn,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_inDateRange,
  filterFn_includesString,
  functionalUpdate,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type Column,
  type ColumnDef,
  type CellContext,
  type ColumnDefTemplate,
  type ColumnSort,
  type ColumnVisibilityState,
  type Header,
  type RowData,
  type Updater,
  type SortingState,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { useT } from "@deployyy/ui/I18n"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CirclePlusIcon,
  CircleXIcon,
  Columns3Icon,
  CornerDownLeftIcon,
  EyeIcon,
  EyeOffIcon,
  RepeatIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"
import { useForm } from "react-hook-form"

import { SubmitButton } from "../form/formStatus"
import { TextField } from "../form/textFields"
import { Button } from "./Button"
import { Checkbox } from "./Checkbox"
import {
  Dialog,
  DialogContent,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
  useDialogItem,
} from "./Dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "./DropdownMenu"
import { EmptyState } from "./EmptyState"
import { ScrollArea } from "./ScrollArea"
import { Skeleton } from "./Skeleton"
import { useLocale } from "./I18n"
import { RangePickerPanel, rangeLabel } from "./RangePicker"
import { LOCALE } from "../lib/intl"
import { translator } from "../lib/translate"
import {
  rangeOfText,
  rangeText,
  rangeTimeZone,
  type RangeOptions,
  type RangeValue,
} from "../lib/range"
import { rangeWindow } from "../lib/rangeExpression"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./Popover"
import { Spinner } from "./Spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./Tooltip"
import { useReorder } from "../hooks/useReorder"
import type { TableViewInput } from "../lib/tableViews"
import { toast } from "../lib/toast"
import { negatedValues } from "../lib/narrow"
import {
  ALL_VIEW,
  alternativeParams,
  ALTERNATIVE,
  type FieldPlace,
  insertAt,
  nextPlace,
  occurrences,
  placeAfterRemoval,
  openView,
  type ParamEntry,
  replaceParams,
  sameValues,
  type TableView,
} from "../lib/tableViews"
import { cn } from "../lib/utils"
import { useTimeZone } from "../lib/useTimeZone"
import { orderOptions } from "../lib/optionOrder"

/**
 * shadcn's data table (https://ui.shadcn.com/docs/components/base/data-table) on TanStack Table, styled as the
 * Polaris index table. The filter bar above the table holds the view select, the search field with a token per filter
 * (`meta.filter`) and the Columns menu; a header click sorts. A filter works in memory over the rows, or, with `meta.param`, in the URL for the page
 * to re-query. A table with `views` keeps each filter, the sort and the columns in the URL; another table keeps them in memory.
 *
 * Cells do not wrap: a column sizes to its content up to `meta.maxWidth`, longer text ends in an ellipsis with the
 * full text in `title`. `meta.wrap` makes the exception. A table whose columns do not fit its width shows each row as a
 * card (`globals.css`).
 */

/** One value of a `select` or `multiSelect` filter. */
export interface FilterOption {
  value: string
  label: string
  icon?: React.ReactNode
  content?: React.ReactNode
}

/** The values of a filter that its menu reads when it opens. */
export interface FilterSource {
  /** The element that reads the values that match `search` and renders each through `option`, inside a Suspense boundary of the menu. */
  options: (
    search: string,
    option: (option: FilterOption) => React.ReactNode
  ) => React.ReactNode
  /** One picked value on its token. */
  value: (value: string) => React.ReactNode
}

/** Column metadata beyond TanStack's `ColumnDef`. */
interface DataTableColumnMeta {
  /**
   * Filter in the filter bar. `select` lists the column's distinct values (labels from `filterOptions` when given; an
   * accessor returning an array lists each element, with `filterFn: "hasValue"`); `text` uses
   * `filterFn: "includesString"`, so an accessor joining a row's fields makes a row search; `dateRange` takes a from
   * and to day and uses `filterFn: "inDateRange"`, or in the URL with `time` a from and to moment; `multiSelect`
   * checks values on and off, every one on by default, and uses `filterFn: "inValues"`. The `text` filter with
   * `param: "search"`, or the first `text` filter without `param`, is the search field.
   */
  filter?: "select" | "multiSelect" | "text" | "dateRange"
  /**
   * Server filters read and write URL search parameters. A `dateRange` stores its endpoints and time zone.
   * Its `filterOptions` are presets when it has a `period` parameter.
   */
  param?:
    string | { from: string; to: string; period?: string; timezone?: string }
  range?: RangeOptions
  /** A `select` or `multiSelect` filter with `param` has the operators Is and Is not: `!` before the values in the URL. */
  negatable?: true
  /** Only a view sets the filter: the filter menu leaves the column out, and the bar shows the token of the view. */
  viewOnly?: true
  /** The server filter applies to each alternative, such as the period of the Logs. */
  eachAlternative?: true
  /**
   * The values of a `select` or `multiSelect` filter; `icon` leads the label in the list. `content`
   * takes the place of `label` in the list and on the token, and `label` stays the text of the search and the screen reader.
   */
  filterOptions?: FilterOption[]
  filterOptionOrder?: "source"
  /** The values of a `multiSelect` filter in the URL that its menu reads when it opens, in place of `filterOptions`. */
  filterSource?: FilterSource
  /** The name of the filter on its pill, and the placeholder of the search field, e.g. "Search projects". */
  filterLabel?: string
  /** Header text when `header` is not a string; also the filter and Columns menu label. */
  label?: string
  /** Polaris IndexTable `tooltipContent`: the header text has a dotted underline and shows this text in a tooltip. */
  tooltip?: React.ReactNode
  /** The cells hold an icon: the header label is for screen readers only, and the Columns menu sorts the column. */
  iconOnly?: true
  /** A number or an amount: the header and the cells align right with tabular figures. */
  numeric?: boolean
  /** The column starts hidden; the Columns menu shows it. */
  hidden?: true
  /** The label of the group of the column, set by `DataTable` from a group column. */
  group?: string
  /** The name of the row: the column cannot hide, and it leads line 1 of a card. */
  primary?: boolean
  /**
   * The place of the value in a card. `end`: at the end of line 1 without a label, such as a date. `line`: a line of its
   * own without a label, for a value that is the item itself, such as a description. A column without a title is `end`;
   * each other column is its label and its value in the block below the lines.
   */
  card?: "end" | "line"
  /** Classes for the column's header and cells. */
  className?: string
  /** Cell content width cap, a CSS length. Default `DEFAULT_MAX_WIDTH`, and none for a column with a number of lines in `wrap`. */
  maxWidth?: string
  /** The column takes the free width of the table, at least 96px, and its text ends in an ellipsis at the edge of the table. */
  fill?: true
  /** The column takes the width of its content, and gives way to 12rem when the row has no room: the browser shares the room between the shrink columns by the width of their content, and the text ends in an ellipsis. */
  shrink?: true
  /**
   * Content wraps instead of truncating: `true` for multi-line text such as log lines, a number of lines for text
   * that wraps at a space or inside a long word and ends in an ellipsis after that line.
   */
  wrap?: true | number
}

/** Cell content width cap when a column sets no `meta.maxWidth`. */
const DEFAULT_MAX_WIDTH = "24rem"

const COLUMN_META: DataTableColumnMeta = {}

const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnOrderingFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    equalsString: filterFn_equalsString,
    inDateRange: filterFn_inDateRange,
    includesString: filterFn_includesString,
    // The accessor returns one value per line (per app); a row matches on any.
    hasValue: constructFilterFn({
      filter: (value: unknown, wanted: string) =>
        Array.isArray(value) && value.includes(wanted),
      autoRemove: (wanted?: string) => !wanted,
    }),
    inValues: constructFilterFn({
      filter: (value: unknown, values: string[]) =>
        values.includes(String(value)),
      autoRemove: (values?: string[]) => !values?.length,
    }),
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  columnMeta: COLUMN_META,
})

export type DataTableColumn<TData extends RowData> = ColumnDef<
  typeof dataTableFeatures,
  TData,
  // Per-column value types differ.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

const noChange = () => () => {}

/** Virtual rendering for long tables: only visible rows are in the DOM. */
interface DataTableVirtual {
  /** Estimated row height before measurement, in pixels. */
  estimateSize: number
  /** Classes of an own scroll container with a height, such as `h-80`. Without it, the table scrolls with the page. */
  className?: string
  /**
   * Start at the last row and stay pinned while scrolled to the bottom;
   * appended rows scroll into view smoothly.
   */
  followEnd?: boolean
  /** With `followEnd`: called when the table starts or stops following the last row. */
  onFollowChange?: (following: boolean) => void
  /** With `followEnd`: a button label for rows appended while scrolled up. */
  appendedLabel?: (count: number) => string
  /** Called on scroll to the first row, to load earlier rows. */
  onStart?: () => void
  /** Full-width row above the first row, e.g. "Loading earlier lines". */
  start?: React.ReactNode
  /** Full-width row below the last row, e.g. a live loader. */
  end?: React.ReactNode
  /** Scrolls the row with this id to the middle; a new `key` scrolls again. */
  scrollTo?: { row: string; key: number }
}

/** The checkbox column of a table and its bulk bar, the Polaris IndexTable bulk actions. Not with `virtual`. */
interface DataTableSelection<TData> {
  /** The ids of the selected rows. */
  selected: ReadonlySet<string>
  onChange: (selected: ReadonlySet<string>) => void
  /** The rows with a checkbox; each row when absent. */
  selectable?: (row: TData) => boolean
  /** The name of a row in the label of its checkbox. */
  label: (row: TData) => string
  /** The buttons of the bulk bar, which act on the selected rows. */
  actions: React.ReactNode
}

const SELECT_COLUMN = "select"

/** The filter bar, and the bulk bar of cards in its place. */
const TABLE_BAR =
  "m-(--table-bar-inset,0px) mb-(--table-bar-inset,--spacing(3)) flex min-h-9 min-w-0 items-center gap-1 rounded-popover bg-card p-1 shadow-container"

/** A view in the dialog "Save view as" or "Rename view": `id` is the team view that a rename changes. */
type ViewDraft = {
  id?: string
  name: string
  query: string
  columns: string[]
}

/** The result of a write of a team view: its ID, or the message of the refusal. */
type ViewWrite = Promise<{ id: string } | { error: string }>

/** The views of one list that a team saves, and their writes, from `useTableViews()`. */
export interface TeamViews {
  views: readonly TableView[]
  create: (input: TableViewInput) => ViewWrite
  update: (id: string, input: TableViewInput) => ViewWrite
  remove: (id: string) => ViewWrite
}

/** The params of a table, in the URL or in memory: each value of a param is one filter. */
type ParamStore = {
  /** The params in their order. */
  names: () => string[]
  all: (name: string) => string[]
  /** Replaces the values of each param; no values removes the param. */
  write: (values: Record<string, readonly string[]>) => void
}

/** True inside the fallback of `TableSuspense`: the rows of the table load. */
export const RowsPending = React.createContext(false)

/**
 * The rows of a table behind a Suspense boundary, such as the rows of a fragment that the page query spreads with
 * `@defer`. While they load, `fallback` renders: the same table without rows, whose `DataTable` shows the filter bar,
 * the header row and skeleton rows.
 */
export function TableSuspense({
  fallback,
  children,
}: {
  fallback: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <React.Suspense fallback={<TableRowsLoading>{fallback}</TableRowsLoading>}>
      {children}
    </React.Suspense>
  )
}

/** Each `DataTable` in `children` shows the filter bar, the header row and skeleton rows: the fallback of `TableSuspense`. */
export function TableRowsLoading({ children }: { children: React.ReactNode }) {
  return <RowsPending value={true}>{children}</RowsPending>
}

/** The rows on screen fade while the next rows load. */
const rowsClassName = (busy: boolean) =>
  cn("[&>tr>td]:transition-opacity", busy && "[&>tr>td]:opacity-50")

/** The spinner over the rows on screen while the next rows load, in the middle of the visible part of its parent. */
function RowsSpinner() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-1 flex items-center justify-center"
      data-testid="table-loading"
    >
      <span className="sticky top-1/2 bottom-1/2 rounded-full bg-background p-2 shadow-container">
        <Spinner />
      </span>
    </div>
  )
}

const SKELETON_ROWS = 5

/** Rows of the height of a row, with a bar in each cell of a column with a label. */
function SkeletonRows<TData extends RowData>({
  table,
}: {
  table: TableOf<TData>
}) {
  return Array.from({ length: SKELETON_ROWS }, (_, index) => (
    <TableRow key={index} data-skeleton="">
      {table.getVisibleLeafColumns().map((column) => (
        <TableCell key={column.id} {...cellPropsOf(column)}>
          {labelOf(column.columnDef) ? (
            <Skeleton
              className={cn(
                "my-1 h-3",
                column.columnDef.meta?.primary ? "w-32" : "w-16",
                column.columnDef.meta?.numeric && "ml-auto"
              )}
            />
          ) : null}
        </TableCell>
      ))}
    </TableRow>
  ))
}

export function DataTable<TData extends RowData>({
  id,
  columns,
  data,
  getRowId,
  emptyLabel,
  testId,
  rowTestId,
  rowProps,
  rowClassName,
  emptyTestId,
  showFooter,
  footerTestId,
  ariaLabel,
  className,
  columnMenu = true,
  variant,
  virtual,
  sticky = ["header"],
  subRow,
  groupOf,
  groupEnd,
  urlSort,
  sort,
  views,
  teamViews,
  loading,
  below,
  selection,
  opening,
  filterAlternatives,
  renderRows,
}: {
  /** Stable table name, such as the name of the saved views of the table. */
  id?: string
  /** Default server sort; the headers write the sort and direction URL parameters. */
  urlSort?: ColumnSort
  /** Default sort of the rows in memory; a header click changes it. */
  sort?: ColumnSort
  /**
   * The predefined views of a list page after "All". The table keeps each filter, the sort and the columns in the URL
   * of the surrounding `UrlFilters`, and the open view in `?view=`.
   */
  views?: readonly TableView[]
  /** The views of the list that the team saves, after the predefined views. The `id` of the table names the list. */
  teamViews?: TeamViews
  columns: DataTableColumn<TData>[]
  data: readonly TData[]
  getRowId: (row: TData) => string
  /** Shown when there are no rows and no filter is set. */
  emptyLabel: React.ReactNode
  testId?: string
  /** `data-testid` on each body row. */
  rowTestId?: string
  /** Extra `data-*` attributes per row. */
  rowProps?: (row: TData) => Record<string, string | undefined>
  /** Classes on each body row, e.g. `relative` for a stretched link. */
  rowClassName?: string
  /** Defaults to `<testId>-empty`. */
  emptyTestId?: string
  /** Render the columns' `footer`s as a totals row. */
  showFooter?: boolean
  footerTestId?: string
  /** Accessible name when no heading labels the table. */
  ariaLabel?: string
  className?: string
  /** `false` leaves out the Columns menu. */
  columnMenu?: boolean
  /** `table` keeps the columns of a short table in a narrow panel. Not with `virtual`. */
  variant?: React.ComponentProps<typeof Table>["variant"]
  virtual?: DataTableVirtual
  /** The parts that stay below the page header row while the page scrolls. */
  sticky?: readonly ("bar" | "header")[]
  /**
   * A full-width row under a row, e.g. its problem with the action that
   * fixes it; nothing renders for a null. Not with `virtual`.
   */
  subRow?: (row: TData) => React.ReactNode
  /** A full-width heading row above the first row of each group. The rows arrive in group order. Not with `virtual`. */
  groupOf?: (row: TData) => string
  /** Content at the end of the heading row of a group, such as a subtotal. */
  groupEnd?: (group: string) => React.ReactNode
  /** The rows fade and take no input, as while `UrlFilters` loads. A table without rows shows no empty state. */
  loading?: boolean
  /** Content under the table: the next-page loader or `TablePagination`. */
  below?: React.ReactNode
  selection?: DataTableSelection<TData>
  /**
   * The id of the row whose item opens in a panel, or null. Its checkbox cell shows a spinner until the panel shows
   * the item. A table without `selection` shows the spinner after the first value of the row.
   */
  opening?: string | null
  /** The API of the list reads the alternatives of the server filters as `anyOf`, from `listFilter()`. */
  filterAlternatives?: true
  /** Custom body in place of the HTML table, keeping the filter bar, views and empty state. */
  renderRows?: (
    rows: readonly TData[],
    filter: { values: (param: string) => readonly string[] }
  ) => React.ReactNode
}) {
  const t = useT()
  const url = React.useContext(UrlFilterContext)
  const pending = React.useContext(RowsPending)
  const busy = (url?.pending ?? false) || !!loading
  const [memory, setMemory] = React.useState(() => new URLSearchParams())
  const [place, setPlace] = React.useState<FieldPlace | null>(null)
  const saving = useDialogItem<ViewDraft>()
  const viewForm = useForm<{ name: string }>({ defaultValues: { name: "" } })

  // Each column of a group column carries the label of its group.
  const leafColumns = React.useMemo(
    () =>
      columns.flatMap((column) =>
        "columns" in column && column.columns
          ? column.columns.map((leaf) => ({
              ...leaf,
              meta: { ...leaf.meta, group: labelOf(column) },
            }))
          : [column]
      ),
    [columns]
  )
  // The first column, the name column and a column without a label cannot hide.
  const definitions = React.useMemo(
    () =>
      [
        ...(selection
          ? [
              {
                id: SELECT_COLUMN,
                header: "",
                enableSorting: false,
                // The cell keeps the size of a checkbox and no right padding, so a spinner or a row without a checkbox keeps the column.
                meta: { className: "w-0 pr-0" },
                cell: ({ row }) => (
                  <span className="flex size-4">
                    {opening === row.id ? (
                      <Spinner className="size-4" />
                    ) : !selection ||
                      selection.selectable?.(row.original) === false ? null : (
                      <Checkbox
                        className="z-10"
                        aria-label={t("Select {label}", { label: selection.label(row.original) })}
                        checked={selection.selected.has(row.id)}
                        onCheckedChange={(checked) => {
                          const next = new Set(selection.selected)
                          if (checked) next.add(row.id)
                          else next.delete(row.id)
                          selection.onChange(next)
                        }}
                      />
                    )}
                  </span>
                ),
              } satisfies DataTableColumn<TData>,
            ]
          : []),
        // A table without checkboxes shows the spinner of an opening row after the first value of the row.
        ...(selection || opening === undefined
          ? leafColumns
          : leafColumns.map((column, index) =>
              index
                ? column
                : {
                    ...column,
                    cell: (
                      context: CellContext<
                        typeof dataTableFeatures,
                        TData,
                        unknown
                      >
                    ) => (
                      <span className="flex min-w-0 items-center gap-2">
                        {typeof column.cell === "function"
                          ? column.cell(context)
                          : String(context.getValue() ?? "")}
                        {opening === context.row.id ? (
                          <Spinner className="size-4 shrink-0" />
                        ) : null}
                      </span>
                    ),
                  }
            )),
      ].map((column, index) =>
        index === 0 || column.meta?.primary || !labelOf(column)
          ? { enableHiding: false, ...column }
          : column
      ),
    [leafColumns, selection, opening]
  )
  // The text filter in memory that is the search field has the param `search`.
  const searchColumn =
    definitions.find(
      (column) =>
        column.meta?.filter === "text" && column.meta.param === "search"
    ) ??
    definitions.find(
      (column) =>
        column.meta?.filter === "text" && column.meta.param === undefined
    )
  /** The params of the filter of a column. */
  const paramsOf = (column: DataTableColumn<TData>): string[] => {
    const param = column.meta?.param
    if (!column.meta?.filter) return []
    if (typeof param === "object")
      return [
        param.from,
        param.to,
        param.timezone ?? "timezone",
        ...(param.period ? [param.period] : []),
      ]
    return [
      param ??
        (searchColumn && idOf(column) === idOf(searchColumn)
          ? "search"
          : idOf(column)),
    ]
  }
  const filterParams = definitions.flatMap(paramsOf)

  // `columns` holds each column with a label in its order, with `!` before a hidden column; absent, the columns of the definition show.
  const hideable = definitions.filter((column) => column.enableHiding !== false)
  const hideableIds = hideable.map(idOf)
  // A column that never shows, such as a column of a filter only, has no place.
  const movable = definitions.filter(
    (column) =>
      idOf(column) !== SELECT_COLUMN &&
      labelOf(column) &&
      !(column.enableHiding === false && column.meta?.hidden)
  )
  const movableIds = movable.map(idOf)
  /** The `columns` param of a choice in the Columns menu, also of a choice without a shown column. */
  const columnsText = (entries: readonly string[]) => entries.join(",") || ","

  // The open view. A param in the URL replaces the param of the view: each value is one filter, and an empty value removes the filters of the view.
  const teamList = teamViews?.views ?? []
  const defaultView = views?.find((each) => each.default) ?? ALL_VIEW
  const urlParams = url?.params
  const setAll = url?.setAll
  if (views && (!urlParams || !setAll))
    throw new Error("DataTable views need <UrlFilters>")
  const view =
    views && urlParams ? openView(urlParams, [...views, ...teamList]) : ALL_VIEW
  const teamView = teamList.includes(view)
  const viewValues = (param: string) =>
    param === "columns"
      ? view.columns?.length
        ? [columnsText(view.columns)]
        : []
      : new URLSearchParams(view.query).getAll(param)
  const tableParams = [
    ...filterParams,
    ALTERNATIVE,
    "sort",
    "direction",
    "columns",
  ]
  const store: ParamStore =
    views && urlParams && setAll
      ? {
          names: () => [
            ...new Set([
              ...new URLSearchParams(view.query).keys(),
              ...urlParams.keys(),
            ]),
          ],
          all: (name) =>
            urlParams.has(name)
              ? urlParams.getAll(name).filter(Boolean)
              : viewValues(name),
          write: (values) =>
            setAll(
              Object.fromEntries(
                Object.entries(values).map(([name, list]) => [
                  name,
                  (
                    name === "columns"
                      ? list.join() === viewValues(name).join()
                      : sameValues(list, viewValues(name))
                  )
                    ? []
                    : list.length
                      ? list
                      : [""],
                ])
              )
            ),
        }
      : {
          names: () => [...new Set(memory.keys())],
          all: (name) => memory.getAll(name),
          write: (values) =>
            setMemory((current) => replaceParams(current, values)),
        }
  // A table without views keeps one value of a server filter and of the sort in the URL, and each value of a server filter of an alternative.
  const serverStore: ParamStore | undefined = views
    ? store
    : urlParams && setAll && filterAlternatives
      ? {
          names: () => [...new Set(urlParams.keys())],
          all: (name) => urlParams.getAll(name).filter(Boolean),
          write: (values) => setAll(values),
        }
      : url
        ? {
            names: () => filterParams.filter((name) => url.get(name)),
            all: (name) => [url.get(name)].filter(Boolean),
            write: (values) =>
              url.set(
                Object.fromEntries(
                  Object.entries(values).map(([name, list]) => [
                    name,
                    list.at(-1) ?? "",
                  ])
                )
              ),
          }
        : undefined
  const sortStore = urlSort ? serverStore : store

  /** Each value of `param`, and whether the query of the open view holds it. */
  const occurrencesOf = (source: ParamStore, param: string) =>
    occurrences(source.all(param), viewValues(param))
  // OR joins the server filters of a list whose API reads `anyOf`, else the filters in memory. Each other filter applies to each alternative.
  const alternativeStore = filterAlternatives ? serverStore : store
  const inAlternatives = (meta: DataTableColumnMeta | undefined) =>
    !!alternativeStore &&
    !!meta?.filter &&
    (meta.param === undefined
      ? !filterAlternatives
      : !!filterAlternatives &&
        typeof meta.param === "string" &&
        !meta.eachAlternative)
  const alternativeParamNames = definitions.flatMap((column) =>
    inAlternatives(column.meta) ? paramsOf(column) : []
  )
  // The first alternative is in the plain params, the filters of the view first; each other is an `or` param.
  const first = (alternativeStore?.names() ?? [])
    .filter((name) => alternativeParamNames.includes(name))
    .flatMap((name) =>
      occurrencesOf(alternativeStore ?? store, name).map(
        ({ value, view }, index) => ({
          entry: [name, value] satisfies ParamEntry,
          index,
          view,
        })
      )
    )
  const alternatives: ParamEntry[][] = [
    first.map(({ entry }) => entry),
    ...(alternativeStore?.all(ALTERNATIVE) ?? []).map((text): ParamEntry[] => [
      ...new URLSearchParams(text),
    ]),
  ]
  const writeAlternatives = (next: readonly (readonly ParamEntry[])[]) =>
    alternativeStore?.write(alternativeParams(next, alternativeParamNames))

  // The filters in memory, one per value of a param; a `not` filter keeps the rows that do not match.
  const memoryFilters = (param: string, texts: readonly string[]) =>
    definitions.flatMap((column) => {
      const kind = column.meta?.filter
      if (!kind || column.meta?.param !== undefined) return []
      if (paramsOf(column)[0] !== param) return []
      return texts.map((text) => {
        const { not, body } = negation(text)
        return { id: idOf(column), not, value: memoryValue(kind, body) }
      })
    })
  const local = definitions.flatMap((column) => {
    const [param] = paramsOf(column)
    if (
      !param ||
      column.meta?.param !== undefined ||
      inAlternatives(column.meta)
    )
      return []
    return memoryFilters(param, store.all(param))
  })
  // A row matches one alternative of the filters in memory. The API matches the alternatives of the server filters.
  const localAlternatives = filterAlternatives
    ? []
    : alternatives
        .filter((entries) => entries.length)
        .map((entries) =>
          entries.flatMap(([param, text]) => memoryFilters(param, [text]))
        )

  const defaultSort = urlSort ?? sort
  const sortingOf = (id: string, direction: string): SortingState => {
    const column =
      definitions.find(
        (column) => idOf(column) === id && column.enableSorting !== false
      ) && id
        ? id
        : defaultSort?.id
    if (!column) return []
    return [
      {
        id: column,
        desc:
          direction === "asc"
            ? false
            : direction === "desc"
              ? true
              : (defaultSort?.desc ?? false),
      },
    ]
  }
  const sorting = sortingOf(
    sortStore?.all("sort")[0] ?? "",
    sortStore?.all("direction")[0] ?? ""
  )
  const viewSorting = sortingOf(
    viewValues("sort")[0] ?? "",
    viewValues("direction")[0] ?? ""
  )
  const setSorting = (next: ColumnSort) =>
    sortStore?.write(
      sortKey([next]) === sortKey(viewSorting)
        ? { sort: viewValues("sort"), direction: viewValues("direction") }
        : { sort: [next.id], direction: [next.desc ? "desc" : "asc"] }
    )

  const columnsParam = store.all("columns")[0] ?? ""
  const entries = columnsParam
    .split(",")
    .filter((entry) => movableIds.includes(entry.replace(/^!/, "")))
  const listed = entries.map((entry) => entry.replace(/^!/, ""))
  const order = columnsParam
    ? [...listed, ...movableIds.filter((column) => !listed.includes(column))]
    : movableIds
  const visibility: ColumnVisibilityState = {
    ...Object.fromEntries(
      definitions.flatMap((column) =>
        column.meta?.hidden ? [[idOf(column), false]] : []
      )
    ),
    ...(columnsParam
      ? Object.fromEntries(
          hideableIds.map((column) => [column, entries.includes(column)])
        )
      : {}),
  }
  // A column without a label, such as the checkboxes or an icon, keeps its place; the other columns take the other places in their order.
  const slots = order.values()
  const columnOrder = definitions.map((column) =>
    !movableIds.includes(idOf(column))
      ? idOf(column)
      : (slots.next().value ?? idOf(column))
  )

  // The columns of one group stand next to each other in the definitions.
  const columnTree = React.useMemo(
    () =>
      definitions.reduce<DataTableColumn<TData>[]>((all, column) => {
        const group = column.meta?.group
        const last = all.at(-1)
        if (!group) return [...all, column]
        if (last?.header === group && "columns" in last && last.columns)
          return [
            ...all.slice(0, -1),
            { ...last, columns: [...last.columns, column] },
          ]
        return [
          ...all,
          { id: `group:${group}`, header: group, columns: [column] },
        ]
      }, []),
    [definitions]
  )
  const table = useTable({
    features: dataTableFeatures,
    columns: columnTree,
    data,
    getRowId: (row) => getRowId(row),
    state: {
      columnOrder,
      columnVisibility: visibility,
      sorting,
    },
    enableSortingRemoval: false,
    ...(urlSort ? { manualSorting: true, enableMultiSort: false } : {}),
    onSortingChange: (updater: Updater<SortingState>) => {
      const [next] = functionalUpdate(updater, sorting)
      if (next) setSorting(next)
    },
  })
  const shown = table.getVisibleLeafColumns()
  const leaves = table.getAllLeafColumns()
  const keeps = (
    row: RowOf<TData>,
    { id, value, not }: (typeof local)[number]
  ) => {
    const filterFn = leaves.find((column) => column.id === id)?.getFilterFn()
    if (value === undefined || !filterFn) return true
    // The filtered row model resolves the filter value first, such as the lower case of `equalsString`.
    const match = filterFn(
      row,
      id,
      filterFn.resolveFilterValue?.(value) ?? value,
      () => {}
    )
    return not ? !match : match
  }
  const rows = table
    .getRowModel()
    .rows.filter(
      (row) =>
        local.every((filter) => keeps(row, filter)) &&
        (!localAlternatives.length ||
          localAlternatives.some((filters) =>
            filters.every((filter) => keeps(row, filter))
          ))
    )
  const selectable = selection
    ? rows.flatMap((row) =>
        selection.selectable?.(row.original) === false ? [] : [row.id]
      )
    : []
  // `cards` follows the width check below. In cards, the checkboxes and the bulk bar show in select mode only.
  const [cards, setCards] = React.useState(false)
  const [selecting, setSelecting] = React.useState(false)
  const selectAll = selection ? (
    <Checkbox
      aria-label={t("Select each row")}
      checked={
        !!selectable.length &&
        selectable.every((row) => selection.selected.has(row))
      }
      indeterminate={
        !!selection.selected.size &&
        !selectable.every((row) => selection.selected.has(row))
      }
      disabled={!selectable.length}
      onCheckedChange={(checked) =>
        selection.onChange(new Set(checked ? selectable : []))
      }
    />
  ) : null
  const bulkActions = selection?.selected.size ? (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="sm" />}
          data-testid="table-bulk-count"
        >
          {t("{count} selected", { count: selection.selected.size })}
          <ChevronDownIcon data-icon="inline-end" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem
            onClick={() => selection.onChange(new Set(selectable))}
          >
            {t("Select all {count}", { count: selectable.length })}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => selection.onChange(new Set())}>
            {t("Deselect all")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {selection.actions}
    </>
  ) : null
  const bulk = selection ? (
    <>
      {selectAll}
      {bulkActions ? (
        <div
          data-slot="table-bulk"
          className="absolute inset-y-0 right-0 left-[calc(var(--table-inset,0.75rem)+1rem)] z-10 flex items-center gap-1 overflow-x-auto rounded-r-control bg-muted pr-(--table-inset,0.75rem) pl-1.5 text-foreground"
        >
          {bulkActions}
        </div>
      ) : null}
    </>
  ) : null
  // A token per value of each filter that applies to each alternative, then an empty filter per column that adds a value. A client `select` or `multiSelect` with fewer than two values has no filter.
  // The filter maker of each column of the alternatives, by its param.
  const makers = new Map<
    string,
    {
      column: string
      filterAt: (
        key: string,
        text: string,
        view: boolean,
        save: (text: string) => void
      ) => Filter
    }
  >()
  const sharedFilters = leaves.flatMap((column): Filter[] => {
    const meta = column.columnDef.meta
    if (!meta?.filter) return []
    const { param } = meta
    const source = param === undefined ? store : serverStore
    if (!source) return []
    const choice = meta.filter === "select" || meta.filter === "multiSelect"
    const base = {
      column: column.id,
      label: meta.filterLabel ?? fullLabelOf(column.columnDef),
      param,
      placeholder: meta.filterLabel,
      source: meta.filterSource,
      viewOnly: meta.viewOnly,
      options: !choice
        ? meta.filter === "dateRange"
          ? (meta.filterOptions ?? [])
          : []
        : orderOptions(
            meta.filterOptions ??
              [
                ...new Set(
                  data.flatMap((row, index) =>
                    [column.accessorFn?.(row, index)]
                      .flat()
                      .flatMap((value) =>
                        value != null && value !== "" ? [String(value)] : []
                      )
                  )
                ),
              ].map((value) => ({ value, label: value })),
            meta.filterOptionOrder
          ),
    }
    if (meta.filter === "dateRange" && typeof param === "object") {
      const keys = {
        from: param.from,
        to: param.to,
        timezone: param.timezone ?? "timezone",
        period: param.period,
      }
      const fields = Object.keys(keys) as (keyof RangeValue)[]
      const read = (all: (key: string) => readonly string[]): RangeValue => ({
        from: all(keys.from)[0] ?? "",
        to: all(keys.to)[0] ?? "",
        timezone: all(keys.timezone)[0] ?? "",
        period: keys.period ? (all(keys.period)[0] ?? "") : "",
      })
      const value = read(source.all)
      const saved = read(viewValues)
      return [
        {
          ...base,
          key: column.id,
          view:
            !!(value.from || value.to || value.period) &&
            fields.every((field) => value[field] === saved[field]),
          kind: "dateRange",
          range: meta.range,
          value,
          set: (next) =>
            source.write(
              Object.fromEntries(
                fields.flatMap((field) => {
                  const key = keys[field]
                  return key ? [[key, next[field] ? [next[field]] : []]] : []
                })
              )
            ),
        },
      ]
    }
    if (typeof param === "object") return []
    const name = paramsOf(column.columnDef)[0] ?? column.id
    const values = occurrencesOf(source, name)
    // A column with one value has no choice, and the bar shows its filter only while the filter holds a value.
    if (
      !param &&
      base.options.length < 2 &&
      choice &&
      !values.some(({ value }) => value)
    )
      return []
    const write = (index: number, value: string) =>
      source.write({
        [name]: values
          .map((each) => each.value)
          .toSpliced(index, 1, ...(value ? [value] : [])),
      })
    const filterAt = (
      key: string,
      text: string,
      view: boolean,
      save: (text: string) => void
    ): Filter => {
      const common = { ...base, key, view }
      if (param !== undefined) {
        // A range in one param: its preset, or its endpoints and time zone.
        if (meta.filter === "dateRange")
          return {
            ...common,
            kind: "dateRange",
            range: meta.range,
            value: rangeOfText(text),
            set: (value) => save(rangeText(value)),
          }
        if (meta.filter === "text")
          return {
            ...common,
            kind: "text",
            value: text,
            set: (value) => save(value),
          }
        const { not, values: picked } = meta.negatable
          ? negatedValues(text)
          : { not: false, values: text.split(",").filter(Boolean) }
        const operators = meta.negatable
          ? {
              negation: {
                not,
                set: (next: boolean) => save(negatedParam(next, picked)),
              },
            }
          : {}
        const put = (next: string[]) =>
          save(next.length ? negatedParam(not, next) : "")
        return meta.filter === "multiSelect"
          ? {
              ...common,
              ...operators,
              kind: "multiSelect",
              value: picked,
              set: put,
            }
          : {
              ...common,
              ...operators,
              kind: "select",
              value: meta.negatable ? picked.join(",") : text,
              set: (value) => put(value ? [value] : []),
            }
      }
      // A filter in memory: `!` before its value for Is not.
      const { not, body } = negation(text)
      const put = (next: string, except = not) =>
        save(next || except ? `${except ? "!" : ""}${next}` : "")
      const operators = {
        negation: { not, set: (next: boolean) => put(body, next) },
      }
      if (meta.filter === "dateRange")
        return {
          ...common,
          ...operators,
          kind: "dateRange",
          range: meta.range,
          value: rangeOfText(body),
          set: (value) => put(rangeText(value)),
        }
      if (meta.filter === "multiSelect")
        return {
          ...common,
          ...operators,
          kind: "multiSelect",
          value: body ? body.split(",").map(unescapeValue) : [],
          set: (values) => put(values.map(escapeValue).join(",")),
        }
      return {
        ...common,
        ...operators,
        kind: meta.filter === "text" ? "text" : "select",
        value: body,
        set: (value: string) => put(value),
      }
    }
    if (inAlternatives(meta)) {
      makers.set(name, { column: column.id, filterAt })
      return []
    }
    return [
      ...values.map((each, index) =>
        filterAt(`${column.id}#${index}`, each.value, each.view, (value) =>
          write(index, value)
        )
      ),
      filterAt(`${column.id}#${values.length}`, "", false, (value) =>
        write(values.length, value)
      ),
    ]
  })
  // A token per filter of each alternative, after the filters that apply to each alternative.
  const viewAlternatives = occurrencesOf(
    alternativeStore ?? store,
    ALTERNATIVE
  ).map(({ view }) => view)
  const alternativeFilters = alternatives.flatMap((entries, at) =>
    entries.flatMap(([param, text], index): Filter[] => {
      const maker = makers.get(param)
      if (!maker) return []
      return [
        {
          // A token has the key of its place, as the empty filter that adds it: in the first alternative the place of its value in its param.
          ...maker.filterAt(
            at
              ? `${maker.column}#${ALTERNATIVE}#${at}#${index}`
              : `${maker.column}#${first[index]?.index ?? index}`,
            text,
            (at ? viewAlternatives[at - 1] : first[index]?.view) ?? false,
            (value) =>
              writeAlternatives(
                alternatives.toSpliced(
                  at,
                  1,
                  entries.toSpliced(
                    index,
                    1,
                    ...(value ? [[param, value] satisfies ParamEntry] : [])
                  )
                )
              )
          ),
          alternative: at,
          position: index,
          ...(index
            ? {
                split: () =>
                  writeAlternatives(
                    alternatives.toSpliced(
                      at,
                      1,
                      entries.slice(0, index),
                      entries.slice(index)
                    )
                  ),
              }
            : {}),
        },
      ]
    })
  )
  // The field of the bar stands at `place`, else at the end of the last alternative.
  const sizes = alternatives.map((entries) => entries.length)
  const last = alternatives.length - 1
  const field: FieldPlace =
    place && place.alternative <= last
      ? {
          alternative: place.alternative,
          index: Math.min(place.index, sizes[place.alternative] ?? 0),
        }
      : { alternative: last, index: sizes[last] ?? 0 }
  /** The filter of the param `name` without a value that adds a value at the field, with `or` after an OR at the field. Its key is the key of the token that it adds. */
  const filterAtField = (
    name: string,
    maker: NonNullable<ReturnType<typeof makers.get>>,
    or: boolean
  ): Filter => {
    const added = (value: string) =>
      insertAt(alternatives, field, [name, value], or)
    const { alternatives: next, place: after } = added("")
    const at = after.alternative
    const index = after.index - 1
    return {
      ...maker.filterAt(
        at
          ? `${maker.column}#${ALTERNATIVE}#${at}#${index}`
          : `${maker.column}#${
              (next[0] ?? [])
                .slice(0, index)
                .filter(([param]) => param === name).length
            }`,
        "",
        false,
        (value) => {
          if (!value) return
          const result = added(value)
          writeAlternatives(result.alternatives)
          setPlace(result.place)
        }
      ),
      alternative: at,
    }
  }
  const emptyFilters = [...makers].map(([name, maker]) =>
    filterAtField(name, maker, false)
  )
  /** The filter of `column` without a value after an OR at the field. */
  const startAlternative = (column: string): Filter | undefined => {
    const [name, maker] =
      [...makers].find(([, each]) => each.column === column) ?? []
    return name && maker ? filterAtField(name, maker, true) : undefined
  }
  const filters = [...sharedFilters, ...alternativeFilters, ...emptyFilters]
  // The search field edits the last search of the person in the alternative of the field, else adds one at the field; each other search is a token.
  const searches = filters.filter(
    (filter): filter is TextFilter =>
      !!searchColumn &&
      filter.column === idOf(searchColumn) &&
      (filter.alternative ?? field.alternative) === field.alternative &&
      filter.kind === "text" &&
      !filter.view
  )
  const search = searches.findLast((filter) => filter.value) ?? searches.at(-1)
  // Offered from four hideable columns.
  const menu = columnMenu && hideable.length > 3
  // A filter is set when the bar shows it. A filter on a column without a choice, such as `Owner is not System`, is not.
  const filtered = filters.some((filter) => summaryOf(filter))

  const modified =
    !!views &&
    (tableParams.some(
      (param) =>
        param !== "sort" &&
        param !== "direction" &&
        !(param === "columns"
          ? store.all(param).join() === viewValues(param).join()
          : sameValues(store.all(param), viewValues(param)))
    ) ||
      sortKey(sorting) !== sortKey(viewSorting))
  const pickView = (each: TableView) => {
    setPlace(null)
    setAll?.({
      view: each.id === defaultView.id ? [] : [each.id],
      ...Object.fromEntries(tableParams.map((param) => [param, []])),
    })
  }
  const clearFilters = () => {
    setPlace(null)
    const params = [
      ...new Set([
        ...filterParams,
        ALTERNATIVE,
        ...[...new URLSearchParams(view.query).keys()].filter(
          (param) =>
            param !== "sort" && param !== "direction" && param !== "columns"
        ),
      ]),
    ]
    const empty = Object.fromEntries(params.map((param) => [param, []]))
    store.write(empty)
    if (serverStore && serverStore !== store) serverStore.write(empty)
  }
  // The filters and the sort on screen, as the query of a view.
  const current = {
    query: new URLSearchParams(
      [...filterParams, ALTERNATIVE, "sort", "direction"].flatMap((param) =>
        store.all(param).map((value) => [param, value])
      )
    ).toString(),
    columns: columnsParam ? entries : [],
  }
  const draft = (next: ViewDraft) => {
    viewForm.reset({ name: next.name })
    saving.show(next)
  }
  const saveAsNew = () => draft({ name: "", ...current })
  const updateView = async () => {
    if (!teamViews || !id) return
    const result = await teamViews.update(view.id, {
      table: id,
      name: view.name,
      ...current,
    })
    if ("error" in result) toast.error(result.error)
  }
  const shortcut = React.useEffectEvent((event: KeyboardEvent) => {
    if (!modified || event.key.toLowerCase() !== "s") return
    if (!(event.metaKey || event.ctrlKey)) return
    event.preventDefault()
    if (teamView && !event.shiftKey) void updateView()
    else saveAsNew()
  })
  const listTable = !!views
  React.useEffect(() => {
    if (!listTable) return
    window.addEventListener("keydown", shortcut)
    return () => window.removeEventListener("keydown", shortcut)
  }, [listTable])
  const end = (
    <>
      {menu ? (
        <ColumnsMenu
          columns={order.flatMap((column) => {
            const each = leaves.find((leaf) => leaf.id === column)
            return each ? [each] : []
          })}
          visibility={visibility}
          setColumns={(next) =>
            store.write({ columns: [columnsText(next)].filter(Boolean) })
          }
          sortable={leaves.filter(
            (column) => column.getCanSort() && labelOf(column.columnDef)
          )}
          sorting={sorting}
          kindOf={(column) => sortKindOf(column, data)}
          setSorting={setSorting}
        />
      ) : null}
      {cards && selection ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSelecting(true)}
          data-testid="data-table-select"
        >
          {t("Select")}
        </Button>
      ) : null}
      {modified ? (
        <>
          <IconButton
            label={t("Reset view")}
            onClick={() => pickView(view)}
            testId="data-table-view-reset"
          >
            <RepeatIcon />
          </IconButton>
          {teamView ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="pr-1.5"
                    data-testid="data-table-view-save"
                  />
                }
              >
                {t("Save")}
                <ChevronsUpDownIcon
                  data-icon="inline-end"
                  className="text-icon-secondary"
                  aria-hidden
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-60">
                <DropdownMenuItem
                  onClick={() => void updateView()}
                  data-testid="data-table-view-update"
                >
                  <RepeatIcon aria-hidden />
                  {t("Update view")}
                  <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={saveAsNew}
                  data-testid="data-table-view-save-new"
                >
                  <CirclePlusIcon aria-hidden />
                  {t("Save as new view")}
                  <DropdownMenuShortcut>⇧⌘S</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="ghost"
              onClick={saveAsNew}
              data-testid="data-table-view-save"
            >
              {t("Save")}
            </Button>
          )}
        </>
      ) : filtered ? (
        <Button
          variant="ghost"
          onClick={clearFilters}
          data-testid="data-table-filters-clear"
        >
          {t("Clear")}
        </Button>
      ) : null}
    </>
  )
  // A table without rows and without an applied filter or view has nothing to narrow, sort or choose.
  const bar =
    (pending || rows.length || filtered || view !== ALL_VIEW || modified) &&
    (filters.length || menu || views) ? (
      <FilterBar
        search={search}
        filters={filters.filter((filter) => filter !== search)}
        startAlternative={makers.size ? startAlternative : undefined}
        field={field}
        sizes={sizes}
        moveField={setPlace}
        join={(at) =>
          writeAlternatives(
            alternatives.toSpliced(at - 1, 2, [
              ...(alternatives[at - 1] ?? []),
              ...(alternatives[at] ?? []),
            ])
          )
        }
        end={end}
      />
    ) : null
  // In select mode, the bulk bar of the cards takes the place of the filter bar.
  const shownBar =
    cards && selection && selecting ? (
      <div
        data-slot="table-bar"
        data-testid="table-bulk-bar"
        className={TABLE_BAR}
      >
        <span className="flex items-center pr-1 pl-2">{selectAll}</span>
        {bulkActions ?? (
          <span className="px-1.5 text-sm text-muted-foreground">
            {t("{count} selected", { count: 0 })}
          </span>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => {
            selection.onChange(new Set())
            setSelecting(false)
          }}
        >
          {t("Done")}
        </Button>
      </div>
    ) : (
      bar
    )
  const [barBox, setBarBox] = React.useState<HTMLDivElement | null>(null)
  // The gap between the page header row and the header row: the sticky filter bar, with the page padding above it and its margin.
  React.useLayoutEffect(() => {
    const table = barBox?.parentElement
    if (!barBox || !table) return
    const place = () =>
      table.style.setProperty(
        "--table-head-offset",
        `${barBox.getBoundingClientRect().height}px`
      )
    place()
    const observer = new ResizeObserver(place)
    observer.observe(barBox)
    return () => observer.disconnect()
  }, [barBox])
  const frameRef = React.useRef<HTMLDivElement>(null)
  const widthLine = React.useRef<HTMLDivElement>(null)
  // A table whose columns overflow its width shows cards (`data-cards`) until its width holds the width of the columns.
  const columnWidth = React.useRef(0)
  const shownColumns = shown.map((column) => column.id).join()
  React.useLayoutEffect(() => {
    const frame = frameRef.current
    const line = widthLine.current
    const box = frame?.querySelector<HTMLElement>(
      ":scope > div > [data-slot=table-container]"
    )
    if (!frame || !line || !box || variant === "table") return
    const fit = () => {
      if (
        frame.hasAttribute("data-cards") &&
        box.clientWidth < columnWidth.current
      )
        return
      frame.removeAttribute("data-cards")
      if (box.scrollWidth <= box.clientWidth) return
      columnWidth.current = box.scrollWidth
      frame.setAttribute("data-cards", "")
    }
    fit()
    // The line has no height and the width of the table container, so the switch of layout changes only deeper boxes.
    let frameId = 0
    let lastWidth = line.clientWidth
    const observer = new ResizeObserver(() => {
      if (line.clientWidth === lastWidth) return
      lastWidth = line.clientWidth
      if (frameId) return
      frameId = requestAnimationFrame(() => {
        frameId = 0
        fit()
        setCards(frame.hasAttribute("data-cards"))
      })
    })
    observer.observe(line)
    return () => {
      if (frameId) cancelAnimationFrame(frameId)
      observer.disconnect()
    }
  }, [variant, data, shownColumns])
  const stickyBar = !!bar && sticky.includes("bar")
  const stickyHeader = sticky.includes("header")
  const topBar = stickyBar ? (
    <div
      ref={setBarBox}
      className="sticky top-(--console-topbar-height) z-20 -mt-(--page-padding,0px) flow-root bg-background pt-(--page-padding,0px)"
    >
      {shownBar}
    </div>
  ) : (
    shownBar
  )
  const viewDialog = views ? (
    <>
      <Dialog {...saving.root}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {saving.item?.id ? t("Rename view") : t("Save view as")}
            </DialogTitle>
          </DialogHeader>
          <form
            className="grid gap-4"
            data-form-layout="vertical"
            onSubmit={viewForm.handleSubmit(async ({ name }) => {
              const next = saving.item
              if (!teamViews || !id || !next) return
              const input = {
                table: id,
                name,
                query: next.query,
                columns: next.columns,
              }
              const result = next.id
                ? await teamViews.update(next.id, input)
                : await teamViews.create(input)
              if ("error" in result)
                return viewForm.setError("name", { message: result.error })
              viewForm.reset({ name })
              saving.close()
              if (!next.id)
                pickView({
                  id: result.id,
                  name,
                  query: next.query,
                  columns: next.columns,
                })
            })}
          >
            <TextField
              control={viewForm.control}
              name="name"
              label={t("View name")}
              maxLength={40}
              showCharacterCount
              required
            />
            <DialogFormFooter
              form={viewForm}
              submit={
                <SubmitButton
                  control={viewForm.control}
                  disabled={!teamViews}
                  title={teamViews ? undefined : t("This list has no team views")}
                >
                  {t("Save")}
                </SubmitButton>
              }
            />
          </form>
        </DialogContent>
      </Dialog>
    </>
  ) : null
  // The filter bar holds the next filter while its rows load, so no text says that no row matches.
  const emptyState = busy ? (
    <div className="h-32" />
  ) : filtered ? (
    <EmptyState heading={t("No rows match the filter")} />
  ) : typeof emptyLabel === "string" ? (
    <EmptyState heading={emptyLabel} />
  ) : (
    emptyLabel
  )
  const empty = (
    <TableRow>
      <TableCell
        colSpan={shown.length}
        data-empty=""
        className="h-40 p-4 text-center font-medium whitespace-normal **:data-[slot=empty-state-heading]:font-medium"
        data-testid={emptyTestId ?? (testId ? `${testId}-empty` : undefined)}
      >
        {emptyState}
      </TableCell>
    </TableRow>
  )

  const skeleton = pending ? <SkeletonRows table={table} /> : null
  // A connection without a row yet shows the loader of `below`.
  const loadsBelow = !!loading && !!below && !rows.length && !url?.pending
  const spinner = busy && !pending && !loadsBelow ? <RowsSpinner /> : null

  if (renderRows) {
    return (
      <div
        data-slot="data-table"
        data-sticky-bar={stickyBar ? "" : undefined}
        className="flex min-w-0 flex-col"
      >
        {topBar}
        {viewDialog}
        <div className="relative" aria-busy={busy || undefined}>
          <div
            inert={busy}
            className={cn("transition-opacity", busy && "opacity-50")}
          >
            {rows.length ? (
              renderRows(
                rows.map((row) => row.original),
                { values: (param) => store.all(param) }
              )
            ) : (
              <div className="py-10 text-center">{emptyState}</div>
            )}
          </div>
          {spinner}
        </div>
      </div>
    )
  }

  if (virtual) {
    return (
      <div data-slot="data-table" className="contents">
        {topBar}
        {viewDialog}
        <VirtualTable
          table={table}
          rows={rows}
          virtual={virtual}
          stickyHeader={stickyHeader}
          pending={pending}
          busy={busy}
          spinner={spinner}
          skeleton={<SkeletonRows table={table} />}
          empty={skeleton ?? empty}
          header={pending || !!rows.length}
          testId={testId}
          rowTestId={rowTestId}
          rowProps={rowProps}
          rowClassName={rowClassName}
          ariaLabel={ariaLabel}
          className={className}
        />
      </div>
    )
  }

  return (
    <div
      ref={frameRef}
      data-slot="data-table"
      data-sticky-bar={stickyBar ? "" : undefined}
      data-sticky-header={stickyHeader ? "" : undefined}
      data-selecting={selecting ? "" : undefined}
      className="flex min-w-0 flex-col"
    >
      {topBar}
      {viewDialog}
      <div ref={widthLine} aria-hidden />
      <div className="relative">
        <Table
          variant={variant}
          data-testid={testId}
          aria-label={ariaLabel}
          aria-busy={busy || pending || undefined}
          className={className}
        >
          <TableHeader
            className={rows.length || pending ? undefined : "hidden"}
            data-bulk={selection?.selected.size ? "" : undefined}
          >
            <HeaderRows table={table} bulk={bulk} />
          </TableHeader>
          <TableBody inert={busy} className={rowsClassName(busy)}>
            {rows.length
              ? rows.map((row, index) => {
                  const detail = subRow?.(row.original)
                  const group = groupOf?.(row.original)
                  return (
                    <React.Fragment key={row.id}>
                      {group !== undefined &&
                      (index === 0 ||
                        groupOf?.(rows[index - 1].original) !== group) ? (
                        <TableRow
                          className="bg-muted/50"
                          data-testid={
                            rowTestId ? `${rowTestId}-group` : undefined
                          }
                        >
                          <TableCell
                            colSpan={shown.length}
                            className="text-muted-foreground"
                          >
                            <span className="flex justify-between gap-4">
                              {group}
                              {groupEnd?.(group)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ) : null}
                      <TableRow
                        data-testid={rowTestId}
                        data-state={
                          selection?.selected.has(row.id)
                            ? "selected"
                            : undefined
                        }
                        className={rowClassName}
                        {...rowProps?.(row.original)}
                      >
                        <BodyCells row={row} />
                      </TableRow>
                      {detail != null ? (
                        <TableRow
                          data-testid={
                            rowTestId ? `${rowTestId}-detail` : undefined
                          }
                          data-row={row.id}
                        >
                          <TableCell
                            colSpan={shown.length}
                            className="border-t-0 pt-0 whitespace-normal"
                          >
                            {/* The columns set the width of the table; the detail takes the width of the row. */}
                            <div className="[contain:inline-size]">
                              {detail}
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : null}
                    </React.Fragment>
                  )
                })
              : (skeleton ?? (loadsBelow ? null : empty))}
          </TableBody>
          {/* Without a shown total, the row would read "Total" and nothing. */}
          {showFooter &&
          rows.length > 0 &&
          shown.slice(1).some((column) => column.columnDef.footer) ? (
            <TableFooter
              data-testid={footerTestId}
              className={rowsClassName(busy)}
            >
              {table.getFooterGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((header) => (
                    <TableCell key={header.id} {...cellPropsOf(header.column)}>
                      {header.isPlaceholder || !header.column.columnDef.footer
                        ? null
                        : renderTemplate(
                            header.column.columnDef.footer,
                            header.getContext()
                          )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableFooter>
          ) : null}
        </Table>
        {spinner}
      </div>
      {pending ? null : below}
    </div>
  )
}

/**
 * The Polaris pagination band under a table: Previous and Next, without a label. The page number is the `pageParam`
 * of the surrounding `<UrlFilters>`.
 */
export function TablePagination({
  page,
  hasNext,
}: {
  /** The shown page, from 1. */
  page: number
  hasNext: boolean
}) {
  const t = useT()
  const paging = React.useContext(UrlFilterContext)?.paging
  if (!paging) throw new Error("TablePagination needs <UrlFilters pageParam>")
  return (
    <nav
      aria-label={t("Pages")}
      data-slot="table-pagination"
      className="flex min-h-11.25 items-center gap-0.5 border-t p-2"
    >
      {(
        [
          ["Previous", ChevronLeftIcon, page - 1, page > 1],
          ["Next", ChevronRightIcon, page + 1, hasNext],
        ] as const
      ).map(([label, Icon, target, enabled]) => (
        <Tooltip key={label}>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={t(label)}
                disabled={!enabled}
                onClick={() => paging.setPage(target)}
                className="text-icon-secondary hover:text-icon-secondary-hover"
                data-testid={`table-page-${label.toLowerCase()}`}
              />
            }
          >
            <Icon className="size-5" />
          </TooltipTrigger>
          <TooltipContent>{t(label)}</TooltipContent>
        </Tooltip>
      ))}
    </nav>
  )
}

type TableOf<TData extends RowData> = ReturnType<
  typeof useTable<typeof dataTableFeatures, TData>
>
type RowOf<TData extends RowData> = ReturnType<
  TableOf<TData>["getRowModel"]
>["rows"][number]
type ColumnOf<TData extends RowData> = Column<
  typeof dataTableFeatures,
  TData,
  unknown
>

/** The classes and the card place of the header and the cells of a column. */
function cellPropsOf<TData extends RowData>(column: ColumnOf<TData>) {
  const meta = column.columnDef.meta
  const label = fullLabelOf(column.columnDef)
  return {
    "data-column": column.id,
    "data-label": label || undefined,
    "data-card":
      column.id === SELECT_COLUMN
        ? "select"
        : meta?.primary
          ? "title"
          : !label || meta?.iconOnly
            ? "end"
            : (meta?.card ?? "field"),
    className: cn(
      meta?.numeric && "text-right tabular-nums",
      meta?.fill && "w-full max-w-0 min-w-24",
      meta?.shrink && "min-w-48",
      meta?.className
    ),
  }
}

/** The label of a column in the Columns menu, a filter and a card: the label of its group, a middle dot and its label. */
function fullLabelOf<TData extends RowData>(
  column: DataTableColumn<TData>
): string {
  const label = labelOf(column)
  return column.meta?.group && label ? `${column.meta.group} · ${label}` : label
}

/** Header text, and the filter and Columns menu label. */
function labelOf<TData extends RowData>(
  column: DataTableColumn<TData>
): string {
  return (
    column.meta?.label ??
    (typeof column.header === "string" ? column.header : (column.id ?? ""))
  )
}

/** The id that TanStack gives a column: its `id`, else its `accessorKey`, else its header text. */
function idOf<TData extends RowData>(column: DataTableColumn<TData>): string {
  return (
    column.id ??
    ("accessorKey" in column && typeof column.accessorKey === "string"
      ? column.accessorKey
      : typeof column.header === "string"
        ? column.header
        : "")
  )
}

/** The text of a filter in memory without its `!`, the mark of Is not. */
function negation(text: string): { not: boolean; body: string } {
  const not = text.startsWith("!")
  return { not, body: not ? text.slice(1) : text }
}

/** A value of a `multiSelect` in memory: a comma separates the values. */
const escapeValue = (value: string) =>
  value.replace(/%/g, "%25").replace(/,/g, "%2C")
const unescapeValue = (value: string) =>
  value.replace(/%(25|2C)/g, (_, code: string) => (code === "25" ? "%" : ","))

/** The value that the filtered row model takes for the text of a filter in memory. */
function memoryValue(
  kind: NonNullable<DataTableColumnMeta["filter"]>,
  body: string
): unknown {
  if (!body) return undefined
  if (kind === "multiSelect") return body.split(",").map(unescapeValue)
  if (kind !== "dateRange") return body
  const range = rangeWindow(rangeOfText(body), Date.now(), {
    mode: "date",
    allowFuture: true,
  })
  return range
    ? [
        new Date(range.start).toISOString(),
        new Date(range.end + 86_399_999).toISOString(),
      ]
    : undefined
}

const sortKey = ([first]: SortingState) =>
  first ? `${first.id}:${first.desc}` : ""

/** The words of the two sort directions, ascending first. */
const DIRECTIONS = {
  date: ["Oldest first", "Newest first"],
  number: ["Lowest first", "Highest first"],
  text: ["A–Z", "Z–A"],
} as const

/** The kind of the values of a column: a date, a number or text. */
function sortKindOf<TData extends RowData>(
  column: ColumnOf<TData>,
  data: readonly TData[]
): keyof typeof DIRECTIONS {
  if (column.columnDef.meta?.numeric) return "number"
  const value = data
    .map((row, index) => column.accessorFn?.(row, index))
    .find((value) => value != null && value !== "")
  if (typeof value === "number") return "number"
  return value instanceof Date ||
    (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value))
    ? "date"
    : "text"
}

/** An icon button of the filter bar with its label as tooltip. */
function IconButton({
  label,
  pressed,
  onClick,
  testId,
  children,
}: {
  label: string
  pressed?: boolean
  onClick: () => void
  testId: string
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-pressed={pressed}
            onClick={onClick}
            className="text-icon-secondary"
            data-testid={testId}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

function HeaderRows<TData extends RowData>({
  table,
  bulk,
}: {
  table: TableOf<TData>
  /** The checkbox of each row and the bulk bar, in the header of the checkbox column. */
  bulk?: React.ReactNode
}) {
  const rows = table.getHeaderGroups()
  const shown = table.getVisibleLeafColumns()
  const sortOf = (column: ColumnOf<TData>) =>
    column.getIsSorted() === "asc"
      ? "ascending"
      : column.getIsSorted() === "desc"
        ? "descending"
        : undefined
  if (rows.length < 2)
    return rows.map((group) => (
      <TableRow key={group.id}>
        {group.headers.map((header) => (
          <TableHead
            key={header.id}
            data-column={header.column.id}
            aria-sort={sortOf(header.column)}
            className={cellPropsOf(header.column).className}
          >
            {header.column.id === SELECT_COLUMN ? (
              bulk
            ) : header.isPlaceholder ? null : (
              <ColumnHeader header={header} />
            )}
          </TableHead>
        ))}
      </TableRow>
    ))
  // A column of a group stands under the label of its group, and a column without a group fills both rows.
  return rows.map((group, row) => (
    <TableRow key={group.id}>
      {group.headers.flatMap((header) => {
        const column = header.column
        const alone = column.depth === 0 && !column.columns.length
        if (alone && row > 0) return []
        const leaves = column.getLeafColumns()
        const start = leaves[0]?.id === shown[0]?.id
        const end = leaves.at(-1)?.id === shown.at(-1)?.id
        const top = alone || row === 0
        const bottom = alone || row === rows.length - 1
        return [
          <TableHead
            key={header.id}
            colSpan={header.colSpan > 1 ? header.colSpan : undefined}
            rowSpan={alone ? rows.length : undefined}
            data-column={column.id}
            aria-sort={alone || row > 0 ? sortOf(column) : undefined}
            className={cn(
              cellPropsOf(column).className,
              // The first and the last cell of a row round only the corners of the header band.
              !start && "first:rounded-l-none first:pl-1.5",
              !end && "last:rounded-r-none last:pr-1.5",
              !top && "first:rounded-tl-none last:rounded-tr-none",
              !bottom &&
                "border-b-0 first:rounded-bl-none last:rounded-br-none",
              column.columns.length > 0 && "text-center"
            )}
          >
            {column.id === SELECT_COLUMN ? (
              bulk
            ) : column.columns.length ? (
              labelOf(column.columnDef)
            ) : (
              <ColumnHeader header={header} />
            )}
          </TableHead>,
        ]
      })}
    </TableRow>
  ))
}

function BodyCells<TData extends RowData>({ row }: { row: RowOf<TData> }) {
  return row.getVisibleCells().map((cell) => (
    <TableCell key={cell.id} {...cellPropsOf(cell.column)}>
      <CellContent meta={cell.column.columnDef.meta}>
        {renderTemplate(
          cell.column.columnDef.cell ?? (() => cell.getValue()),
          cell.getContext()
        )}
      </CellContent>
    </TableCell>
  ))
}

/**
 * One cell's content, capped at the column's max width. Truncated text gets
 * its full text as `title` on hover. `overflow: clip` with a clip margin
 * keeps focus rings visible, which `overflow: hidden` would cut.
 */
function CellContent({
  meta,
  children,
}: {
  meta: DataTableColumnMeta | undefined
  children: React.ReactNode
}) {
  if (meta?.wrap === true) return children
  const lines = meta?.wrap
  return (
    <div
      data-slot="cell-content"
      className={cn(
        "overflow-clip text-ellipsis [overflow-clip-margin:0.25rem] *:data-[slot=badge]:align-top",
        lines ? "wrap-anywhere whitespace-normal" : "whitespace-nowrap"
      )}
      style={{
        maxWidth: meta?.fill
          ? "100%"
          : meta?.shrink
            ? "none"
            : (meta?.maxWidth ?? (lines ? "none" : DEFAULT_MAX_WIDTH)),
        ...(lines
          ? {
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: lines,
              overflow: "hidden",
            }
          : {}),
      }}
      onPointerEnter={titleWhenTruncated}
    >
      {meta?.shrink ? (
        <span className="grid grid-cols-[minmax(0,max-content)]">
          <span className="min-w-0 truncate">{children}</span>
        </span>
      ) : (
        children
      )}
    </div>
  )
}

function titleWhenTruncated(event: React.PointerEvent<HTMLElement>): void {
  const element = event.currentTarget
  if (
    element.scrollWidth > element.clientWidth ||
    element.scrollHeight > element.clientHeight
  ) {
    element.title = element.innerText
  } else {
    element.removeAttribute("title")
  }
}

/**
 * URL search params for server-mode filters (`meta.param`), provided by
 * `UrlFilters` (`./UrlFilters.tsx`). Kept out of this module so the table
 * renders without the Next router.
 */
export const UrlFilterContext = React.createContext<{
  get: (name: string) => string
  /** Sets or clears (`""`) params and drops the page number. */
  set: (values: Record<string, string>) => void
  /** The params of the URL, for a table with views. */
  params?: URLSearchParams
  /** Replaces each value of each param and drops the page number; no values removes the param. */
  setAll?: (values: Record<string, readonly string[]>) => void
  pending: boolean
  /** The page number in the `pageParam` of `UrlFilters`; a new page is a history entry. */
  paging?: { page: number; setPage: (page: number) => void }
} | null>(null)

/**
 * Virtual body: spacer rows above and below the visible rows keep the scroll
 * height, each drawn row is measured (wrapped lines are taller), and
 * prepended rows preserve the scroll position.
 */
function VirtualTable<TData extends RowData>({
  table,
  rows,
  virtual,
  stickyHeader,
  pending,
  busy,
  spinner,
  skeleton,
  empty,
  header,
  testId,
  rowTestId,
  rowProps,
  rowClassName,
  ariaLabel,
  className,
}: {
  table: TableOf<TData>
  rows: RowOf<TData>[]
  virtual: DataTableVirtual
  stickyHeader: boolean
  /** The rows load behind a Suspense boundary: the start and end rows wait for them. */
  pending: boolean
  /** The rows of the next filter load. */
  busy: boolean
  spinner: React.ReactNode
  /** The rows before hydration of a table that starts at its last row. */
  skeleton: React.ReactNode
  empty: React.ReactNode
  /** The header row shows: the table has rows, or skeleton rows. */
  header: boolean
  testId?: string
  rowTestId?: string
  rowProps?: (row: TData) => Record<string, string | undefined>
  rowClassName?: string
  ariaLabel?: string
  className?: string
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const own = !!virtual.className
  // The server HTML has no scroll position: the rows of a table that starts at its last row wait for the browser.
  const placed = React.useSyncExternalStore(
    noChange,
    () => true,
    () => !virtual.followEnd
  )
  const page = React.useRef<HTMLElement>(null)
  // The own scroll container, or the page scroll container around the table.
  const scrollElement = () => {
    if (own || page.current) return own ? box.current : page.current
    let element = box.current?.parentElement
    while (element && !/auto|scroll/.test(getComputedStyle(element).overflowY))
      element = element.parentElement
    page.current = element ?? null
    return page.current
  }
  // The top of the table in the page scroll container; content above it can change on each render.
  const [margin, setMargin] = React.useState(0)
  // An equal value ends the update.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useLayoutEffect(() => {
    const element = box.current
    const scroller = scrollElement()
    if (own || !element || !scroller) return
    setMargin(
      Math.round(
        element.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top +
          scroller.scrollTop
      )
    )
  })
  // Cleared only by scrolling up, so a smooth scroll to the end keeps it.
  const atEnd = React.useRef(true)
  const follow = (value: boolean) => {
    if (atEnd.current === value) return
    atEnd.current = value
    virtual.onFollowChange?.(value)
  }
  const lastTop = React.useRef(0)
  const lastHeight = React.useRef(0)
  const [appended, setAppended] = React.useState(0)
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: scrollElement,
    scrollMargin: margin,
    estimateSize: () => virtual.estimateSize,
    overscan: 12,
    getItemKey: (index) => rows[index]?.id ?? index,
  })
  const shown = table.getVisibleLeafColumns()
  const span = shown.length

  // A column that takes the width of its content keeps its widest width: the rendered rows set the content width,
  // and the row heights at that width set which rows render. A new load of the rows measures again.
  const [widths, setWidths] = React.useState<Record<string, number>>({})
  if (pending && Object.keys(widths).length) setWidths({})
  React.useLayoutEffect(() => {
    const head = box.current?.querySelector("thead")
    if (!head || pending) return
    const wider: Record<string, number> = {}
    for (const column of shown) {
      const meta = column.columnDef.meta
      if (meta?.wrap === true || meta?.fill) continue
      const cell = head.querySelector(
        `th[data-column="${CSS.escape(column.id)}"]`
      )
      const width = cell && Math.ceil(cell.getBoundingClientRect().width)
      if (width && width > (widths[column.id] ?? 0)) wider[column.id] = width
    }
    if (Object.keys(wider).length)
      setWidths((current) => ({ ...current, ...wider }))
  })

  // Not a smooth scroll: the virtualizer's size corrections on rows measured
  // during the scroll cancel it part way.
  const toEnd = () => {
    const element = scrollElement()
    follow(true)
    setAppended(0)
    if (!element) return
    if (rows.length)
      virtualizer.scrollToIndex(rows.length - 1, { align: "end" })
    element.scrollTop = element.scrollHeight
  }

  // Prepended rows shift `scrollTop` by the added height, keeping the
  // visible row in place.
  const first = rows[0]?.id
  const last = rows.at(-1)?.id
  const previous = React.useRef({ first, last, height: 0, busy })
  const height = virtualizer.getTotalSize()
  React.useLayoutEffect(() => {
    const element = scrollElement()
    const before = previous.current
    previous.current = { first, last, height, busy }
    if (!element) return
    // The rows of the next filter start at their last row.
    if (virtual.followEnd && before.busy && !busy) {
      toEnd()
      return
    }
    // Rows after the previous last row, when it is still there.
    const previousLast =
      before.last === undefined
        ? -1
        : rows.findLastIndex((row) => row.id === before.last)
    const added = previousLast < 0 ? 0 : rows.length - 1 - previousLast
    if (virtual.followEnd && atEnd.current) {
      const still = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      element.scrollTo({
        top: element.scrollHeight,
        behavior: added > 0 && !still ? "smooth" : "auto",
      })
      return
    }
    if (before.first !== first && before.last === last && before.height) {
      element.scrollTop += height - before.height
    }
    if (virtual.followEnd && added > 0) setAppended((count) => count + added)
    // `rows` changes with `first` and `last`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, last, height, virtual.followEnd, placed, busy])
  const target = virtual.scrollTo
  React.useLayoutEffect(() => {
    if (!target) return
    const index = rows.findIndex((row) => row.id === target.row)
    if (index < 0) return
    follow(false)
    virtualizer.scrollToIndex(index, { align: "center" })
    // Scrolls once per request, not when rows change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])
  const onStart = virtual.onStart
  const onScroll = React.useEffectEvent(() => {
    const element = scrollElement()
    if (!element) return
    const top = element.scrollTop
    // Pagination requires an upward scroll with stable content height.
    const up =
      top < lastTop.current && element.scrollHeight >= lastHeight.current
    lastHeight.current = element.scrollHeight
    if (element.scrollHeight - top - element.clientHeight < 24) {
      follow(true)
      if (appended) setAppended(0)
    } else if (top < lastTop.current) {
      follow(false)
    }
    lastTop.current = top
    // Only a scroll up: following the end of a short table lands near the top too.
    if (up && !busy && top < margin + 48) onStart?.()
  })
  React.useEffect(() => {
    const element = scrollElement()
    element?.addEventListener("scroll", onScroll, { passive: true })
    return () => element?.removeEventListener("scroll", onScroll)
    // The scroll container stays for the life of the table.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [own])

  const items = virtualizer.getVirtualItems()
  const top = (items[0]?.start ?? margin) - margin
  const bottom = height - ((items.at(-1)?.end ?? margin) - margin)

  return (
    <div
      ref={box}
      className={cn(
        "relative",
        own && "overflow-auto overscroll-contain",
        virtual.className
      )}
      data-testid={testId ? `${testId}-scroller` : undefined}
    >
      <div className="relative">
        <table
          data-slot="table"
          data-testid={testId}
          aria-label={ariaLabel}
          aria-busy={busy || pending || undefined}
          className={cn(
            "w-full border-separate border-spacing-0 text-sm",
            className
          )}
        >
          <colgroup>
            {shown.map((column) => (
              <col
                key={column.id}
                style={
                  widths[column.id] ? { width: widths[column.id] } : undefined
                }
              />
            ))}
          </colgroup>
          <TableHeader
            data-surface={own ? undefined : "none"}
            className={cn(
              stickyHeader &&
                (own
                  ? "sticky top-0 z-10 bg-background"
                  : "sticky top-[calc(var(--console-topbar-height)+var(--table-head-offset,0.25rem))] z-10"),
              header || !placed ? undefined : "hidden"
            )}
          >
            <HeaderRows table={table} />
          </TableHeader>
          <TableBody inert={busy} className={rowsClassName(busy)}>
            {placed && !pending && virtual.start ? (
              <TableRow>
                <TableCell colSpan={span} className="text-muted-foreground">
                  {virtual.start}
                </TableCell>
              </TableRow>
            ) : null}
            {!placed ? (
              skeleton
            ) : rows.length ? (
              <>
                {top > 0 ? <tr aria-hidden style={{ height: top }} /> : null}
                {items.map((item) => {
                  const row = rows[item.index]
                  if (!row) return null
                  return (
                    <TableRow
                      key={row.id}
                      data-index={item.index}
                      ref={virtualizer.measureElement}
                      data-testid={rowTestId}
                      className={rowClassName}
                      {...rowProps?.(row.original)}
                    >
                      <BodyCells row={row} />
                    </TableRow>
                  )
                })}
                {bottom > 0 ? (
                  <tr aria-hidden style={{ height: bottom }} />
                ) : null}
              </>
            ) : (
              empty
            )}
            {placed && !pending && virtual.end ? (
              <TableRow>
                <TableCell colSpan={span} className="text-muted-foreground">
                  {virtual.end}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </table>
        {spinner}
      </div>
      {appended > 0 && virtual.appendedLabel ? (
        <div className="pointer-events-none sticky bottom-0 flex h-0 justify-center">
          <Button
            size="sm"
            onClick={toEnd}
            className="pointer-events-auto -translate-y-[calc(100%+0.75rem)]"
            data-testid={testId ? `${testId}-appended` : undefined}
          >
            {virtual.appendedLabel(appended)}
          </Button>
        </div>
      ) : null}
    </div>
  )
}

/**
 * Calls a cell or footer template as a function. `FlexRender` mounts it as a
 * component, and columns built during render are new functions each time, so
 * every cell would remount on refresh and lose state (an action's result, an
 * open dialog). Stateful cells render their own component.
 */
function renderTemplate<TContext extends object>(
  template: ColumnDefTemplate<TContext> | undefined,
  context: TContext
): React.ReactNode {
  return typeof template === "function" ? template(context) : (template ?? null)
}

/**
 * Header label; a sortable one is a button, and a header function of a column without sorting renders a control, such as a toggle. The arrow shows on the sorted column, and on hover the direction of a
 * click. A right-aligned column has the arrow before the label.
 */
function ColumnHeader<TData extends RowData>({
  header,
}: {
  header: Header<typeof dataTableFeatures, TData, unknown>
}) {
  const t = useT()
  const column = header.column
  const label = labelOf(column.columnDef)
  const meta = column.columnDef.meta
  if (meta?.iconOnly) return <span className="sr-only">{label}</span>
  const sorted = column.getCanSort() ? column.getIsSorted() : false
  const direction = sorted || column.getNextSortingOrder()
  const Arrow = direction === "asc" ? ArrowUpIcon : ArrowDownIcon
  const arrow = (
    <Arrow
      className={cn(
        "size-3.25",
        !sorted && "opacity-0 group-hover/sort:opacity-100"
      )}
      aria-hidden
    />
  )
  const title = meta?.tooltip ? (
    <Tooltip>
      <TooltipTrigger
        render={
          <span className="underline decoration-dotted underline-offset-3" />
        }
      >
        {label}
      </TooltipTrigger>
      <TooltipContent className="font-normal">{meta.tooltip}</TooltipContent>
    </Tooltip>
  ) : (
    label
  )
  return column.getCanSort() ? (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className="group/sort inline-flex items-center gap-px rounded-[4px] align-top hover:text-foreground"
      data-testid="data-table-sort"
      data-column={column.id}
      data-sorted={sorted || undefined}
      aria-label={t("Sort by {label}", { label: fullLabelOf(column.columnDef) })}
    >
      {meta?.numeric ? arrow : null}
      {title}
      {meta?.numeric ? null : arrow}
    </button>
  ) : typeof column.columnDef.header === "function" ? (
    renderTemplate(column.columnDef.header, header.getContext())
  ) : (
    title
  )
}

/** The URL value of a `negatable` filter. */
function negatedParam(not: boolean, values: readonly string[]) {
  return `${not ? "!" : ""}${values.join(",")}`
}

/** One filter of the filter bar, in memory or in the URL. */
type Filter = {
  /** The filter among the filters of its column. */
  key: string
  column: string
  label: string
  param: DataTableColumnMeta["param"]
  placeholder: string | undefined
  options: readonly FilterOption[]
  /** The options that the menu reads when it opens. */
  source?: FilterSource
  /** The query of the open view holds the filter. */
  view?: boolean
  /** The filter menu leaves the column out. */
  viewOnly?: true
  /** The operators Is and Is not: a filter in memory, or a `negatable` filter in the URL. */
  negation?: { not: boolean; set: (not: boolean) => void }
  /** The alternative of the filter, from 0: the filters of an alternative join with AND, and the alternatives with OR. None for a filter that applies to each alternative. */
  alternative?: number
  /** Splits the alternative before this token, for a token after the first of its alternative. */
  split?: () => void
  /** The index of the filter in its alternative. */
  position?: number
} & (
  | { kind: "select"; value: string; set: (value: string) => void }
  | { kind: "multiSelect"; value: string[]; set: (value: string[]) => void }
  | { kind: "text"; value: string; set: (value: string) => void }
  | {
      kind: "dateRange"
      value: RangeValue
      set: (value: RangeValue) => void
      range?: RangeOptions
    }
)

type TextFilter = Filter & { kind: "text" }

/** The value of an applied filter as its token shows it, or `""` when the filter is not applied. */
function summaryOf(
  filter: Filter,
  timeZone?: string,
  language: Parameters<typeof rangeLabel>[2] = { t: translator({}), locale: LOCALE }
): string {
  if (filter.kind === "dateRange") {
    if (filter.value.period)
      return (
        filter.options.find((option) => option.value === filter.value.period)
          ?.label ?? filter.value.period
      )
    return rangeLabel(
      filter.value,
      filter.range?.mode ?? "date",
      language,
      rangeTimeZone(filter.value.timezone) ?? timeZone
    )
  }
  const values =
    typeof filter.value === "string" ? [filter.value] : filter.value
  return values
    .filter(Boolean)
    .map(
      (value) =>
        filter.options.find((option) => option.value === value)?.label ?? value
    )
    .join(", ")
}

/** The value of an applied filter on its token: the `content` of each picked option, else its text. */
function TokenValue({ filter, summary }: { filter: Filter; summary: string }) {
  const values =
    filter.kind === "select"
      ? [filter.value]
      : filter.kind === "multiSelect"
        ? filter.value
        : []
  const { source } = filter
  if (source)
    return (
      <span className="inline-flex items-center gap-1.5">
        {values.map((value, index) => (
          <span key={value} className="inline-flex items-center">
            <React.Suspense fallback={<Spinner className="size-3.5" />}>
              {source.value(value)}
            </React.Suspense>
            {index < values.length - 1 ? "," : null}
          </span>
        ))}
      </span>
    )
  const options = values.map((value) =>
    filter.options.find((option) => option.value === value)
  )
  if (!options.some((option) => option?.content)) return summary
  return options.map((option, index) => (
    <React.Fragment key={values[index]}>
      {index ? ", " : null}
      {option?.content ?? option?.label ?? values[index]}
    </React.Fragment>
  ))
}

function clear(filter: Filter): void {
  if (filter.kind === "dateRange")
    filter.set({ from: "", to: "", timezone: "", period: "" })
  else if (filter.kind === "multiSelect") filter.set([])
  else filter.set("")
}

/**
 * The text of a search: it writes 400ms after typing stops, or on Enter. A value that arrives from elsewhere (back, a
 * link, Clear) replaces the text; a value that the field wrote itself never does, also when it arrives late.
 */
function useDraft(value: string, commit: (value: string) => void) {
  const [draft, setDraft] = React.useState(value)
  // The last value seen, and the writes of the field that it has not shown yet.
  const [sync, setSync] = React.useState<{ seen: string; own: string[] }>({
    seen: value,
    own: [],
  })
  if (value !== sync.seen) {
    const index = sync.own.indexOf(value)
    setSync({ seen: value, own: index < 0 ? [] : sync.own.slice(index + 1) })
    if (index < 0) setDraft(value)
  }
  const write = (next: string) => {
    const text = next.trim()
    if (text === (sync.own.at(-1) ?? sync.seen)) return
    setSync((current) => ({ ...current, own: [...current.own, text] }))
    commit(text)
  }
  const pause = React.useEffectEvent(() => write(draft))
  React.useEffect(() => {
    const timer = setTimeout(pause, 400)
    return () => clearTimeout(timer)
  }, [draft])
  return {
    draft,
    setDraft,
    flush: () => write(draft),
    replace: (next: string) => {
      setDraft(next)
      write(next)
    },
  }
}

/** One row of the dropdown of the filter bar. */
interface Option {
  key: string
  label: React.ReactNode
  icon?: React.ReactNode
  checked: boolean
  pick: () => void
  /** The operator rows stand under a line. */
  operator?: boolean
}

/**
 * The Shopify search and filter field above a table: the view select, the search, a token per applied filter, and the
 * controls at the end, such as the Columns menu. A bar with more tokens than its width wraps, and the view select and
 * the controls stay on the first line. A click opens a list of the filters; typing narrows
 * it and is the search. A picked filter shows its values; arrow keys move, Enter picks, Backspace selects and then
 * removes the token before the field. Without a view, a search and filters, the controls stand at the right above the table.
 */
function FilterBar({
  search,
  filters,
  startAlternative,
  field: place,
  sizes,
  moveField,
  join,
  end,
}: {
  search: TextFilter | undefined
  /** Each filter, with a filter without a value per column that adds a value at the field. */
  filters: Filter[]
  /** The filter of a column without a value after an OR at the field, for a table with OR. */
  startAlternative?: (column: string) => Filter | undefined
  /** The place of the field in the alternatives. */
  field: FieldPlace
  /** The number of filters of each alternative. */
  sizes: readonly number[]
  /** Moves the field to a place, or to the end of the bar for null. */
  moveField: (place: FieldPlace | null) => void
  /** Joins an alternative with the alternative before it. */
  join: (alternative: number) => void
  end: React.ReactNode
}) {
  const t = useT()
  const list = React.useId()
  const locale = useLocale()
  const timeZone = useTimeZone()
  const field = React.useRef<HTMLInputElement>(null)
  // The field mounts again at each place in the bar: the list anchors on the field that is on screen.
  const [fieldNode, setFieldNode] = React.useState<HTMLInputElement | null>(
    null
  )
  const fieldRef = React.useCallback((node: HTMLInputElement | null) => {
    field.current = node
    setFieldNode(node)
  }, [])
  const optionSearch = React.useRef<HTMLInputElement>(null)
  const listbox = React.useRef<HTMLDivElement>(null)
  const line = React.useRef<HTMLDivElement>(null)
  const searchIcon = React.useRef<HTMLSpanElement>(null)
  const viewport = React.useRef<HTMLDivElement>(null)
  const popover = React.useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = React.useState(false)
  // The token of the edited filter; the list stands under the field without one.
  const [token, setToken] = React.useState<HTMLSpanElement | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<string | null>(null)
  // A click on the name of a token lists only Is and Is not, as the Shopify filter bar.
  const [operatorsOnly, setOperatorsOnly] = React.useState(false)
  const [all, setAll] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState<string>()
  const [armed, setArmed] = React.useState(false)
  const [rangeOpenedAt, setRangeOpenedAt] = React.useState(0)
  const rangePanel = React.useRef<HTMLDivElement>(null)
  // "OR" after the last token: the next picked filter starts an alternative.
  const [joining, setJoining] = React.useState(false)
  // The column of the filter that starts an alternative, before it has a value.
  const [adding, setAdding] = React.useState<string | null>(null)
  const applied = filters.filter((filter) => summaryOf(filter))
  // The token before a removed OR, by its name and value, and the OR: the token takes the focus when the OR is gone.
  const refocus = React.useRef<{ token: string; or: Element } | null>(null)
  React.useEffect(() => {
    if (!refocus.current || refocus.current.or.isConnected) return
    const { token } = refocus.current
    refocus.current = null
    ;[...(line.current?.querySelectorAll<HTMLElement>("[data-token]") ?? [])]
      .find((each) => each.dataset.token === token)
      ?.focus()
  })
  /** The token, the OR or the field that the arrow key, Home or End moves the focus to from `from`. */
  const stopFor = (from: Element, key: string) => {
    const stops = [
      ...(line.current?.querySelectorAll<HTMLElement>("[data-bar-stop]") ?? []),
    ]
    const at = stops.findIndex((stop) => stop === from)
    return key === "ArrowLeft"
      ? stops[at - 1]
      : key === "ArrowRight"
        ? stops[at + 1]
        : key === "Home"
          ? stops[0]
          : key === "End"
            ? stops.at(-1)
            : undefined
  }
  // OR follows each filter of an alternative. A filter after OR starts the part of the alternative of the field after the field.
  const canOr = !!startAlternative && place.index > 0
  // The index in `applied` of the token after the field.
  const after = applied.findIndex(
    (filter) =>
      filter.alternative !== undefined &&
      (filter.alternative > place.alternative ||
        (filter.alternative === place.alternative &&
          (filter.position ?? 0) >= place.index))
  )
  const fieldAt = after < 0 ? applied.length : after
  // The field stands right after an OR when no token of its alternative stands before it.
  const fieldAfterOr =
    place.alternative > 0 &&
    (applied[fieldAt - 1]?.alternative ?? -1) < place.alternative
  const atEnd =
    place.alternative === sizes.length - 1 &&
    place.index === (sizes.at(-1) ?? 0)
  // The word OR is no search.
  const joinWord = (text: string) => canOr && /^or$/i.test(text.trim())
  const { draft, setDraft, flush, replace } = useDraft(
    search?.value ?? "",
    (value) => {
      if (!joinWord(value)) search?.set(value)
    }
  )
  const target = joining || joinWord(draft)
  const edited =
    filters.find((filter) => filter.key === editing) ??
    (adding ? startAlternative?.(adding) : undefined)
  // A picked column edits its last token on screen in the alternative of the field, else its filter without a value. After OR, a picked column starts an alternative.
  const pickable = [
    ...new Set(
      filters
        .filter(
          (filter) => !filter.viewOnly && filter.column !== search?.column
        )
        .map((filter) => filter.column)
    ),
  ].flatMap((column) => {
    if (target) return startAlternative?.(column) ?? []
    // A column of the alternatives adds a token at the field; another column, such as the Time of the Logs, edits its one token.
    const alternatives = filters.some(
      (filter) => filter.column === column && filter.alternative !== undefined
    )
    const own = filters.filter(
      (filter) =>
        filter.column === column &&
        filter.alternative === (alternatives ? place.alternative : undefined)
    )
    return (
      applied.findLast((filter) => own.includes(filter)) ??
      own.findLast((filter) => !summaryOf(filter)) ??
      own.at(-1) ??
      []
    )
  })
  const close = () => {
    // "Is not" without a value is no filter.
    if (
      edited?.kind === "multiSelect" &&
      edited.negation?.not &&
      !edited.value.length
    )
      clear(edited)
    setOpen(false)
    setEditing(null)
    setJoining(false)
    setAdding(null)
    setOperatorsOnly(false)
    setQuery("")
    setActive(undefined)
    setAll(false)
  }
  /** Removes the filter of a token; the field keeps its place beside the other tokens. */
  const remove = (filter: Filter) => {
    clear(filter)
    if (filter.alternative !== undefined && !atEnd)
      moveField(
        placeAfterRemoval(sizes, place, {
          alternative: filter.alternative,
          index: filter.position ?? 0,
        })
      )
  }
  /** Moves the field to `next`, the end of the bar for null, with the focus. */
  const moveTo = (next: FieldPlace | null) => {
    flush()
    moveField(next)
    requestAnimationFrame(() => field.current?.focus())
  }
  const edit = (filter: Filter, operators = false) => {
    setEditing(filter.key)
    setJoining(false)
    setAdding(null)
    setOperatorsOnly(operators && !!filter.negation)
    setQuery("")
    setActive(undefined)
    setArmed(false)
    setOpen(true)
    if (filter.kind === "dateRange") {
      setRangeOpenedAt(new Date().getTime())
      requestAnimationFrame(() =>
        rangePanel.current?.querySelector("input")?.focus()
      )
    } else field.current?.focus()
  }
  // A list that the circle-plus or a token opens narrows with its own text; the search stays before it.
  const listing = all || !!edited
  const text =
    joinWord(draft) && !listing
      ? ""
      : (listing ? query : draft).trim().toLowerCase()
  const options: Option[] = !edited
    ? [
        ...orderOptions(pickable)
          .filter(
            (filter) => !text || filter.label.toLowerCase().includes(text)
          )
          .map((filter) => ({
            key: filter.column,
            label: filter.label,
            checked: false,
            pick: () => {
              // Search text that narrowed the list picks the filter and is no search.
              if (!listing && draft) replace("")
              edit(filter)
              if (target) setAdding(filter.column)
            },
          })),
        ...(canOr && !target && (!text || "or".startsWith(text))
          ? [
              {
                key: "or",
                label: t("OR"),
                checked: false,
                operator: true,
                pick: () => {
                  if (!listing && draft) replace("")
                  setJoining(true)
                  setActive(undefined)
                },
              },
            ]
          : []),
      ]
    : [
        ...(operatorsOnly
          ? []
          : edited.kind === "select"
            ? edited.options
                .filter((option) =>
                  option.label.toLowerCase().includes(query.toLowerCase())
                )
                .map((option) => ({
                  key: option.value,
                  label: option.content ?? option.label,
                  icon: option.icon,
                  checked: edited.value === option.value,
                  pick: () => {
                    edited.set(option.value)
                    close()
                    field.current?.focus()
                  },
                }))
            : edited.kind === "multiSelect"
              ? edited.options
                  .filter((option) =>
                    option.label.toLowerCase().includes(query.toLowerCase())
                  )
                  .map((option) => {
                    const checked = edited.value.includes(option.value)
                    return {
                      key: option.value,
                      label: option.content ?? option.label,
                      icon: option.icon,
                      checked,
                      pick: () => {
                        const values = checked
                          ? edited.value.filter(
                              (value) => value !== option.value
                            )
                          : [...edited.value, option.value]
                        edited.set(
                          values.length === edited.options.length &&
                            !edited.negation?.not
                            ? []
                            : values
                        )
                      },
                    }
                  })
              : edited.kind === "text"
                ? query.trim()
                  ? [
                      {
                        key: "text",
                        label: query.trim(),
                        checked: false,
                        pick: () => {
                          edited.set(query.trim())
                          close()
                        },
                      },
                    ]
                  : []
                : []),
        ...(edited.negation
          ? [false, true].map((not) => ({
              key: not ? "not" : "is",
              label: not ? t("Is not") : t("Is"),
              checked: edited.negation?.not === not,
              pick: () => edited.negation?.set(not),
              operator: true,
            }))
          : []),
      ]
  // A filter with a source lists the options that its source reads, before the operators.
  const source =
    edited?.kind === "multiSelect" && !operatorsOnly ? edited.source : undefined
  const searchOptions =
    !operatorsOnly &&
    (edited?.kind === "select" || edited?.kind === "multiSelect") &&
    (!!source || edited.options.length >= 8)
  const dateFilter = edited?.kind === "dateRange" ? edited : null
  const shown =
    open &&
    (options.length > 0 || dateFilter !== null || !!source || searchOptions)
  const wrapped = expanded || shown
  React.useLayoutEffect(() => {
    if ((wrapped || applied.length === 0) && viewport.current)
      viewport.current.scrollLeft = 0
  }, [wrapped, applied.length])
  React.useEffect(() => {
    if (!expanded) return
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      if (
        line.current?.contains(event.target) ||
        searchIcon.current?.contains(event.target) ||
        popover.current?.contains(event.target)
      )
        return
      setExpanded(false)
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, true)
  }, [expanded])
  React.useEffect(() => {
    if (shown && searchOptions) optionSearch.current?.focus()
  }, [shown, searchOptions, editing])

  const optionId = (key: string) => `${list}-${encodeURIComponent(key)}`
  const handleOptionsKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const rows = [
      ...(listbox.current?.querySelectorAll<HTMLElement>("[role=option]") ??
        []),
    ]
    const index = rows.findIndex((row) => row.id === active)
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      setOpen(true)
      if (!rows.length) return
      const next =
        event.key === "ArrowDown"
          ? rows[(index + 1) % rows.length]
          : rows[index <= 0 ? rows.length - 1 : index - 1]
      setActive(next?.id)
      next?.scrollIntoView({ block: "nearest" })
    } else if (event.key === "Enter") {
      event.preventDefault()
      if (!active && !listing && !joining && joinWord(draft)) {
        replace("")
        setJoining(true)
        return
      }
      const row =
        rows[index] ??
        (event.currentTarget.value
          ? rows.find((option) => !option.hasAttribute("data-filter-operator"))
          : undefined)
      if (row && shown) row.click()
      else if (!edited) {
        flush()
        close()
      }
    } else if (event.key === "Escape" || event.key === "Tab") {
      // Escape closes an open list first; Escape with the list closed and the field empty puts the field at the end.
      if (
        event.key === "Escape" &&
        !shown &&
        event.currentTarget === field.current &&
        !event.currentTarget.value
      )
        moveTo(null)
      if (event.key === "Escape" && !shown) setExpanded(false)
      close()
      if (event.key === "Escape" && searchOptions) field.current?.focus()
    }
  }

  if (!search && !filters.length)
    return (
      <div
        data-slot="table-bar"
        className="m-(--table-bar-inset,0px) mb-1 flex justify-end gap-1"
      >
        {end}
      </div>
    )
  const placeholder =
    applied.length || edited || (all && draft)
      ? undefined
      : (search?.placeholder ??
        (search && filters.length
          ? t("Search and filter")
          : search
            ? t("Search")
            : t("Filter")))
  // The field with the OR and the filter that it adds, at its place in the bar.
  const fieldGroup = (
    <React.Fragment key="field">
      {(joining && place.index > 0) ||
      (adding &&
        edited &&
        !summaryOf(edited) &&
        edited.alternative !== place.alternative) ? (
        <Or />
      ) : null}
      {edited && !summaryOf(edited) ? (
        <span
          ref={setToken}
          className="my-1 flex h-5 shrink-0 items-center rounded-tag bg-surface-active pr-1 pl-1.5 text-xs whitespace-nowrap"
        >
          {edited.label} {edited.negation?.not ? t("is not") : t("is")}
        </span>
      ) : null}
      {listing && draft ? (
        <span
          className="shrink-0 text-sm whitespace-pre"
          data-testid="data-table-search-text"
        >
          {draft}
        </span>
      ) : null}
      <input
        {...passwordManagerProps(undefined)}
        ref={fieldRef}
        type="text"
        role="combobox"
        aria-expanded={shown && !searchOptions}
        aria-controls={searchOptions ? undefined : list}
        aria-autocomplete="list"
        aria-activedescendant={shown && !searchOptions ? active : undefined}
        aria-label={search?.placeholder ?? t("Search and filter")}
        placeholder={placeholder}
        data-bar-stop
        value={listing ? query : draft}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          const next = event.target.value
          setArmed(false)
          setOpen(true)
          setActive(undefined)
          if (!listing && /\s$/.test(next) && joinWord(next)) {
            setJoining(true)
            setDraft("")
          } else if (listing) setQuery(next)
          else setDraft(next)
        }}
        onKeyDown={(event) => {
          const typed = listing ? query : draft
          if (event.key === "Backspace" && !typed) {
            if (joining) return setJoining(false)
            if (edited && !summaryOf(edited)) return close()
            // Backspace right after an OR removes the OR.
            if (fieldAfterOr) {
              join(place.alternative)
              return moveTo({
                alternative: place.alternative - 1,
                index: sizes[place.alternative - 1] ?? 0,
              })
            }
            const last = applied[fieldAt - 1]
            if (!last) return
            if (armed) {
              remove(last)
              setArmed(false)
            } else setArmed(true)
            return
          }
          setArmed(false)
          const caret = event.currentTarget
          // In the empty field, the arrow keys move the field over a token or an OR.
          const step =
            event.key === "ArrowLeft"
              ? -1
              : event.key === "ArrowRight"
                ? 1
                : undefined
          const moved = step && !typed ? nextPlace(sizes, place, step) : null
          if (moved) {
            event.preventDefault()
            close()
            moveTo(moved)
          } else if (
            event.key === "ArrowLeft" &&
            caret.selectionStart === 0 &&
            caret.selectionEnd === 0
          ) {
            const token = stopFor(caret, event.key)
            if (!token) return
            event.preventDefault()
            close()
            token.focus()
          } else handleOptionsKey(event)
        }}
        className="peer [field-sizing:content] h-7 min-w-1 shrink-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        data-testid="data-table-search"
      />
    </React.Fragment>
  )
  return (
    <div data-slot="table-bar" className={cn(TABLE_BAR, "items-start")}>
      <span
        ref={searchIcon}
        aria-hidden
        onClick={() => {
          setExpanded(true)
          moveTo(null)
          setOpen(true)
          field.current?.focus()
        }}
        className="flex h-7 shrink-0 cursor-text items-center pl-2 text-muted-foreground"
      >
        <SearchIcon className="size-4" />
      </span>
      <ScrollArea
        horizontal
        scrollbars={false}
        viewportRef={viewport}
        className="-my-1 min-w-0 flex-1"
        viewportClassName={cn(
          "overflow-y-hidden!",
          wrapped && "overflow-x-hidden!"
        )}
        contentClassName={wrapped ? "w-full min-w-0!" : "min-w-full"}
        onWheel={(event) => {
          if (wrapped) return
          const el = viewport.current
          if (!el || el.scrollWidth <= el.clientWidth) return
          if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
          const next = Math.max(
            0,
            Math.min(
              el.scrollWidth - el.clientWidth,
              el.scrollLeft + event.deltaY
            )
          )
          if (next === el.scrollLeft) return
          event.preventDefault()
          el.scrollLeft = next
        }}
      >
        <div
          ref={line}
          className={cn(
            "flex min-h-9 cursor-text items-center gap-x-1.5 py-1 pl-0.5",
            wrapped ? "flex-wrap" : "w-max min-w-full flex-nowrap"
          )}
          onClick={(event) => {
            setExpanded(true)
            if (
              event.target instanceof Element &&
              !event.target.closest("button, input")
            ) {
              moveTo(null)
              setOpen(true)
            }
          }}
          onKeyDown={(event) => {
            // The arrow keys, Home and End move between the tokens, the OR buttons and the field; the field keeps its own keys.
            if (
              !(event.target instanceof Element) ||
              event.target === field.current ||
              !event.target.matches("[data-bar-stop]")
            )
              return
            const next = stopFor(event.target, event.key)
            if (!next) return
            event.preventDefault()
            next.focus()
          }}
        >
          {[
            ...applied.slice(0, fieldAt),
            null,
            ...applied.slice(fieldAt),
          ].flatMap((filter, index, elements) => {
            // `null` is the field. An OR stands where the next alternative starts, with a place for the field on each side.
            const before = elements[index - 1]
            const alternative = filter ? filter.alternative : place.alternative
            const previous =
              before === null ? place.alternative : before?.alternative
            const starts =
              alternative !== undefined &&
              alternative > 0 &&
              (previous ?? -1) < alternative
                ? alternative
                : undefined
            const leading =
              starts !== undefined
                ? [
                    before === null ? null : (
                      <FieldSpot
                        key={`${starts}-end`}
                        move={() => {
                          moveTo({
                            alternative: starts - 1,
                            index: sizes[starts - 1] ?? 0,
                          })
                          setOpen(true)
                        }}
                      />
                    ),
                    <Or
                      key={`${starts}-or`}
                      remove={(or) => {
                        if (before)
                          refocus.current = { token: tokenOf(before), or }
                        moveField(null)
                        join(starts)
                      }}
                    />,
                    filter === null ? null : (
                      <FieldSpot
                        key={`${starts}-start`}
                        move={() => {
                          moveTo({ alternative: starts, index: 0 })
                          setOpen(true)
                        }}
                      />
                    ),
                  ]
                : filter?.split && before?.alternative === filter.alternative
                  ? [
                      <OrGap
                        key={`${filter.key}-gap`}
                        split={() => {
                          moveField(null)
                          filter.split?.()
                        }}
                      />,
                    ]
                  : []
            if (!filter) return [...leading, fieldGroup]
            const summary = summaryOf(filter, timeZone, { t, locale })
            const name = `${filter.label} ${filter.negation?.not ? t("is not") : t("is")}`
            const lit =
              editing === filter.key ||
              (armed && filter === applied[fieldAt - 1])
            return [
              ...leading,
              <React.Fragment key={filter.key}>
                <span
                  ref={editing === filter.key ? setToken : undefined}
                  className="relative z-1 my-1 inline-flex h-5 shrink-0 items-center gap-px text-xs whitespace-nowrap"
                >
                  <button
                    type="button"
                    onClick={() => edit(filter, true)}
                    aria-label={name}
                    data-bar-stop
                    className="flex h-full items-center rounded-l-tag rounded-r-tag-inner bg-surface-active pr-1 pl-1.5 outline-offset-1 hover:brightness-95"
                    data-testid="data-table-token-name"
                    data-column={filter.column}
                  >
                    {name}
                  </button>
                  <button
                    type="button"
                    onClick={() => edit(filter)}
                    aria-label={`${name} ${summary}`}
                    data-bar-stop
                    data-token={tokenOf(filter)}
                    className={cn(
                      "flex h-full max-w-56 items-center truncate rounded-l-tag-inner bg-info-surface pl-1 text-info-foreground outline-offset-1",
                      lit && "bg-info-fill"
                    )}
                    data-testid="data-table-token"
                    data-column={filter.column}
                  >
                    <TokenValue filter={filter} summary={summary} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      remove(filter)
                      if (editing === filter.key) close()
                      field.current?.focus()
                    }}
                    aria-label={t("Remove {name} {summary}", { name, summary })}
                    className={cn(
                      "-ml-px flex h-full items-center rounded-r-tag bg-info-surface pr-1 pl-1 text-info-foreground/70 hover:text-info-foreground",
                      lit && "bg-info-fill"
                    )}
                    data-testid="data-table-token-remove"
                    data-column={filter.column}
                  >
                    <XIcon className="size-3.5" aria-hidden />
                  </button>
                </span>
              </React.Fragment>,
            ]
          })}
          {filters.length && (applied.length || draft) ? (
            <button
              type="button"
              aria-label={t("Add filter")}
              onClick={() => {
                setEditing(null)
                setAll(true)
                setQuery("")
                setActive(undefined)
                setOpen(true)
                field.current?.focus()
              }}
              className="flex size-6 shrink-0 items-center justify-center rounded-full text-icon-secondary peer-focus:hidden hover:bg-foreground/8 hover:text-icon-secondary-hover"
              data-testid="data-table-add-filter"
            >
              <CirclePlusIcon className="size-4.5" aria-hidden />
            </button>
          ) : null}
          <span className="min-w-2 flex-1 self-stretch" aria-hidden />
        </div>
      </ScrollArea>
      {search && draft && !applied.length ? (
        <IconButton
          label={t("Clear search")}
          onClick={() => {
            replace("")
            field.current?.focus()
          }}
          testId="data-table-search-clear"
        >
          <CircleXIcon />
        </IconButton>
      ) : null}
      {end}
      <Popover
        open={shown}
        onOpenChange={(next, { event }) => {
          // A press on the field line keeps the list: the field opens and edits it.
          if (
            !next &&
            !(
              event.target instanceof Node &&
              line.current?.contains(event.target)
            )
          )
            close()
        }}
      >
        <PopoverContent
          ref={popover}
          anchor={token ?? fieldNode}
          align="start"
          sideOffset={8}
          collisionPadding={8}
          initialFocus={searchOptions ? optionSearch : false}
          finalFocus={dateFilter ? field : false}
          aria-label={dateFilter?.label}
          className={cn(
            "max-w-[min(calc(100vw-1rem),var(--available-width))] min-w-52 gap-0 p-0",
            dateFilter
              ? "max-h-[min(36rem,var(--available-height))] overflow-auto data-open:zoom-in-100"
              : "max-h-[min(20rem,var(--available-height))] overflow-hidden",
            source ? "w-lg" : "w-max"
          )}
          onMouseDown={(event) => {
            if (!dateFilter && !(event.target instanceof HTMLInputElement))
              event.preventDefault()
          }}
        >
          {searchOptions ? (
            <div className="flex h-11 shrink-0 items-center gap-2 border-b px-3">
              <SearchIcon
                aria-hidden
                className="size-4 shrink-0 text-icon-secondary"
              />
              <input
                {...passwordManagerProps(undefined)}
                ref={optionSearch}
                type="text"
                role="combobox"
                aria-label={t("Search options")}
                aria-expanded={shown}
                aria-controls={list}
                aria-autocomplete="list"
                aria-activedescendant={active}
                placeholder={t("Search")}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(undefined)
                }}
                onKeyDown={handleOptionsKey}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
          ) : null}
          {dateFilter ? (
            <div ref={rangePanel}>
              <RangePickerPanel
                key={dateFilter.key}
                now={rangeOpenedAt}
                value={dateFilter.value}
                periods={[
                  Object.fromEntries(
                    dateFilter.options.map(({ value, label }) => [value, label])
                  ),
                ]}
                custom={dateFilter.range ?? { mode: "date" }}
                onApply={(range) => {
                  dateFilter.set(range)
                  close()
                }}
                onCancel={close}
              />
            </div>
          ) : (
            <div
              ref={listbox}
              id={list}
              className="min-h-0 overflow-y-auto overscroll-contain p-1.5"
              role="listbox"
              aria-label={edited ? edited.label : t("Filters")}
              aria-multiselectable={edited?.kind === "multiSelect" || undefined}
            >
              {source && edited?.kind === "multiSelect" ? (
                <React.Suspense
                  fallback={
                    <div className="flex justify-center py-2">
                      <Spinner className="size-4" />
                    </div>
                  }
                >
                  {source.options(query.trim(), (option) => {
                    const checked = edited.value.includes(option.value)
                    return (
                      <FilterMenuOption
                        key={option.value}
                        id={optionId(option.value)}
                        active={active === optionId(option.value)}
                        onHover={() => setActive(optionId(option.value))}
                        option={{
                          key: option.value,
                          label: option.content ?? option.label,
                          icon: option.icon,
                          checked,
                          pick: () =>
                            edited.set(
                              checked
                                ? edited.value.filter(
                                    (value) => value !== option.value
                                  )
                                : [...edited.value, option.value]
                            ),
                        }}
                        multiSelect
                        marked
                      />
                    )
                  })}
                </React.Suspense>
              ) : null}
              {searchOptions &&
              !source &&
              !options.some((option) => !option.operator) ? (
                <p
                  className="px-2 py-1.5 text-sm text-muted-foreground"
                  role="status"
                >
                  {t("No match")}
                </p>
              ) : null}
              {options.map((option, index) => (
                <React.Fragment key={option.key}>
                  {(index > 0 || source) &&
                  option.operator &&
                  !options[index - 1]?.operator ? (
                    <div
                      role="separator"
                      className="mx-1 my-1.5 h-px bg-border-secondary"
                    />
                  ) : null}
                  <FilterMenuOption
                    id={optionId(
                      option.operator ? `operator-${option.key}` : option.key
                    )}
                    option={option}
                    multiSelect={edited?.kind === "multiSelect"}
                    marked={!!edited}
                    active={
                      active ===
                      optionId(
                        option.operator ? `operator-${option.key}` : option.key
                      )
                    }
                    onHover={() =>
                      setActive(
                        optionId(
                          option.operator
                            ? `operator-${option.key}`
                            : option.key
                        )
                      )
                    }
                  />
                </React.Fragment>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}

/**
 * One row of the menu of the filter bar. The menu of a `multiSelect` filter shows a checkbox before each value, and
 * the menu of another filter a check mark before the picked value.
 */
function FilterMenuOption({
  id,
  option,
  multiSelect,
  marked,
  active,
  onHover,
}: {
  id: string
  option: Option
  multiSelect: boolean
  /** The menu of one filter: a check mark or a checkbox leads the row. */
  marked: boolean
  active?: boolean
  onHover?: () => void
}) {
  const t = useT()
  const box = multiSelect && !option.operator
  return (
    <div
      id={id}
      role="option"
      aria-selected={option.checked}
      data-filter-operator={option.operator || undefined}
      onMouseEnter={onHover}
      onClick={option.pick}
      className={cn(
        "flex min-h-7 cursor-default items-center gap-2 rounded-option py-1 pr-1 pl-2",
        active ? "bg-accent" : onHover ? undefined : "hover:bg-accent"
      )}
      data-testid="data-table-filter-option"
      data-value={option.key}
    >
      {box ? (
        <Checkbox
          checked={option.checked}
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none"
        />
      ) : marked ? (
        <CheckIcon
          className={cn("size-4 shrink-0", !option.checked && "invisible")}
          aria-hidden
        />
      ) : null}
      {option.icon}
      <span
        className={cn(
          "flex-1 truncate pr-2",
          box && option.checked && "font-medium"
        )}
      >
        {option.label}
      </span>
      {active ? (
        <kbd className="flex h-5.5 items-center gap-1 rounded-tag border px-1.5 font-sans text-xs text-muted-foreground">
          <CornerDownLeftIcon className="size-3" aria-hidden />
          {t("Enter")}
        </kbd>
      ) : null}
    </div>
  )
}

/** Full-height `superellipse(1.333)` concave cutout path (`56×36`, `28px` center waist, `14px` flare per side). */
const OR_CUTOUT_PATH =
  "M 0 0 H 56 C 46.31 0 42 5.55 42 18 C 42 30.45 46.31 36 56 36 H 0 C 9.69 36 14 30.45 14 18 C 14 5.55 9.69 0 0 0 Z"

/** The word between two alternatives, with full-height superellipse(1.333) concave cutouts. With `remove`, a click, Backspace or Delete joins the two alternatives. */
function Or({ remove }: { remove?: (or: Element) => void }) {
  const t = useT()
  const shape = (
    <>
      <svg
        aria-hidden
        viewBox="0 0 56 36"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -inset-x-3.5 inset-y-0 h-full w-14 fill-surface-active transition-colors group-hover/or-btn:fill-foreground/15"
      >
        <path d={OR_CUTOUT_PATH} />
      </svg>
      <span className="relative text-xs leading-none font-normal">{t("OR")}</span>
    </>
  )
  if (!remove)
    return (
      <span
        className="relative mx-0.5 -my-1 inline-flex w-7 shrink-0 items-center justify-center self-stretch text-muted-foreground select-none"
        data-testid="data-table-token-or"
      >
        {shape}
      </span>
    )
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={t("Remove OR")}
            onClick={(event) => remove(event.currentTarget)}
            onKeyDown={(event) => {
              if (event.key !== "Backspace" && event.key !== "Delete") return
              event.preventDefault()
              remove(event.currentTarget)
            }}
            className="group/or-btn relative mx-0.5 -my-1 inline-flex w-7 shrink-0 items-center justify-center self-stretch text-muted-foreground outline-offset-1 hover:text-foreground focus-visible:text-foreground"
            data-bar-stop
            data-testid="data-table-token-or"
          />
        }
      >
        {shape}
      </TooltipTrigger>
      <TooltipContent>{t("Remove OR")}</TooltipContent>
    </Tooltip>
  )
}

/** The space beside an OR: a click moves the field of the bar there and opens the list. */
function FieldSpot({ move }: { move: () => void }) {
  return (
    <span
      aria-hidden
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.stopPropagation()
        move()
      }}
      // The gap of the line holds the space: the negative margins take back its width.
      className="relative z-1 -mx-1.5 w-1.5 shrink-0 cursor-text self-stretch"
      data-testid="data-table-field-place"
    />
  )
}

/** The gap between two tokens of one alternative: a hover shows a muted OR, and a click splits the alternative there. */
function OrGap({ split }: { split: () => void }) {
  const t = useT()
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={t("Add OR")}
      onMouseDown={(event) => event.preventDefault()}
      onClick={split}
      // The gap of the line holds the button (`-mx-1.5` cancels both `gap-x-1.5` gaps, so `w-1.5` -> `hover:w-11` matches `Or`'s exact 44px span).
      className="group/or relative -mx-1.5 -my-1 flex w-1.5 shrink-0 items-center justify-center self-stretch text-muted-foreground transition-[width] duration-250 ease-emphasized hover:w-11 motion-reduce:transition-none"
      data-testid="data-table-token-or-add"
    >
      <svg
        aria-hidden
        viewBox="0 0 56 36"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-y-0 left-1/2 h-full w-14 -translate-x-1/2 fill-surface-active/60 opacity-0 transition-opacity duration-250 ease-emphasized group-hover/or:opacity-100 motion-reduce:transition-none"
      >
        <path d={OR_CUTOUT_PATH} />
      </svg>
      <span className="pointer-events-none relative text-xs leading-none font-normal whitespace-nowrap opacity-0 transition-opacity duration-250 ease-emphasized group-hover/or:opacity-100 motion-reduce:transition-none">
        {t("OR")}
      </span>
    </button>
  )
}

/** The column, the operator and the value of a token: the token keeps them when its alternative changes. */
function tokenOf(filter: Filter) {
  return `${filter.column} ${filter.negation?.not ? "!" : ""}${summaryOf(filter)}`
}

/** From and To days, or moments with `time`, in UTC. */
/**
 * The Columns menu of image 9 of the Shopify orders index: the sort of the rows, then each column that can hide in its
 * order, each with a drag handle and its visibility.
 */
function ColumnsMenu<TData extends RowData>({
  columns,
  visibility,
  setColumns,
  sortable,
  sorting,
  kindOf,
  setSorting,
}: {
  /** The columns with a label, in their order. */
  columns: ColumnOf<TData>[]
  visibility: ColumnVisibilityState
  /** Writes each column in its order, with `!` before a hidden column. */
  setColumns: (entries: string[]) => void
  sortable: ColumnOf<TData>[]
  sorting: SortingState
  kindOf: (column: ColumnOf<TData>) => keyof typeof DIRECTIONS
  setSorting: (sort: ColumnSort) => void
}) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const isShown = (column: ColumnOf<TData>) => visibility[column.id] ?? true
  const entriesOf = (list: readonly ColumnOf<TData>[]) =>
    list.map((column) =>
      isShown(column) || !column.getCanHide() ? column.id : `!${column.id}`
    )
  const reorder = useReorder(columns, (next) => setColumns(entriesOf(next)))
  const [sorted] = sorting
  const sortColumn = sortable.find((column) => column.id === sorted?.id)
  const directions = sortColumn ? DIRECTIONS[kindOf(sortColumn)] : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("Columns")}
                  className="text-icon-secondary"
                  data-testid="data-table-columns"
                />
              }
            />
          }
        >
          <Columns3Icon />
        </TooltipTrigger>
        <TooltipContent>{t("Columns")}</TooltipContent>
      </Tooltip>
      <PopoverContent
        align="end"
        className="max-h-(--available-height) w-64 gap-0 overflow-y-auto overscroll-contain p-1.5"
      >
        {sortColumn && directions ? (
          <div className="flex min-h-8 items-center gap-1.5 border-b border-border-secondary pb-1.5 pl-1">
            <ArrowUpDownIcon
              className="m-0.5 size-4 shrink-0 text-icon-secondary"
              aria-hidden
            />
            <span className="flex-1">{t("Sort by")}</span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="max-w-36 min-w-0 pr-0.5 pl-2 text-sm font-normal"
                    data-testid="data-table-sort-by"
                  />
                }
              >
                <span className="truncate">
                  {fullLabelOf(sortColumn.columnDef)}
                </span>
                <ChevronsUpDownIcon
                  data-icon="inline-end"
                  className="text-icon-secondary"
                  aria-hidden
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuRadioGroup
                  value={sortColumn.id}
                  onValueChange={(id: string) =>
                    setSorting({ id, desc: sorted?.desc ?? false })
                  }
                >
                  {sortable.map((column) => (
                    <DropdownMenuRadioItem
                      key={column.id}
                      value={column.id}
                      closeOnClick
                      data-testid="data-table-sort-option"
                      data-column={column.id}
                    >
                      {fullLabelOf(column.columnDef)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup
                  value={sorted?.desc ? "desc" : "asc"}
                  onValueChange={(direction: string) =>
                    setSorting({
                      id: sortColumn.id,
                      desc: direction === "desc",
                    })
                  }
                >
                  {directions.map((label, index) => (
                    <DropdownMenuRadioItem
                      key={label}
                      value={index ? "desc" : "asc"}
                      closeOnClick
                      data-testid="data-table-sort-direction"
                    >
                      {t.message(label)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
        <div className="pt-1.5 pr-3 pb-0.5 pl-2 text-xs/4.5 text-icon-secondary">
          {t("Columns")}
        </div>
        {columns.map((column, index) => {
          const label = fullLabelOf(column.columnDef)
          const on = isShown(column)
          return (
            <div
              key={column.id}
              {...reorder.row(index)}
              className={cn(
                "flex min-h-7 items-center gap-1 rounded-option pr-0.5",
                !on && "text-muted-foreground",
                reorder.dragged === index && "opacity-50"
              )}
              data-testid="data-table-column-option"
              data-column={column.id}
              data-shown={on || undefined}
            >
              {reorder.handle(index, t("Move {label}", { label }))}
              <span className="flex-1 truncate">{label}</span>
              {!column.getCanHide() ? (
                <span className="flex size-7 items-center justify-center text-disabled-foreground">
                  <EyeIcon className="size-4" aria-hidden />
                </span>
              ) : (
                <IconButton
                  label={on ? t("Hide {label}", { label }) : t("Show {label}", { label })}
                  onClick={() =>
                    setColumns(
                      columns.map((each) =>
                        each === column
                          ? on
                            ? `!${each.id}`
                            : each.id
                          : isShown(each)
                            ? each.id
                            : `!${each.id}`
                      )
                    )
                  }
                  testId="data-table-column-toggle"
                >
                  {on ? <EyeIcon /> : <EyeOffIcon />}
                </IconButton>
              )}
            </div>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}
