import { useCallback, useEffect, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { motion } from 'motion/react'
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig'
import { VaultState } from '../constants/vaultStates'
import { Vault } from '../components/vault/Vault'

const statusCopy = {
  [VaultState.LOCKED]: <>Nhập ngày đặc biệt để mở khóa.</>,
  [VaultState.ENTERING]: <>Chỉ còn một <strong>ký ức nhỏ</strong> nữa thôi.</>,
  [VaultState.INVALID]: <>Chưa đúng rồi — thử lại thật chậm nhé.</>,
  [VaultState.VALIDATING]: <>Đang kiểm tra mã.</>,
  [VaultState.UNLOCKING]: <>Khóa đang được giải phóng.</>,
  [VaultState.OPENING]: <>Một điều dịu dàng đang chờ bạn.</>,
  [VaultState.OPENED]: <>Đã mở. Cùng bước vào nhé.</>,
}

export function VaultScene({ onComplete }) {
  const [code, setCode] = useState('')
  const [state, setState] = useState(VaultState.LOCKED)
  const setVaultState = useCallback((nextState) => setState(nextState), [])

  const enterDigit = useCallback((digit) => {
    setCode((current) => {
      if (current.length >= BIRTHDAY_CONFIG.code.length) return current
      return current + digit
    })
    setState(VaultState.ENTERING)
  }, [])
  const clearDigit = useCallback(() => { setCode((current) => current.slice(0, -1)); setState(VaultState.ENTERING) }, [])
  const confirmCode = useCallback(() => {
    if (!code) return
    setState(code === BIRTHDAY_CONFIG.code ? VaultState.VALIDATING : VaultState.INVALID)
  }, [code])

  useEffect(() => {
    if (state === VaultState.INVALID) {
      const timer = window.setTimeout(() => { setCode(''); setState(VaultState.LOCKED) }, 900)
      return () => window.clearTimeout(timer)
    }
    if (state === VaultState.OPENED) {
      const timer = window.setTimeout(onComplete, BIRTHDAY_CONFIG.openedHoldMs)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [onComplete, state])

  return <section className="vault-scene" aria-labelledby="vault-title"><header className="scene-copy"><p className="eyebrow"><LockKeyhole size={11} aria-hidden="true" /> private archive</p><h1 id="vault-title">Có một điều dành cho bạn</h1><p>Nhập ngày sinh để mở chiếc két nhỏ này.</p></header><div className="vault-stage"><Vault code={code} state={state} onDigit={enterDigit} onClear={clearDigit} onConfirm={confirmCode} onStateChange={setVaultState} /></div><motion.p className="vault-status" key={state} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>{statusCopy[state]}</motion.p><footer className="vault-scene-footer"><span>27 · 11</span><span>made with care</span></footer></section>
}
