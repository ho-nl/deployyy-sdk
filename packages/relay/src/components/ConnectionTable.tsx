"use client"

import type { RowData } from "@tanstack/react-table"
import * as React from "react"

import { LoadOnScroll, type Pagination } from "./LoadOnScroll"
import {
  DataTable,
  TablePagination,
  UrlFilterContext,
} from "@deployyy/ui/DataTable"
import { toast } from "@deployyy/ui/lib/toast"

/**
 * A `DataTable` of a Relay connection. With `paging="scroll"` the next page loads when the end of the table comes
 * into view: the end of a table without rows is in view, so the pages of a filter that the API matches after the
 * read load until a row shows. With `paging="pages"` the table shows `pageSize` rows and the pagination band: Next loads the rows that
 * the store lacks, and the page number is the `pageParam` of the surrounding `<UrlFilters>`.
 */
export function ConnectionTable<TData extends RowData>({
  pagination,
  pageSize,
  paging = "scroll",
  data,
  ...table
}: Omit<Parameters<typeof DataTable<TData>>[0], "virtual" | "below"> & {
  pagination: Pagination
  pageSize: number
  paging?: "scroll" | "pages"
}) {
  const { hasNext, isLoadingNext, loadNext } = pagination
  const pages = React.useContext(UrlFilterContext)?.paging
  if (paging === "pages" && !pages)
    throw new Error(
      'ConnectionTable paging="pages" needs <UrlFilters pageParam>'
    )
  const [failed, setFailed] = React.useState(false)
  const more = hasNext && !failed
  const page = pages?.page ?? 1
  const wanted = page * pageSize
  const loading = paging === "pages" && data.length < wanted && more
  React.useEffect(() => {
    if (!loading || isLoadingNext) return
    loadNext(wanted - data.length, {
      onComplete: (error) => {
        if (!error) return
        setFailed(true)
        toast.error(error.message)
      },
    })
  }, [loading, isLoadingNext, loadNext, wanted, data.length])
  if (paging === "scroll")
    return (
      <DataTable
        {...table}
        data={data}
        loading={!data.length && more}
        below={<LoadOnScroll pagination={pagination} pageSize={pageSize} />}
      />
    )
  // While a page loads, the last full page stays; a page past the end shows the last page.
  const last = Math.max(0, Math.ceil(data.length / pageSize) - 1)
  const index = loading
    ? Math.max(0, Math.min(page, Math.floor(data.length / pageSize)) - 1)
    : Math.min(page - 1, last)
  return (
    <DataTable
      {...table}
      data={data.slice(index * pageSize, (index + 1) * pageSize)}
      loading={loading}
      below={
        last > 0 || more ? (
          <TablePagination page={index + 1} hasNext={index < last || more} />
        ) : null
      }
    />
  )
}
