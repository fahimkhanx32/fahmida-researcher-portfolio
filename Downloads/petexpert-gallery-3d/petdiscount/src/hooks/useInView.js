import { useEffect, useRef, useState } from 'react'

// Becomes true the first time the element scrolls into view, then stays true (animations play once).
// Browsers without IntersectionObserver simply show everything straight away.
export default function useInView() {
  const ref = useRef(null)
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, inView]
}

// Delay for the n-th item of a list, so cards appear one after another (capped so long lists do not wait).
export const stagger = (index, step = 70, max = 8) => ({ '--d': `${Math.min(index, max) * step}ms` })
