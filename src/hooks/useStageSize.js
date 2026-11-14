import { useEffect, useRef, useState } from 'react'

export function useStageSize() {
  const ref = useRef(null)
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }))
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      // Star coordinates use the full stage, including the album's padding.
      const { width, height } = entry.target.getBoundingClientRect()
      setSize(previous => previous.width === width && previous.height === height ? previous : { width, height })
    })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, size]
}
