"use client"

import { GripVerticalIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

/** The space around the rows where a drop still counts, in pixels. */
const DROP_MARGIN = 32

/** Reorders a list: a drag of a handle into the gap between two rows, or the arrow keys on a focused handle. `x` is a list that runs from left to right. */
export function useReorder<T>(
  list: readonly T[],
  onChange: (next: T[]) => void,
  axis: "x" | "y" = "y"
) {
  const [dragged, setDragged] = useState<number | null>(null)
  // The gap of the drop: the index of the row that the dragged row goes before, or the length of the list for the end.
  const [gap, setGap] = useState<number | null>(null)
  const rows = useRef<(HTMLElement | null)[]>([])
  const end = () => {
    setDragged(null)
    setGap(null)
  }
  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length || from === to) return
    const next = [...list]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    onChange(next)
  }
  // The whole list takes the drop, also beside a row or below the last row, so each gap is reachable.
  useEffect(() => {
    if (dragged === null) return
    const gapAt = (event: DragEvent) => {
      const boxes = rows.current
        .slice(0, list.length)
        .flatMap((row) => (row ? [row.getBoundingClientRect()] : []))
      if (boxes.length !== list.length) return null
      const { clientX: x, clientY: y } = event
      const inside =
        x >= Math.min(...boxes.map((box) => box.left)) - DROP_MARGIN &&
        x <= Math.max(...boxes.map((box) => box.right)) + DROP_MARGIN &&
        y >= Math.min(...boxes.map((box) => box.top)) - DROP_MARGIN &&
        y <= Math.max(...boxes.map((box) => box.bottom)) + DROP_MARGIN
      if (!inside) return null
      return boxes.filter((box) =>
        axis === "x"
          ? box.bottom < y || (box.top <= y && box.left + box.width / 2 < x)
          : box.top + box.height / 2 < y
      ).length
    }
    const over = (event: DragEvent) => {
      const at = gapAt(event)
      setGap(at)
      if (at !== null) event.preventDefault()
    }
    const drop = (event: DragEvent) => {
      const at = gapAt(event)
      if (at === null) return
      event.preventDefault()
      move(dragged, at > dragged ? at - 1 : at)
      end()
    }
    document.addEventListener("dragover", over)
    document.addEventListener("drop", drop)
    return () => {
      document.removeEventListener("dragover", over)
      document.removeEventListener("drop", drop)
    }
  })
  // A gap next to the dragged row keeps the order, so it shows no line.
  const shown =
    gap !== null && dragged !== null && gap !== dragged && gap !== dragged + 1
      ? gap
      : null
  return {
    dragged,
    move,
    /** Starts the drag of a row from a handle that the caller draws. */
    start: (index: number) => setDragged(index),
    end,
    /** The props of a row: its element measures the gaps, and the row next to the gap draws the line. */
    row: (index: number) => {
      const place =
        shown === index
          ? "before"
          : shown === list.length && index === list.length - 1
            ? "after"
            : undefined
      return {
        ref: (element: HTMLElement | null) => {
          rows.current[index] = element
        },
        "data-drop": place,
        "data-drop-axis": place ? axis : undefined,
      }
    },
    /** The drag handle of a row. */
    handle: (index: number, label: string) => (
      <button
        type="button"
        draggable
        aria-label={label}
        title={label}
        className="flex size-6 shrink-0 cursor-grab items-center justify-center rounded-element text-icon-secondary outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = "move"
          setDragged(index)
        }}
        onDragEnd={end}
        onKeyDown={(event) => {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
          event.preventDefault()
          move(index, index + (event.key === "ArrowUp" ? -1 : 1))
        }}
      >
        <GripVerticalIcon className="size-4" />
      </button>
    ),
  }
}
