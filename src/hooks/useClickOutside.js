import { useEffect, useRef } from 'react'

export function useClickOutside(ref, onOutside) {
  const cbRef = useRef(onOutside)
  cbRef.current = onOutside

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        cbRef.current?.(e)
      }
    }
    document.addEventListener('pointerdown', handler)
    return () => document.removeEventListener('pointerdown', handler)
  }, [ref])
}
