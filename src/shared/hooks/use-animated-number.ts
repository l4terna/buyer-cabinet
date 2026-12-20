import { useEffect, useRef, useState } from 'react'

export function useAnimatedNumber(target: number, durationMs = 340): number {
  const [value, setValue] = useState(target)
  const currentRef = useRef(target)

  useEffect(() => {
    const startValue = currentRef.current
    if (startValue === target) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion || startValue === 0 || target === 0) {
      currentRef.current = target
      setValue(target)
      return
    }

    let rafId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / durationMs, 1)
      // Exponential ease-out matching --ease-out
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      const next = Math.round(startValue + (target - startValue) * eased)
      currentRef.current = next
      setValue(next)
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, durationMs])

  return value
}
