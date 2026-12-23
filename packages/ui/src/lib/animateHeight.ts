/** Animates each change of the height of `element` from the old height to the new one, except while a textarea in `element` has focus; returns the cleanup of a ref callback. */
export function animateHeight(element: HTMLElement): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {}
  const easing = getComputedStyle(element)
    .getPropertyValue("--ease-emphasized")
    .trim()
  let last: number | undefined
  let animation: Animation | undefined
  const observer = new ResizeObserver(([entry]) => {
    const next = entry?.borderBoxSize[0]?.blockSize
    if (next === undefined || animation) return
    // A box inside that animates its own height moves this box with it.
    const inner = element
      .getAnimations({ subtree: true })
      .some(
        (running) =>
          running.effect instanceof KeyframeEffect &&
          running.effect.target !== element &&
          running.effect.getKeyframes().some((frame) => "height" in frame)
      )
    // A textarea that grows while a person types moves the content at once.
    const typing =
      document.activeElement instanceof HTMLTextAreaElement &&
      element.contains(document.activeElement)
    if (last === undefined || inner || typing || Math.abs(next - last) < 1) {
      last = next
      return
    }
    // The animation holds the height and clips the content until the height is `auto` again.
    animation = element.animate(
      [
        { height: `${last}px`, overflow: "hidden" },
        { height: `${next}px`, overflow: "hidden" },
      ],
      { duration: 250, easing: easing || "ease-out" }
    )
    last = next
    animation.onfinish = animation.oncancel = () => {
      animation = undefined
    }
  })
  observer.observe(element)
  return () => {
    observer.disconnect()
    animation?.cancel()
  }
}
