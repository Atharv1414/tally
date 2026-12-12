import { useSyncExternalStore } from 'react'

const subscribe = (fn: () => void) => {
  window.addEventListener('hashchange', fn)
  return () => window.removeEventListener('hashchange', fn)
}

/** The current hash route, without the leading "#". "/" when empty. */
export function useRoute(): string {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash.replace(/^#/, '') || '/',
    () => '/',
  )
}
