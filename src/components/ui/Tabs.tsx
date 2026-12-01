import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cx } from './cx'
import './Tabs.css'

export interface TabItem {
  id: string
  label: string
  icon?: ReactNode
  /** Número pequeno ao lado do rótulo (ex.: quantidade de alunos). */
  count?: number
  content: ReactNode
}

interface TabsProps {
  items: TabItem[]
  /** Nome do grupo de abas, lido por leitores de tela. */
  label: string
  defaultValue?: string
  value?: string
  onChange?: (id: string) => void
  /** underline: navegação de seções. segmented: alternar visões curtas. */
  variant?: 'underline' | 'segmented'
  className?: string
}

/**
 * Abas acessíveis: setas esquerda/direita mudam de aba, Home/End vão
 * para a primeira/última. Segue o padrão WAI-ARIA.
 */
export function Tabs({ items, label, defaultValue, value, onChange, variant = 'underline', className }: TabsProps) {
  const baseId = useId()
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.id)
  const active = value ?? internal
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const select = (id: string) => {
    if (value === undefined) setInternal(id)
    onChange?.(id)
  }

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const last = items.length - 1
    let next: number | null = null
    if (e.key === 'ArrowRight') next = index === last ? 0 : index + 1
    if (e.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = last
    if (next === null) return
    e.preventDefault()
    select(items[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className={cx('tabs', `tabs--${variant}`, className)}>
      <div role="tablist" aria-label={label} className="tabs__list">
        {items.map((item, i) => {
          const selected = item.id === active
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              role="tab"
              type="button"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              className="tabs__tab"
              onClick={() => select(item.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.count !== undefined && <span className="tabs__count tabular">{item.count}</span>}
            </button>
          )
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          aria-labelledby={`${baseId}-tab-${item.id}`}
          hidden={item.id !== active}
          tabIndex={0}
          className="tabs__panel"
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}
