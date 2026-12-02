/**
 * Check-in semanal: no máximo 4 perguntas.
 * Pergunta principal: "como foi a sua semana?" O mentor lê antes de montar a próxima.
 */
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, Pencil } from 'lucide-react'
import { Button, Card, ErrorState, Field, PageHeader, RatingScale, Skeleton, Textarea } from '../../components/ui'
import { getCheckin, saveCheckin } from '../../data/api'
import { startOfWeek, weekRangeLabel } from '../../data/goals'
import type { Checkin } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from './ExampleNotice'
import './checkin.css'

const WEEK_LABELS: [string, string, string, string, string] = ['Muito difícil', 'Difícil', 'Normal', 'Boa', 'Ótima']
const ENERGY_LABELS: [string, string, string, string, string] = ['Muito baixa', 'Baixa', 'Média', 'Alta', 'Muito alta']

export function CheckinPage() {
  const week = startOfWeek()
  const state = useAsync(() => getCheckin(week))
  return (
    <div className="home">
      <PageHeader
        eyebrow={weekRangeLabel(week)}
        title="Check-in da semana"
        description="Quatro perguntas rápidas. Seu mentor lê antes de montar a próxima semana."
        meta={<ExampleNotice />}
      />
      {state.status === 'loading' && <Skeleton shape="block" height="24rem" />}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}
      {state.status === 'success' && <CheckinForm week={week} initial={state.data} />}
    </div>
  )
}

function CheckinForm({ week, initial }: { week: string; initial: Checkin | null }) {
  const navigate = useNavigate()
  const [sent, setSent] = useState<Checkin | null>(initial)
  const [editing, setEditing] = useState(initial === null)
  const [weekRating, setWeekRating] = useState<number | null>(initial?.weekRating ?? null)
  const [energy, setEnergy] = useState<number | null>(initial?.energy ?? null)
  const [difficulty, setDifficulty] = useState(initial?.difficulty ?? '')
  const [message, setMessage] = useState(initial?.messageToMentor ?? '')
  const [errors, setErrors] = useState<{ week?: string; energy?: string; save?: string }>({})
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!weekRating) next.week = 'Escolha uma opção de 1 a 5.'
    if (!energy) next.energy = 'Escolha uma opção de 1 a 5.'
    setErrors(next)
    if (next.week || next.energy) return
    const checkin: Checkin = {
      weekStart: week,
      weekRating: weekRating!,
      energy: energy!,
      difficulty: difficulty.trim(),
      messageToMentor: message.trim(),
      sentAt: new Date().toISOString(),
    }
    setSaving(true)
    try {
      await saveCheckin(checkin)
      setSent(checkin)
      setEditing(false)
    } catch {
      setErrors({ save: 'Não foi possível enviar agora. Tente de novo.' })
    } finally {
      setSaving(false)
    }
  }

  if (sent && !editing) {
    return (
      <Card className="checkin-done">
        <div className="checkin-done__head">
          <CheckCircle2 className="checkin-done__icon" aria-hidden="true" />
          <div>
            <h2 className="checkin-done__title">Check-in enviado</h2>
            <p className="checkin-done__sub">Seu mentor vai ler antes de montar a próxima semana.</p>
          </div>
        </div>
        <dl className="checkin-summary">
          <div>
            <dt>Como foi a semana</dt>
            <dd>{WEEK_LABELS[sent.weekRating - 1]}</dd>
          </div>
          <div>
            <dt>Energia</dt>
            <dd>{ENERGY_LABELS[sent.energy - 1]}</dd>
          </div>
          {sent.difficulty && (
            <div className="checkin-summary__wide">
              <dt>Maior dificuldade</dt>
              <dd>{sent.difficulty}</dd>
            </div>
          )}
          {sent.messageToMentor && (
            <div className="checkin-summary__wide">
              <dt>Recado para o mentor</dt>
              <dd>{sent.messageToMentor}</dd>
            </div>
          )}
        </dl>
        <div className="checkin-done__actions">
          <Button variant="secondary" iconLeft={<Pencil />} onClick={() => setEditing(true)}>
            Editar respostas
          </Button>
          <Button variant="ghost" onClick={() => navigate('/aluno')}>
            Voltar ao início
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card as="section" className="checkin-card">
      <form className="checkin-form" onSubmit={submit} noValidate>
        <RatingScale label="1. Como foi sua semana de estudos?" labels={WEEK_LABELS} value={weekRating} onChange={setWeekRating} error={errors.week} />
        <RatingScale label="2. Como está sua energia?" labels={ENERGY_LABELS} value={energy} onChange={setEnergy} error={errors.energy} />
        <Field label="3. Qual foi sua maior dificuldade?" optional hint="Uma matéria, um tema ou algo da rotina.">
          <Textarea rows={5} value={difficulty} onChange={(e) => setDifficulty(e.target.value)} maxLength={500} />
        </Field>
        <Field label="4. Quer dizer algo ao seu mentor?" optional>
          <Textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
        </Field>
        {errors.save && (
          <p className="field__error" role="alert">
            {errors.save}
          </p>
        )}
        <div className="checkin-form__actions">
          {sent && (
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
          )}
          <Button type="submit" size="lg" loading={saving}>
            {sent ? 'Salvar alterações' : 'Enviar check-in'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
