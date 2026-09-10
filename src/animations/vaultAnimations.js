import { VAULT_TIMING } from '../config/birthdayConfig'

export async function playVaultUnlockSequence(root, hingePivotRef, { onUnlocking, onOpening, onComplete, reducedMotion }) {
  const { default: gsap } = await import('gsap')
  const select = gsap.utils.selector(root)
  const timing = reducedMotion ? Object.fromEntries(Object.entries(VAULT_TIMING).map(([key, value]) => [key, Math.min(value, 0.28)])) : VAULT_TIMING
  const hingePivot = hingePivotRef.current
  const light = select('.vault-core-light')
  const doorShadow = select('.vault-door-shadow')

  gsap.set(hingePivot, { rotationY: 0, transformOrigin: '0% 50%' })

  return gsap.timeline({ onComplete })
    .to({}, { duration: timing.validation })
    .call(onUnlocking)
    .to(select('.vault-bolt--top'), { xPercent: 82, duration: timing.boltRetraction, ease: 'power2.inOut' })
    .to(select('.vault-bolt--bottom'), { xPercent: 82, duration: timing.boltRetraction, ease: 'power2.inOut' }, '<')
    .to(select('.vault-handle--vertical'), { rotate: 82, duration: timing.handleTurn, ease: 'back.out(1.45)' })
    .to(select('.vault-handle--horizontal'), { rotate: 27, duration: timing.handleTurn * 0.78, ease: 'power2.out' }, '<.09')
    .to({}, { duration: timing.releasePause })
    .call(onOpening)
    .to(hingePivot, { rotateY: -2.5, duration: timing.doorRelease, ease: 'power1.out' })
    .to(doorShadow, { opacity: 0.32, x: 4, duration: timing.doorRelease, ease: 'power2.out' }, '<')
    .to(light, { opacity: 1, duration: timing.doorOpening * 0.75, ease: 'power2.out' }, '<.08')
    .to(select('.vault-cavity-glow'), { opacity: 1, duration: timing.doorOpening * 0.8, ease: 'power2.out' }, '<')
    .to(hingePivot, { rotateY: reducedMotion ? -55 : -58, duration: timing.doorOpening, ease: 'power2.inOut' }, '<')
    .to(doorShadow, { opacity: 0.48, x: 12, duration: timing.doorOpening, ease: 'power2.out' }, '<')
}
