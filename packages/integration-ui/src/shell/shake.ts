export function shake(node: HTMLElement | null) {
  if (!node || typeof node.animate !== "function") return
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  node.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-6px)" },
      { transform: "translateX(5px)" },
      { transform: "translateX(-4px)" },
      { transform: "translateX(3px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 300, easing: "ease-out" }
  )
}
