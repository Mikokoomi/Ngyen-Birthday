import { useEffect, useRef } from 'react'
import { playVaultUnlockSequence } from '../../animations/vaultAnimations'
import { VaultState } from '../../constants/vaultStates'
import { VaultDisplay } from './VaultDisplay'
import { VaultKeypad } from './VaultKeypad'

export function Vault({ code, state, onDigit, onClear, onConfirm, onStateChange }) {
  const vaultRef = useRef(null)
  const hingePivotRef = useRef(null)
  const timelineRef = useRef(null)
  const isUnmountedRef = useRef(false)
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (state !== VaultState.VALIDATING || timelineRef.current) return
    timelineRef.current = { kill: () => {} }
    playVaultUnlockSequence(vaultRef, hingePivotRef, {
      onUnlocking: () => onStateChange(VaultState.UNLOCKING),
      onOpening: () => onStateChange(VaultState.OPENING),
      onComplete: () => onStateChange(VaultState.OPENED),
      reducedMotion,
    }).then((timeline) => {
      if (isUnmountedRef.current) {
        timeline.kill()
        return
      }
      timelineRef.current = timeline
    })
  }, [onStateChange, reducedMotion, state])

  useEffect(() => {
    isUnmountedRef.current = false
    return () => {
      isUnmountedRef.current = true
      timelineRef.current?.kill()
    }
  }, [])

  return (
    <div className="vault-wrap" ref={vaultRef} data-state={state}>
      <div className="vault-door-stage">
        <div className="vault" aria-label="Két sắt mini chứa lời chúc sinh nhật">
        <div className="vault-face">
          <div className="vault-door-frame" aria-hidden="true" />
          <div className="vault-cavity"><span className="vault-cavity-back" /><span className="vault-cavity-glow" /></div>
          <div className="vault-door-shadow" />
        </div>
        <div className="vault-core-light" />
        <div className="vault-hinges" aria-hidden="true"><i className="door-hinge door-hinge--top" /><i className="door-hinge door-hinge--bottom" /></div>
        <div className="vault-hinge-pivot" ref={hingePivotRef}>
          <div className="vault-door">
            <div className="vault-door-back" aria-hidden="true"><span className="vault-door-back-plate" /><span className="vault-door-back-bolt vault-door-back-bolt--top" /><span className="vault-door-back-bolt vault-door-back-bolt--bottom" /></div>
            <i className="vault-door-side" aria-hidden="true" />
            <i className="vault-door-edge vault-door-edge--top" aria-hidden="true" /><i className="vault-door-edge vault-door-edge--bottom" aria-hidden="true" />
            <div className="vault-door-front">
              <i className="vault-door-inner-edge" aria-hidden="true" />
              <div className="vault-plate"><span className="vault-handle vault-handle--vertical" /><span className="vault-handle vault-handle--horizontal" /></div>
              <span className="bolt bolt--top vault-bolt--top" /><span className="bolt bolt--bottom vault-bolt--bottom" />
              <span className="bolt-cap bolt-cap--top" /><span className="bolt-cap bolt-cap--bottom" />
              <div className="vault-panel"><VaultDisplay value={code} state={state} /><VaultKeypad state={state} onDigit={onDigit} onClear={onClear} onConfirm={onConfirm} /></div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
