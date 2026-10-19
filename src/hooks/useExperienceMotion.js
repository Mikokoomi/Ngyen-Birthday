import { useReducedMotion } from 'motion/react'

export function useExperienceMotion() {
  const reduced = useReducedMotion()
  // Only the local regression page may override the OS setting for visual QA.
  const fullPreview = import.meta.env.DEV && location.pathname === '/tests/preview.html' && new URLSearchParams(location.search).get('motion') === 'full'
  return fullPreview ? false : reduced
}
