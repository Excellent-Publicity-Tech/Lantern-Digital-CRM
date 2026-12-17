import * as React from "react"

// Same rem unit as Tailwind's `md`, so a larger browser font size moves both together.
const QUERY = "(width < 48rem)"

let mediaQuery: MediaQueryList | undefined

// Lazily created: `window` does not exist when this module is evaluated on the
// server. Shared so subscribe and getSnapshot read the same object.
function getMediaQuery() {
  mediaQuery ??= window.matchMedia(QUERY)
  return mediaQuery
}

function subscribe(onStoreChange: () => void) {
  const mql = getMediaQuery()
  mql.addEventListener("change", onStoreChange)
  return () => mql.removeEventListener("change", onStoreChange)
}

// matchMedia is an external store, so it is read directly rather than mirrored
// into state from an effect — that mirroring is what cascades renders.
export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => getMediaQuery().matches,
    () => false
  )
}
