import { useId } from 'react'
import { cx } from './cx'
import './RatingScale.css'

interface RatingScaleProps {
  label: string
  /** 5 rótulos curtos, do menor para o maior. */
  labels: [string, string, string, string, string]
  value: number | null
  onChange: (value: number) => void
  error?: string
}

/**
 * Escala de 1 a 5 com botões grandes (grupo de opções nativo por baixo:
 * setas do teclado trocam a escolha). Rótulos das pontas ficam visíveis.
 */
export function RatingScale({ label, labels, value, onChange, error }: RatingScaleProps) {
  const id = useId()
  return (
    <fieldset className={cx('rating', error && 'rating--error')} aria-describedby={error ? `${id}-erro` : undefined}>
      <legend className="field__label">{label}</legend>
      <div className="rating__options">
        {labels.map((l, i) => {
          const v = i + 1
          return (
            <label key={v} className="rating__option">
              <input type="radio" name={id} value={v} checked={value === v} onChange={() => onChange(v)} className="rating__input" />
              <span className="rating__face">
                <span className="rating__number tabular">{v}</span>
                <span className="rating__text">{l}</span>
              </span>
            </label>
          )
        })}
      </div>
      <div className="rating__ends" aria-hidden="true">
        <span>{labels[0]}</span>
        <span>{labels[4]}</span>
      </div>
      {error && (
        <p id={`${id}-erro`} className="field__error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
