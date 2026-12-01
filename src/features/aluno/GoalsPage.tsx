/**
 * Metas da semana (cronograma).
 * Pergunta principal: "o que eu tenho para fazer e como está minha semana?"
 *
 * Celular e telas médias: escolha do dia + lista do dia.
 * Computador largo (≥1200px): a semana inteira em 7 colunas.
 * Metas sem dia definido ("qualquer dia") aparecem à parte.
 */
import { useMemo, useState } from 'react'
import { CalendarOff, ChevronLeft, ChevronRight, Coffee } from 'lucide-react'
import { Button, EmptyState, ErrorState, IconButton, PageHeader, ProgressBar, Skeleton } from '../../components/ui'
import { getWeekPlan, saveGoalLog, undoGoal } from '../../data/api'
import { addDays, DAY_LONG, DAY_SHORT, formatMinutes, goalStatus, startOfWeek, todayISO, weekdayIndex, weekRangeLabel } from '../../data/goals'
import { parseDate } from '../../data/exams'
import type { GoalLog, GoalStatus, WeekPlan, WeeklyGoal } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { ExampleNotice } from './ExampleNotice'
import { GoalItem } from './GoalItem'
import { LogDialog } from './LogDialog'
import './goals.css'

export function GoalsPage() {
  const thisWeek = startOfWeek()
  const [weekStart, setWeekStart] = useState(thisWeek)
  const state = useAsync(() => getWeekPlan(weekStart), [weekStart])

  const header = (
    <PageHeader
      eyebrow={weekRangeLabel(weekStart)}
      title="Metas da semana"
      description={weekStart === thisWeek ? 'Toque no círculo para marcar uma meta como feita.' : undefined}
      meta={<ExampleNotice />}
      actions={
        <div className="week-nav" role="group" aria-label="Escolher semana">
          <IconButton variant="secondary" label="Semana anterior" icon={<ChevronLeft />} onClick={() => setWeekStart(addDays(weekStart, -7))} />
          <Button variant="secondary" disabled={weekStart === thisWeek} onClick={() => setWeekStart(thisWeek)}>
            Esta semana
          </Button>
          <IconButton variant="secondary" label="Próxima semana" icon={<ChevronRight />} onClick={() => setWeekStart(addDays(weekStart, 7))} />
        </div>
      }
    />
  )

  return (
    <div className="home">
      {header}
      {state.status === 'loading' && (
        <div className="goals-skeleton" aria-busy="true">
          <span className="sr-only">Carregando metas…</span>
          <Skeleton shape="block" height="5rem" />
          <Skeleton shape="block" height="4.5rem" />
          <Skeleton shape="block" height="4.5rem" />
        </div>
      )}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}
      {state.status === 'success' &&
        (state.data.goals.length === 0 ? (
          <EmptyState
            icon={<CalendarOff />}
            title="Nenhuma meta nesta semana"
            description={
              weekStart > thisWeek
                ? 'Seu mentor ainda não montou as metas desta semana. Elas aparecem aqui assim que forem publicadas.'
                : 'Não há metas registradas para esta semana.'
            }
          />
        ) : (
          <WeekView key={weekStart} plan={state.data} isCurrentWeek={weekStart === thisWeek} />
        ))}
    </div>
  )
}

function WeekView({ plan, isCurrentWeek }: { plan: WeekPlan; isCurrentWeek: boolean }) {
  const wide = useMediaQuery('(min-width: 1200px)')
  const today = todayISO()
  const [logs, setLogs] = useState<Record<string, GoalLog>>(() => Object.fromEntries(plan.logs.map((l) => [l.goalId, l])))
  const [selectedDay, setSelectedDay] = useState(isCurrentWeek ? weekdayIndex(today) : 0)
  const [editing, setEditing] = useState<WeeklyGoal | null>(null)
  const [message, setMessage] = useState('')

  const statusOf = (g: WeeklyGoal): GoalStatus => goalStatus(g, logs[g.id], today)
  const byDay = useMemo(() => DAY_SHORT.map((_, d) => plan.goals.filter((g) => g.day === d)), [plan.goals])
  const anyDay = plan.goals.filter((g) => g.day === null)

  // Marcar: um toque. Abre o registro opcional logo em seguida.
  const toggle = async (goal: WeeklyGoal) => {
    const previous = logs[goal.id]
    if (previous) {
      setLogs(({ [goal.id]: _removed, ...rest }) => rest)
      setMessage(`${goal.subject} desmarcada.`)
      try {
        await undoGoal(goal.id)
      } catch {
        setLogs((l) => ({ ...l, [goal.id]: previous }))
        setMessage('Não foi possível desmarcar. Tente de novo.')
      }
      return
    }
    const log: GoalLog = { goalId: goal.id, doneOn: today }
    setLogs((l) => ({ ...l, [goal.id]: log }))
    setMessage(`${goal.subject} marcada como feita.`)
    try {
      await saveGoalLog(log)
      setEditing(goal)
    } catch {
      setLogs(({ [goal.id]: _removed, ...rest }) => rest)
      setMessage('Não foi possível marcar. Tente de novo.')
    }
  }

  const saveDetails = async (log: GoalLog) => {
    await saveGoalLog(log)
    setLogs((l) => ({ ...l, [log.goalId]: log }))
  }

  const item = (g: WeeklyGoal, compact = false) => (
    <GoalItem key={g.id} goal={g} log={logs[g.id]} status={statusOf(g)} compact={compact} onToggle={() => toggle(g)} onEdit={() => setEditing(g)} />
  )

  return (
    <>
      <WeekSummary goals={plan.goals} logs={logs} statusOf={statusOf} mentorName={plan.mentorName} />

      {wide ? (
        <section aria-label="Semana" className="week-grid">
          {byDay.map((goals, d) => {
            const date = addDays(plan.weekStart, d)
            return (
              <div key={d} className={`week-grid__day${date === today ? ' week-grid__day--today' : ''}`}>
                <h3 className="week-grid__head">
                  <span className="week-grid__weekday">{DAY_SHORT[d]}</span>
                  <span className="week-grid__date tabular">{parseDate(date).getDate()}</span>
                  {date === today && <span className="sr-only"> (hoje)</span>}
                </h3>
                {goals.length ? <ul className="goal-list">{goals.map((g) => item(g, true))}</ul> : <p className="week-grid__free">Livre</p>}
              </div>
            )
          })}
        </section>
      ) : (
        <section aria-label="Dia" className="day-view">
          <DayStrip weekStart={plan.weekStart} today={today} selected={selectedDay} onSelect={setSelectedDay} byDay={byDay} statusOf={statusOf} />
          <h2 className="day-view__title">
            {DAY_LONG[selectedDay]}
            {addDays(plan.weekStart, selectedDay) === today && <span className="day-view__today">Hoje</span>}
          </h2>
          {byDay[selectedDay].length ? (
            <ul className="goal-list">{byDay[selectedDay].map((g) => item(g))}</ul>
          ) : (
            <p className="day-view__free">
              <Coffee aria-hidden="true" />
              Dia livre. Nenhuma meta marcada para este dia.
            </p>
          )}
        </section>
      )}

      {anyDay.length > 0 && (
        <section className="any-day" aria-labelledby="qualquer-dia">
          <div className="any-day__header">
            <h2 id="qualquer-dia" className="page-section__title">
              Qualquer dia da semana
            </h2>
            <p className="page-section__description">Encaixe onde for melhor para você.</p>
          </div>
          <ul className="goal-list goal-list--grid">{anyDay.map((g) => item(g, wide))}</ul>
        </section>
      )}

      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <LogDialog goal={editing} log={editing ? logs[editing.id] : undefined} onClose={() => setEditing(null)} onSave={saveDetails} />
    </>
  )
}

/** Resumo da semana: metas feitas, tempo estudado e atrasadas. Sem caixas. */
function WeekSummary({
  goals,
  logs,
  statusOf,
  mentorName,
}: {
  goals: WeeklyGoal[]
  logs: Record<string, GoalLog>
  statusOf: (g: WeeklyGoal) => GoalStatus
  mentorName: string
}) {
  const done = goals.filter((g) => statusOf(g) === 'feita').length
  const late = goals.filter((g) => statusOf(g) === 'atrasada').length
  const studied = Object.values(logs).reduce((sum, l) => sum + (l.minutes ?? 0), 0)
  const planned = goals.reduce((sum, g) => sum + g.estimatedMinutes, 0)

  return (
    <section className="week-summary" aria-label="Resumo da semana">
      <div className="week-summary__progress">
        <ProgressBar
          label="Metas feitas"
          value={done}
          max={goals.length}
          valueText={`${done} de ${goals.length}`}
          tone={done === goals.length ? 'success' : 'accent'}
        />
        <p className="week-summary__note">Definidas por {mentorName}</p>
      </div>
      <dl className="week-summary__stats">
        <div className="week-summary__stat">
          <dt>Tempo registrado</dt>
          <dd className="tabular">
            {formatMinutes(studied)}
            <span className="week-summary__of"> de {formatMinutes(planned)} previstos</span>
          </dd>
        </div>
        <div className="week-summary__stat">
          <dt>Atrasadas</dt>
          <dd className={`tabular${late ? ' week-summary__late' : ''}`}>{late}</dd>
        </div>
      </dl>
    </section>
  )
}

/** Faixa com os 7 dias. Um ponto indica atraso (âmbar) ou dia completo (verde). */
function DayStrip({
  weekStart,
  today,
  selected,
  onSelect,
  byDay,
  statusOf,
}: {
  weekStart: string
  today: string
  selected: number
  onSelect: (d: number) => void
  byDay: WeeklyGoal[][]
  statusOf: (g: WeeklyGoal) => GoalStatus
}) {
  return (
    <div className="day-strip" role="group" aria-label="Escolher dia">
      {DAY_SHORT.map((label, d) => {
        const date = addDays(weekStart, d)
        const goals = byDay[d]
        const late = goals.some((g) => statusOf(g) === 'atrasada')
        const complete = goals.length > 0 && goals.every((g) => statusOf(g) === 'feita')
        const marker = late ? 'late' : complete ? 'done' : goals.length ? 'some' : 'none'
        const markerText = late ? ', tem meta atrasada' : complete ? ', tudo feito' : goals.length ? `, ${goals.length} metas` : ', livre'
        return (
          <button
            key={d}
            type="button"
            className={`day-strip__day${date === today ? ' day-strip__day--today' : ''}`}
            aria-pressed={selected === d}
            aria-label={`${DAY_LONG[d]}, ${parseDate(date).getDate()}${date === today ? ', hoje' : ''}${markerText}`}
            onClick={() => onSelect(d)}
          >
            <span className="day-strip__weekday">{label}</span>
            <span className="day-strip__date tabular">{parseDate(date).getDate()}</span>
            <span className={`day-strip__marker day-strip__marker--${marker}`} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
