/**
 * The Shopify page widths of the page body, with its padding: `small` 784px
 * for settings, `base` 966px for detail, overview and list pages, `large` the
 * full width with a 16px inset for dense tables, `full` the full width without
 * an inset for a tool with its own panes (e.g. GraphiQL).
 */
export const PAGE_WIDTH = {
  small:
    "mx-auto w-full min-w-0 max-w-[calc(49rem+3rem)] p-(--page-padding) [--page-padding:1rem] lg:[--page-padding:1.5rem]",
  base: "mx-auto w-full min-w-0 max-w-[calc(60.375rem+3rem)] p-(--page-padding) [--page-padding:1rem] lg:[--page-padding:1.5rem]",
  large: "w-full min-w-0 p-(--page-padding) [--page-padding:1rem]",
  full: "w-full min-w-0 [--page-padding:0px]",
}

export type PageWidth = keyof typeof PAGE_WIDTH
