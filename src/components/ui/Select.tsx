/**
 * Lista de opções personalizada (substitui o <select> nativo).
 * Padrão WAI-ARIA "select-only combobox":
 * - Enter, Espaço ou ↓ abrem; ↑ ↓ Home End navegam; Enter escolhe; Esc fecha.
 * - Digitar letras pula para a opção que começa com elas.
 * Recebe id/aria-* do <Field>, como os outros campos.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cx } from './cx'
import './Select.css'

export interface SelectOption {
  value: string
  label: string
  description?: string
}

interface SelectProps {
  options: SelectOption[]
  value: string | null
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  id?: string
  className?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  'aria-labelledby'?: string
  required?: boolean
}

export function Select({ options, value, onChange, placeholder = 'Escolha uma opção', disabled, id, className, required, ...aria }: SelectProps) {
  const autoId = useId()
  const buttonId = id ?? `${autoId}-botao`
  const listId = `${autoId}-lista`
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const typed = useRef({ text: '', at: 0 })

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null

  // Fecha ao clicar fora.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  // Mantém a opção ativa visível ao navegar pelo teclado.
  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const openList = () => {
    setActive(selectedIndex >= 0 ? selectedIndex : 0)
    setUp(shouldOpenUp(rootRef.current))
    setOpen(true)
  }
  const choose = (i: number) => {
    onChange(options[i].value)
    setOpen(false)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled) return
    const last = options.length - 1
    if (!open) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault()
        openList()
      }
      return
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((a) => Math.min(last, a + 1))
        return
      case 'ArrowUp':
        e.preventDefault()
        setActive((a) => Math.max(0, a - 1))
        return
      case 'Home':
        e.preventDefault()
        setActive(0)
        return
      case 'End':
        e.preventDefault()
        setActive(last)
        return
      case 'Enter':
      case ' ':
        e.preventDefault()
        choose(active)
        return
      case 'Escape':
        e.preventDefault()
        setOpen(false)
        return
      case 'Tab':
        setOpen(false)
        return
    }
    // Busca por digitação
    if (e.key.length === 1) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now }
      const found = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text))
      if (found >= 0) setActive(found)
    }
  }

  return (
    <div ref={rootRef} className={cx('select', open && 'select--open', up && 'select--up', className)}>
      <button
        id={buttonId}
        type="button"
        role="combobox"
        className="control select__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-required={required || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        {...aria}
      >
        <span className={cx('select__value', !selected && 'select__value--placeholder')}>{selected ? selected.label : placeholder}</span>
        <ChevronDown className="select__chevron" aria-hidden="true" />
      </button>
      <ul ref={listRef} id={listId} role="listbox" className="select__menu" aria-labelledby={buttonId} hidden={!open} tabIndex={-1}>
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${listId}-${i}`}
            data-index={i}
            role="option"
            aria-selected={o.value === value}
            className={cx('select__option', i === active && 'select__option--active')}
            onPointerMove={() => setActive(i)}
            onClick={() => choose(i)}
          >
            <span className="select__option-text">
              <span>{o.label}</span>
              {o.description && <span className="select__option-description">{o.description}</span>}
            </span>
            {o.value === value && <Check className="select__check" aria-hidden="true" />}
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Abre a lista para cima quando não cabe embaixo (ex.: perto do fim de uma
 * janela sobreposta ou da tela). Considera o contêiner com rolagem mais próximo.
 */
function shouldOpenUp(el: HTMLElement | null, menuHeight = 280) {
  if (!el) return false
  const rect = el.getBoundingClientRect()
  let bottom = window.innerHeight
  let top = 0
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY
    if (o === 'auto' || o === 'scroll' || o === 'hidden') {
      const r = p.getBoundingClientRect()
      bottom = Math.min(bottom, r.bottom)
      top = Math.max(top, r.top)
      break
    }
  }
  const below = bottom - rect.bottom
  const above = rect.top - top
  return below < menuHeight && above > below
}
