import { flushSync } from "react-dom"

export const LAYOUT_TRANSITION_DURATION = { open: 300, close: 500 }

let running: ViewTransition | undefined

export function layoutTransition(
  update: () => void,
  kind: keyof typeof LAYOUT_TRANSITION_DURATION = "open"
) {
  if (
    typeof document === "undefined" ||
    !("startViewTransition" in document) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return update()
  }
  const root = document.documentElement
  root.dataset.layoutTransition = kind
  const transition = document.startViewTransition(() => flushSync(update))
  running = transition
  const done = () => {
    if (running === transition) delete root.dataset.layoutTransition
  }
  transition.ready.catch(done)
  transition.finished.then(done, done)
}
