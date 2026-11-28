import { useEffect, useState } from 'react'
import useInView from '../../hooks/useInView'

// Counts a figure such as "15+", "10K+" or "98%" up from zero when it scrolls into view.
// Anything that does not start with a number is shown as it is. With reduced motion the final figure shows at once.
export default function CountUp({ value, duration = 1600 }) {
  const [ref, inView] = useInView()
  const [progress, setProgress] = useState(0)
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!inView || reduce) return
    let frame
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      setProgress(1 - Math.pow(1 - t, 3)) // starts fast, settles slowly
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, reduce, duration])

  const match = /^(\d+(?:\.(\d+))?)(.*)$/.exec(String(value))
  const shown = !match || reduce ? value : `${(parseFloat(match[1]) * progress).toFixed(match[2]?.length ?? 0)}${match[3]}`

  return (
    <span ref={ref}>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </span>
  )
}
