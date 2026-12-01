import { useId, type ReactNode } from 'react'
import { cx } from './cx'
import './ProgressBar.css'

interface ProgressBarProps {
  /** Valor atual (ex.: metas cumpridas). */
  value: number
  /** Total (ex.: metas da semana). Padrão 100. */
  max?: number
  /** Texto que explica o que está sendo medido. */
  label: string
  /** Texto à direita. Se omitido, mostra a porcentagem. */
  valueText?: ReactNode
  /** Esconde o rótulo visualmente (continua para leitores de tela). */
  hideLabel?: boolean
  size?: 'sm' | 'md'
  /** accent: progresso comum. success: meta atingida. warning: abaixo do esperado. */
  tone?: 'accent' | 'success' | 'warning'
}

export function ProgressBar({ value, max = 100, label, valueText, hideLabel, size = 'md', tone = 'accent' }: ProgressBarProps) {
  const id = useId()
  const safeMax = max > 0 ? max : 1
  const clamped = Math.min(Math.max(value, 0), safeMax)
  const percent = Math.round((clamped / safeMax) * 100)

  return (
    <div className={cx('progress', `progress--${size}`, `progress--${tone}`)}>
      <div className={cx('progress__head', hideLabel && 'sr-only')}>
        <span id={id} className="progress__label">
          {label}
        </span>
        <span className="progress__value tabular">{valueText ?? `${percent}%`}</span>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={`${percent}%`}
      >
        <div className="progress__fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
