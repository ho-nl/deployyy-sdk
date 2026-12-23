/** Shakes `element` sideways to draw attention to an answer it waits for. */
export function shake(element: HTMLElement | null) {
  if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  element.animate(
    [0, -8, 8, -6, 6, -3, 3, 0].map((x) => ({
      transform: `translateX(${x}px)`,
    })),
    { duration: 400, easing: "ease-out" }
  )
}
