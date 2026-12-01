import { NavLinkItem } from './NavLinkItem'
import type { NavProps } from './types'
import { useIsActive } from './useActivePath'
import './Nav.css'

/** Barra inferior — padrão do aluno no celular. Use no máximo 5 itens. */
export function BottomNav({ items, currentPath, onNavigate, className }: NavProps & { className?: string }) {
  const isActive = useIsActive(currentPath)
  return (
    <nav className={`bottom-nav ${className ?? ''}`} aria-label="Navegação principal">
      <ul className="bottom-nav__list">
        {items.map((item) => (
          <li key={item.to}>
            <NavLinkItem item={item} active={isActive(item.to, item.end)} className="bottom-nav__link" onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
