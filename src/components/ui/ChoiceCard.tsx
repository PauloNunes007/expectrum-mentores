import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cx } from './cx'
import './ChoiceCard.css'

export interface ChoiceCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'title'> {
  /** checkbox: várias escolhas. radio: uma só. */
  type?: 'checkbox' | 'radio'
  title: ReactNode
  description?: ReactNode
  /** Conteúdo extra à direita (ex.: selo). */
  aside?: ReactNode
}

/** Opção grande e fácil de tocar, para escolhas em formulários (ex.: vestibulares). */
export const ChoiceCard = forwardRef<HTMLInputElement, ChoiceCardProps>(function ChoiceCard(
  { type = 'checkbox', title, description, aside, className, ...rest },
  ref,
) {
  return (
    <label className={cx('choice', `choice--${type}`, className)}>
      <input ref={ref} type={type} className="choice__input" {...rest} />
      <span className="choice__indicator" aria-hidden="true">
        {type === 'checkbox' ? <Check /> : <span className="choice__dot" />}
      </span>
      <span className="choice__text">
        <span className="choice__title">{title}</span>
        {description && <span className="choice__description">{description}</span>}
      </span>
      {aside && <span className="choice__aside">{aside}</span>}
    </label>
  )
})
