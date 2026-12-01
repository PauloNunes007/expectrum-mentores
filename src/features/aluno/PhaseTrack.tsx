import { PHASES } from '../../data/phases'
import type { Phase } from '../../data/types'

/** Linha das 4 fases, destacando a atual e as já concluídas. */
export function PhaseTrack({ current }: { current: Phase }) {
  const currentIndex = PHASES.findIndex((p) => p.id === current)
  return (
    <ol className="phase-track" aria-label="Fases da preparação">
      {PHASES.map((p, i) => {
        const state = i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'next'
        return (
          <li key={p.id} className={`phase-track__step phase-track__step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="phase-track__bar" aria-hidden="true" />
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
