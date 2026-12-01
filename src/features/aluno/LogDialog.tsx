import { useEffect, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, NumberStepper, TextInput } from '../../components/ui'
import { formatMinutes, goalDetail } from '../../data/goals'
import type { GoalLog, WeeklyGoal } from '../../data/types'

interface LogDialogProps {
  goal: WeeklyGoal | null
  log: GoalLog | undefined
  onClose: () => void
  onSave: (log: GoalLog) => Promise<void>
}

/** Registro opcional depois de marcar uma meta: tempo, questões, acertos e tema. */
export function LogDialog({ goal, log, onClose, onSave }: LogDialogProps) {
  const [minutes, setMinutes] = useState(0)
  const [questions, setQuestions] = useState('')
  const [correct, setCorrect] = useState('')
  const [topic, setTopic] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Preenche ao abrir: o que já foi registrado, ou o tempo estimado.
  useEffect(() => {
    if (!goal) return
    setMinutes(log?.minutes ?? goal.estimatedMinutes)
    setQuestions(log?.questions?.toString() ?? (goal.unit === 'questoes' ? String(goal.quantity) : ''))
    setCorrect(log?.correct?.toString() ?? '')
    setTopic(log?.topic ?? '')
    setError(null)
    setSaving(false)
  }, [goal, log])

  const asksQuestions = goal?.unit === 'questoes' || goal?.unit === 'simulados'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!goal || !log) return
    const q = questions ? Number(questions) : undefined
    const c = correct ? Number(correct) : undefined
    if (c !== undefined && q === undefined) return setError('Informe quantas questões você fez para registrar os acertos.')
    if (c !== undefined && q !== undefined && c > q) return setError('Os acertos não podem passar do número de questões.')
    setSaving(true)
    try {
      await onSave({ ...log, minutes, questions: q, correct: c, topic: topic.trim() || undefined })
      onClose()
    } catch {
      setError('Não foi possível salvar agora. Tente de novo.')
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={goal !== null}
      onClose={onClose}
      title="Como foi?"
      description={goal ? `${goal.subject} · ${goalDetail(goal)}. Registrar é opcional, mas ajuda você e seu mentor a ver sua evolução.` : undefined}
    >
      {goal && (
        <form className="log-form" onSubmit={submit} noValidate>
          <NumberStepper
            label="Tempo de estudo"
            value={minutes}
            onChange={setMinutes}
            min={0}
            max={600}
            step={5}
            unit={() => (minutes >= 60 ? `minutos (${formatMinutes(minutes)})` : 'minutos')}
            hint={`Estimado pelo mentor: ${formatMinutes(goal.estimatedMinutes)}.`}
          />
          {asksQuestions && (
            <div className="log-form__row">
              <Field label="Questões" optional>
                <TextInput type="number" inputMode="numeric" min={0} value={questions} onChange={(e) => setQuestions(e.target.value)} />
              </Field>
              <Field label="Acertos" optional error={error ?? undefined}>
                <TextInput type="number" inputMode="numeric" min={0} value={correct} onChange={(e) => setCorrect(e.target.value)} />
              </Field>
            </div>
          )}
          {goal.kind === 'flexivel' && (
            <Field label="Qual tema você estudou?" optional>
              <TextInput value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ex.: Termologia" maxLength={80} />
            </Field>
          )}
          {error && !asksQuestions && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}
          <div className="dialog__footer">
            <Button variant="ghost" onClick={onClose}>
              Agora não
            </Button>
            <Button type="submit" loading={saving}>
              Salvar registro
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
