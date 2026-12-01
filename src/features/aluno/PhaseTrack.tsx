import { Check } from 'lucide-react'
import { PHASES } from '../../data/phases'
import type { Phase } from '../../data/types'

/**
 * As 4 fases da preparação.
 * Celular: linha horizontal compacta. Computador: lista vertical.
 * (Mesma marcação; o CSS muda a orientação.)
 */
export function PhaseTrack({ current }: { current: Phase }) {
  const currentIndex = PHASES.findIndex((p) => p.id === current)
  return (
    <ol className="phase-track" aria-label="Fases da preparação">
      {PHASES.map((p, i) => {
        const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'next'
        return (
          <li key={p.id} className={`phase-track__step phase-track__step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="phase-track__marker" aria-hidden="true">
              {state === 'done' && <Check />}
            </span>
            <span className="phase-track__label">
              {p.label}
              {state === 'done' && <span className="sr-only"> (concluída)</span>}
              {state === 'current' && <span className="sr-only"> (atual)</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
