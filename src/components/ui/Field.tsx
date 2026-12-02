import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { AlertCircle, Check } from 'lucide-react'
import { cx } from './cx'
import './Field.css'

interface FieldProps {
  label: string
  /** Dica curta abaixo do campo. */
  hint?: string
  /** Mensagem de erro humana. Quando existe, o campo fica marcado como inválido. */
  error?: string
  /** Marca o campo como opcional (preferimos marcar o opcional, não o obrigatório). */
  optional?: boolean
  className?: string
  /** O controle (TextInput, Textarea, Select ou Autocomplete). Recebe id e aria-* automaticamente. */
  children: ReactElement<Record<string, unknown>>
}

/**
 * Agrupa rótulo, campo, dica e erro, ligando tudo para leitores de tela.
 */
export function Field({ label, hint, error, optional, className, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-dica` : undefined
  const errorId = error ? `${id}-erro` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required: !optional,
      })
    : children

  return (
    <div className={cx('field', error && 'field--error', className)}>
      <label className="field__label" htmlFor={id}>
        {label}
        {optional && <span className="field__optional"> (opcional)</span>}
      </label>
      {control}
      {hint && !error && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field__error" role="alert">
          <AlertCircle aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Ícone dentro do campo, à esquerda. */
  icon?: ReactNode
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { icon, className, ...rest },
  ref,
) {
  if (!icon) return <input ref={ref} className={cx('control', className)} {...rest} />
  return (
    <div className="control-wrap">
      <span className="control-wrap__icon" aria-hidden="true">
        {icon}
      </span>
      <input ref={ref} className={cx('control', 'control--with-icon', className)} {...rest} />
    </div>
  )
})

/**
 * Caixa de texto longo. Começa confortável (6 linhas), cresce sozinha
 * conforme a pessoa escreve e mostra quantos caracteres faltam quando há limite.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, rows = 6, maxLength, value, ...rest }, ref) {
    const area = (
      <textarea ref={ref} rows={rows} maxLength={maxLength} value={value} className={cx('control', 'control--textarea', className)} {...rest} />
    )
    if (!maxLength || typeof value !== 'string') return area
    const left = maxLength - value.length
    return (
      <div className="textarea-wrap">
        {area}
        <span className={cx('textarea-count', left < 40 && 'textarea-count--low')} aria-live={left < 40 ? 'polite' : undefined}>
          {value.length}/{maxLength}
        </span>
      </div>
    )
  },
)

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  description?: string
}

/** Caixa de seleção com área de toque grande (bom para marcar metas no celular). */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, className, id, ...rest },
  ref,
) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <label className={cx('check', className)} htmlFor={inputId}>
      <input ref={ref} id={inputId} type="checkbox" className="check__input" {...rest} />
      <span className="check__box" aria-hidden="true">
        <Check />
      </span>
      <span className="check__text">
        <span className="check__label">{label}</span>
        {description && <span className="check__description">{description}</span>}
      </span>
    </label>
  )
})
