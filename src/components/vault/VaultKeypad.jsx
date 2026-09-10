import { Delete, UnlockKeyhole } from 'lucide-react'
import { motion } from 'motion/react'
import { isKeypadLocked } from '../../constants/vaultStates'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

export function VaultKeypad({ state, onDigit, onClear, onConfirm }) {
  const disabled = isKeypadLocked(state)
  return (
    <div className="keypad" aria-label="Bàn phím mở két">
      {KEYS.map((digit) => <Key key={digit} label={digit} disabled={disabled} onClick={() => onDigit(digit)} />)}
      <Key label={<Delete size={13} strokeWidth={1.8} />} ariaLabel="Xóa số cuối" className="keypad-button--action" disabled={disabled} onClick={onClear} />
      <Key label="0" disabled={disabled} onClick={() => onDigit('0')} />
      <Key label={<UnlockKeyhole size={14} strokeWidth={1.8} />} ariaLabel="Xác nhận mã" className="keypad-button--action keypad-button--confirm" disabled={disabled} onClick={onConfirm} />
    </div>
  )
}

function Key({ label, ariaLabel, className = '', disabled, onClick }) {
  return <motion.button type="button" className={`keypad-button ${className}`} aria-label={ariaLabel ?? `Nhập số ${label}`} disabled={disabled} whileTap={disabled ? undefined : { y: 1 }} transition={{ duration: 0.05 }} onClick={onClick}>{label}</motion.button>
}
