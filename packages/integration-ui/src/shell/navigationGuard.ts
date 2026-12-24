let refuse: (() => void) | undefined
let heldEntry = false

function pushHeldEntry() {
  if (typeof history === "undefined") return
  history.pushState(history.state, "", location.href)
  heldEntry = true
}

export function holdNavigation(onRefuse: () => void): () => void {
  refuse = onRefuse
  if (!heldEntry) pushHeldEntry()
  return () => {
    if (refuse !== onRefuse) return
    refuse = undefined
    setTimeout(() => {
      if (refuse || !heldEntry) return
      heldEntry = false
      history.back()
    })
  }
}

export function refuseTraversal() {
  if (!refuse) return
  pushHeldEntry()
  refuse()
}

export function leavesPage(target: string | URL, current: string): boolean {
  const from = new URL(current)
  const to = new URL(target, from)
  return (
    to.origin !== from.origin ||
    to.pathname !== from.pathname ||
    to.search !== from.search
  )
}

export function refuseNavigation(
  current: string,
  target?: string | URL
): boolean {
  if (!refuse || (target !== undefined && !leavesPage(target, current)))
    return false
  refuse()
  return true
}
