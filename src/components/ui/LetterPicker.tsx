/**
 * Escolha de uma letra (A–E ou C/E), usada no gabarito e nas respostas do aluno.
 * Padrão WAI-ARIA "radiogroup": ← → mudam a escolha, Tab sai do grupo.
 * Com `allowClear`, tocar de novo na letra escolhida limpa (deixa em branco).
 */
import { useRef, type KeyboardEvent } from 'react'
import { cx } from './cx'
import './LetterPicker.css'

interface LetterPickerProps {
  letters: string[]
  value: string | null
  onChange: (letter: string | null) => void
  /** Nome do grupo para leitores de tela (ex.: "Gabarito da questão 3"). */
  label: string
  allowClear?: boolean
  disabled?: boolean
  size?: 'sm' | 'md'
  /** Destaca a letra certa e a marcada (resultado do aluno). */
  correct?: string | null
  className?: string
}

export function LetterPicker({ letters, value, onChange, label, allowClear, disabled, size = 'md', correct, className }: LetterPickerProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const current = value ? letters.indexOf(value) : -1
  const focusable = current >= 0 ? current : 0

  const move = (e: KeyboardEvent, i: number) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!delta) return
    e.preventDefault()
    const next = (i + delta + letters.length) % letters.length
    onChange(letters[next])
    refs.current[next]?.focus()
  }

  return (
    <div role="radiogroup" aria-label={label} aria-disabled={disabled || undefined} className={cx('letters', `letters--${size}`, correct !== undefined && 'letters--result', className)}>
      {letters.map((l, i) => {
        const checked = value === l
        const state = correct ? (l === correct ? 'certa' : checked ? 'errada' : undefined) : undefined
        return (
          <button
            key={l}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={i === focusable ? 0 : -1}
            disabled={disabled}
            className="letters__item"
            data-state={state}
            onClick={() => onChange(checked && allowClear ? null : l)}
            onKeyDown={(e) => move(e, i)}
          >
            {l}
          </button>
        )
      })}
    </div>
  )
}
