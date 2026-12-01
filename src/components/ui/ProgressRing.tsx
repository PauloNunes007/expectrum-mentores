import type { ReactNode } from 'react'
import { cx } from './cx'
import './ProgressRing.css'

interface ProgressRingProps {
  /** 0 a 100 */
  percent: number
  /** Texto lido por leitores de tela (ex.: "58% das metas da semana"). */
  label: string
  /** Conteúdo no centro do anel. */
  children?: ReactNode
  size?: 'sm' | 'lg'
  /** onHero: cores para usar sobre o painel azul de destaque. */
  tone?: 'default' | 'onHero'
  className?: string
}

/** Anel de progresso (SVG). Usa só cores dos tokens. */
export function ProgressRing({ percent, label, children, size = 'lg', tone = 'default', className }: ProgressRingProps) {
  const p = Math.max(0, Math.min(100, percent))
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className={cx('ring', `ring--${size}`, `ring--${tone}`, className)} role="img" aria-label={label}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="ring__track" cx="60" cy="60" r={r} />
        <circle className="ring__value" cx="60" cy="60" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} />
      </svg>
      {children && <div className="ring__center">{children}</div>}
    </div>
  )
}
