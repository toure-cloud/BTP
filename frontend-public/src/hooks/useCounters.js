import { useEffect, useRef, useState } from 'react'

export function useCounter(target, duration = 1400) {
  const [value, setValue] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const num = parseInt(String(target).replace(/\D/g, ''), 10) || 0
          const step = Math.max(1, Math.ceil(num / (duration / 25)))
          let current = 0
          const timer = setInterval(() => {
            current += step
            if (current >= num) {
              setValue(num)
              clearInterval(timer)
            } else {
              setValue(current)
            }
          }, 25)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target, duration])

  return { value, ref }
}
