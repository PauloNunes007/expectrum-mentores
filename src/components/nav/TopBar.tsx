import type { ReactNode } from 'react'
import './Nav.css'

interface TopBarProps {
  title: string
  /** Elemento à esquerda (ex.: botão voltar ou marca). */
  leading?: ReactNode
  /** Ações à direita. */
  actions?: ReactNode
  className?: string
}

/** Barra superior com título da tela e ações. */
export function TopBar({ title, leading, actions, className }: TopBarProps) {
  return (
    <header className={`topbar ${className ?? ''}`}>
      {leading && <div className="topbar__leading">{leading}</div>}
      <p className="topbar__title">{title}</p>
      {actions && <div className="topbar__actions">{actions}</div>}
    </header>
  )
}
