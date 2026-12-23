import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const NUMBER_RE = /^([^\d]*?)(\d+)(.*)$/

/**
 * Animated counter from 0 to target value on scroll.
 * Supports prefixes/suffixes (e.g. "+318", "100%"). Falls back to raw text if non-numeric.
 */
export default function CountUp({
  value,
  duration = 1.6,
  delay = 0,
  start = 'top 85%',
  className = '',
  style,
}) {
  const ref = useRef(null)
  const isLoaded = useSelector((s) => s.ui.isLoaded)
  const raw = value == null ? '' : String(value).trim()
  const match = raw.match(NUMBER_RE)

  useEffect(() => {
    const el = ref.current
    if (!el || !match || !isLoaded) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = raw
      return undefined
    }

    const [, prefix, numStr, suffix] = match
    const target = Number(numStr)
    const counter = { val: 0 }

    // Update textContent directly to avoid per-frame React re-renders
    el.textContent = `${prefix}0${suffix}`

    const ctx = gsap.context(() => {
      gsap.to(counter, {
        val: target,
        duration,
        delay,
        ease: 'power2.out',
        snap: { val: 1 },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(counter.val)}${suffix}`
        },
        scrollTrigger: {
          trigger: el,
          start,
          once: true,
        },
      })
    }, el)

    return () => ctx.revert()
  }, [raw, duration, delay, start, isLoaded]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span
      ref={ref}
      className={className}
      style={{ fontVariantNumeric: 'tabular-nums', ...style }}
      aria-label={raw}
    >
      {raw}
    </span>
  )
}
