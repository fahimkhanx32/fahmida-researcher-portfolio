import { useCallback, useSyncExternalStore } from 'react'

// true while the screen matches a CSS media query, e.g. useMediaQuery('(min-width: 768px)')
export default function useMediaQuery(query, serverValue = true) {
  const subscribe = useCallback(
    (onChange) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue)
}
