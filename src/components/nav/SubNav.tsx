/**
 * Subnavegação entre páginas irmãs (ex.: Listas · Materiais · Matérias e assuntos),
 * com o mesmo visual das abas sublinhadas. São links de verdade: cada página tem endereço próprio.
 */
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import '../ui/Tabs.css'

export interface SubNavItem {
  to: string
  label: string
  icon?: ReactNode
  end?: boolean
}

export function SubNav({ items, label }: { items: SubNavItem[]; label: string }) {
  return (
    <nav aria-label={label} className="tabs tabs--underline subnav">
      <div className="tabs__list">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end} className="tabs__tab">
            {i.icon}
            {i.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
