import { useId } from 'react'
import { Minus, Plus } from 'lucide-react'
import { IconButton } from './Button'
import './Field.css'
import './NumberStepper.css'

interface NumberStepperProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** Quanto cada toque soma ou subtrai. */
  step?: number
  /** Texto da unidade (ex.: "horas por dia"). Recebe o valor para o plural. */
  unit: (value: number) => string
  hint?: string
}

/** Escolha de número com botões grandes de − e + (bom para o polegar). */
export function NumberStepper({ label, value, onChange, min = 0, max = 99, step = 1, unit, hint }: NumberStepperProps) {
  const id = useId()
  return (
    <div className="stepper" role="group" aria-labelledby={`${id}-rotulo`}>
      <p id={`${id}-rotulo`} className="field__label">
        {label}
      </p>
      <div className="stepper__row">
        <IconButton
          variant="secondary"
          size="lg"
          label={`Diminuir ${label.toLowerCase()}`}
          icon={<Minus />}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        />
        <output className="stepper__value" aria-live="polite">
          <span className="stepper__number tabular">{value}</span>
          <span className="stepper__unit">{unit(value)}</span>
        </output>
        <IconButton
          variant="secondary"
          size="lg"
          label={`Aumentar ${label.toLowerCase()}`}
          icon={<Plus />}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        />
      </div>
      {hint && <p className="field__hint">{hint}</p>}
    </div>
  )
}
