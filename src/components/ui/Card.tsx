import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'
import './Card.css'

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * - default: superfície branca com borda discreta.
   * - muted: fundo azul gelo, para destacar um cartão (use com moderação).
   * - tint: faixa de seção com tom azulado leve.
   * - outline: sem fundo, só borda (agrupamentos secundários).
   */
  variant?: 'default' | 'muted' | 'tint' | 'outline'
  padding?: 'md' | 'lg'
  /** Elemento HTML usado (section, article, li...). */
  as?: 'div' | 'section' | 'article' | 'li'
}

export function Card({ variant = 'default', padding = 'lg', as: Tag = 'div', className, ...rest }: CardProps) {
  return <Tag className={cx('card', `card--${variant}`, `card--pad-${padding}`, className)} {...rest} />
}

export interface CardHeaderProps {
  /** Rótulo pequeno acima do título (ex.: "Semana 12"). */
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  /** Ação no canto direito (botão, link, selo). */
  action?: ReactNode
  /** Nível do título para manter a hierarquia da página. */
  level?: 2 | 3 | 4
}

export function CardHeader({ eyebrow, title, description, action, level = 3 }: CardHeaderProps) {
  const Heading = `h${level}` as const
  return (
    <header className="card__header">
      <div className="card__heading">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Heading className="card__title">{title}</Heading>
        {description && <p className="card__description">{description}</p>}
      </div>
      {action && <div className="card__action">{action}</div>}
    </header>
  )
}

/** Separa grupos de informação dentro do mesmo cartão. */
export function CardDivider() {
  return <hr className="card__divider" />
}

export function CardFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('card__footer', className)} {...rest} />
}

/** Bloco de número de destaque: rótulo + valor + detalhe. */
export function Stat({ label, value, detail }: { label: string; value: ReactNode; detail?: ReactNode }) {
  return (
    <div className="stat">
      <p className="stat__label">{label}</p>
      <p className="stat__value tabular">{value}</p>
      {detail && <p className="stat__detail">{detail}</p>}
    </div>
  )
}
