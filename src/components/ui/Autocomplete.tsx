/**
 * Campo de texto com sugestões em lista própria (substitui o <datalist> nativo).
 * Padrão WAI-ARIA "combobox com lista": ↑ ↓ navegam, Enter escolhe, Esc fecha.
 * A pessoa pode digitar qualquer texto; as sugestões só ajudam.
 */
import { forwardRef, useId, useState, type InputHTMLAttributes, type KeyboardEvent } from 'react'
import { cx } from './cx'
import './Field.css'
import './Select.css'

interface AutocompleteProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string
  onChange: (value: string) => void
  suggestions: string[]
}

const normalize = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export const Autocomplete = forwardRef<HTMLInputElement, AutocompleteProps>(function Autocomplete(
  { value, onChange, suggestions, className, onBlur, ...rest },
  ref,
) {
  const listId = `${useId()}-sugestoes`
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const q = normalize(value.trim())
  const matches = suggestions.filter((s) => !q || (normalize(s).includes(q) && normalize(s) !== q)).slice(0, 6)
  const visible = open && matches.length > 0

  const choose = (s: string) => {
    onChange(s)
    setOpen(false)
    setActive(-1)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => Math.min(matches.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter' && visible && active >= 0) {
      e.preventDefault()
      choose(matches[active])
    } else if (e.key === 'Escape' && visible) {
      e.preventDefault()
      setOpen(false)
    }
  }

  return (
    <div className={cx('select', visible && 'select--open')}>
      <input
        ref={ref}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={visible}
        aria-controls={listId}
        aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className={cx('control', className)}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={(e) => {
          setOpen(false)
          onBlur?.(e)
        }}
        onKeyDown={onKeyDown}
        {...rest}
      />
      <ul id={listId} role="listbox" className="select__menu" hidden={!visible} aria-label="Sugestões">
        {matches.map((s, i) => (
          <li
            key={s}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            className={cx('select__option', i === active && 'select__option--active')}
            // mousedown evita perder o foco antes de escolher
            onMouseDown={(e) => {
              e.preventDefault()
              choose(s)
            }}
            onPointerMove={() => setActive(i)}
          >
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
})
