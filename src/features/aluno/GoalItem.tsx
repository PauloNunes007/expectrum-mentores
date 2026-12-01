import { AlertTriangle, Check, Clock, Pencil } from 'lucide-react'
import { Badge, IconButton } from '../../components/ui'
import { formatMinutes, goalDetail } from '../../data/goals'
import type { GoalLog, GoalStatus, WeeklyGoal } from '../../data/types'

interface GoalItemProps {
  goal: WeeklyGoal
  log?: GoalLog
  status: GoalStatus
  onToggle: () => void
  onEdit: () => void
  /** Versão compacta, para a grade da semana no computador. */
  compact?: boolean
}

/** Uma meta: um toque no círculo marca como feita. */
export function GoalItem({ goal, log, status, onToggle, onEdit, compact }: GoalItemProps) {
  const done = status === 'feita'
  return (
    <li className={`goal goal--${status}${compact ? ' goal--compact' : ''}`}>
      <button
        type="button"
        className="goal__check"
        aria-pressed={done}
        aria-label={done ? `Desmarcar ${goal.subject}, ${goalDetail(goal)}` : `Marcar ${goal.subject}, ${goalDetail(goal)}, como feita`}
        onClick={onToggle}
      >
        <span className="goal__circle" aria-hidden="true">
          <Check />
        </span>
      </button>
      <div className="goal__body">
        <p className="goal__subject">{goal.subject}</p>
        <p className="goal__detail">{log?.topic ? `${log.topic} · ${goalDetail(goal).split(' · ')[0]}` : goalDetail(goal)}</p>
        <p className="goal__meta">
          {done && log ? (
            <span>
              Feita
              {log.minutes ? ` · ${formatMinutes(log.minutes)}` : ''}
              {log.questions ? ` · ${log.correct ?? 0}/${log.questions} acertos` : ''}
            </span>
          ) : (
            <span className="goal__time">
              <Clock aria-hidden="true" />
              {formatMinutes(goal.estimatedMinutes)}
            </span>
          )}
          {status === 'atrasada' && (
            <Badge tone="warning" icon={<AlertTriangle aria-hidden="true" />}>
              Atrasada
            </Badge>
          )}
        </p>
      </div>
      {done && <IconButton label={`Editar registro de ${goal.subject}`} icon={<Pencil />} size="sm" onClick={onEdit} className="goal__edit" />}
    </li>
  )
}
