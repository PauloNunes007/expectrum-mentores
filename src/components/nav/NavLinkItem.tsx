import { Link } from 'react-router-dom'
import type { NavItem } from './types'

interface Props {
  item: NavItem
  active: boolean
  className: string
  onNavigate?: (to: string) => void
}

/** Link de navegação com aria-current para leitores de tela. */
export function NavLinkItem({ item, active, className, onNavigate }: Props) {
  return (
    <Link
      to={item.to}
      className={className}
      aria-current={active ? 'page' : undefined}
      onClick={(e) => {
        if (onNavigate) {
          e.preventDefault()
          onNavigate(item.to)
        }
      }}
    >
      <span className="nav-icon" aria-hidden="true">
        {item.icon}
      </span>
      <span className="nav-label">{item.label}</span>
      {item.badge ? (
        <span className="nav-badge tabular" aria-label={`${item.badge} pendentes`}>
          {item.badge}
        </span>
      ) : null}
    </Link>
  )
}
