/**
 * Lógica compartilhada de marcar/desmarcar metas e registrar o estudo.
 * Usada na tela de Metas e no bloco "Hoje" da tela inicial.
 */
import { useState } from 'react'
import { saveGoalLog, undoGoal } from '../../data/api'
import { goalStatus, todayISO } from '../../data/goals'
import type { GoalLog, GoalStatus, WeeklyGoal } from '../../data/types'

export function useGoalActions(initialLogs: GoalLog[]) {
  const today = todayISO()
  const [logs, setLogs] = useState<Record<string, GoalLog>>(() => Object.fromEntries(initialLogs.map((l) => [l.goalId, l])))
  const [editing, setEditing] = useState<WeeklyGoal | null>(null)
  const [message, setMessage] = useState('')

  const remove = (id: string) =>
    setLogs((l) => {
      const next = { ...l }
      delete next[id]
      return next
    })

  const statusOf = (g: WeeklyGoal): GoalStatus => goalStatus(g, logs[g.id], today)

  /** Um toque: marca (e abre o registro opcional) ou desmarca. */
  const toggle = async (goal: WeeklyGoal) => {
    const previous = logs[goal.id]
    if (previous) {
      remove(goal.id)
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
      remove(goal.id)
      setMessage('Não foi possível marcar. Tente de novo.')
    }
  }

  const saveDetails = async (log: GoalLog) => {
    await saveGoalLog(log)
    setLogs((l) => ({ ...l, [log.goalId]: log }))
  }

  return { logs, statusOf, toggle, saveDetails, editing, setEditing, message, today }
}
