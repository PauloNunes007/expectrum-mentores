import type { ReactNode } from 'react'
import { Brand } from './Brand'
import { NavLinkItem } from './NavLinkItem'
import type { NavProps } from './types'
import { useIsActive } from './useActivePath'
import './Nav.css'

interface SidebarProps extends NavProps {
  /** Conteúdo no rodapé da barra (ex.: perfil, seletor de tema). */
  footer?: ReactNode
  className?: string
}

/** Navegação lateral — padrão do mentor no computador. */
export function Sidebar({ items, currentPath, onNavigate, footer, className }: SidebarProps) {
  const isActive = useIsActive(currentPath)
  return (
    <nav className={`sidebar ${className ?? ''}`} aria-label="Navegação principal">
      <div className="sidebar__brand">
        <Brand />
      </div>
      <ul className="sidebar__list">
        {items.map((item) => (
          <li key={item.to}>
            <NavLinkItem item={item} active={isActive(item.to, item.end)} className="sidebar__link" onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
      {footer && <div className="sidebar__footer">{footer}</div>}
    </nav>
  )
}
