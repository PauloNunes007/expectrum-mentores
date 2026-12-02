/**
 * Montar a semana de um aluno (mentor).
 * Pergunta principal: "o que esse aluno vai fazer nesta semana?"
 *
 * - Escolha do aluno e da semana.
 * - Metas agrupadas por dia, com adicionar/editar/remover.
 * - Carga da semana comparada às horas que o aluno tem por dia.
 * - Duplicar a semana anterior, orientação da semana e publicar.
 * As mudanças ficam em rascunho até "Publicar semana".
 */
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Copy, Pencil, Plus, Send, Trash2, Users } from 'lucide-react'
import {
  Button,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  PageHeader,
  ProgressBar,
  Select,
  Skeleton,
  Textarea,
} from '../../components/ui'
import { getMentorWeek, listMentorStudents, saveMentorWeek } from '../../data/api'
import { addDays, DAY_LONG, DAY_SHORT, formatMinutes, goalDetail, startOfWeek, weekRangeLabel } from '../../data/goals'
import type { MentorStudent, MentorWeek, WeeklyGoal } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from '../aluno/ExampleNotice'
import { GoalFormDialog, type GoalDraft } from './GoalFormDialog'

const WEEKDAYS_PLUS_ANY: Array<number | null> = [0, 1, 2, 3, 4, 5, 6, null]

export function WeekBuilderPage() {
  const [params, setParams] = useSearchParams()
  const thisWeek = startOfWeek()
  const studentId = params.get('aluno')
  const weekStart = params.get('semana') ?? thisWeek
  const students = useAsync(listMentorStudents)

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => next.set(k, v))
    setParams(next, { replace: true })
  }

  const student = students.status === 'success' ? students.data.find((s) => s.id === studentId) ?? null : null

  return (
    <div className="home">
      <PageHeader
        eyebrow={weekRangeLabel(weekStart)}
        title="Metas da semana"
        description="Monte a semana de cada aluno. Ele só vê as mudanças depois que você publicar."
        meta={<ExampleNotice />}
      />

      {students.status === 'loading' && <Skeleton shape="block" height="4rem" />}
      {students.status === 'error' && <ErrorState onRetry={students.reload} />}
      {students.status === 'success' && (
        <div className="builder-toolbar">
          <div className="builder-toolbar__student">
            <Field label="Aluno">
              <Select
                value={studentId}
                onChange={(v) => set({ aluno: v })}
                placeholder="Escolha um aluno"
                options={students.data.map((s) => ({ value: s.id, label: s.name, description: `${s.course} · ${s.hoursPerDay}h por dia` }))}
              />
            </Field>
          </div>
          <div className="week-nav" role="group" aria-label="Escolher semana">
            <IconButton variant="secondary" label="Semana anterior" icon={<ChevronLeft />} onClick={() => set({ semana: addDays(weekStart, -7) })} />
            <Button variant="secondary" disabled={weekStart === thisWeek} onClick={() => set({ semana: thisWeek })}>
              Esta semana
            </Button>
            <IconButton variant="secondary" label="Próxima semana" icon={<ChevronRight />} onClick={() => set({ semana: addDays(weekStart, 7) })} />
          </div>
        </div>
      )}

      {students.status === 'success' && !student && (
        <EmptyState icon={<Users />} title="Escolha um aluno" description="Selecione o aluno acima para ver e montar as metas da semana dele." />
      )}
      {student && <WeekLoader key={`${student.id}|${weekStart}`} student={student} weekStart={weekStart} />}
    </div>
  )
}

function WeekLoader({ student, weekStart }: { student: MentorStudent; weekStart: string }) {
  const state = useAsync(() => Promise.all([getMentorWeek(student.id, weekStart), getMentorWeek(student.id, addDays(weekStart, -7))]))
  if (state.status === 'loading')
    return (
      <div className="builder" aria-busy="true">
        <span className="sr-only">Carregando semana…</span>
        <Skeleton shape="block" height="24rem" />
        <Skeleton shape="block" height="16rem" />
      </div>
    )
  if (state.status === 'error') return <ErrorState onRetry={state.reload} />
  const [week, previous] = state.data
  return <Builder student={student} week={week} previous={previous} />
}

let draftCounter = 0
const newId = (studentId: string) => `meta-${studentId}-${Date.now()}-${draftCounter++}`

function Builder({ student, week, previous }: { student: MentorStudent; week: MentorWeek; previous: MentorWeek }) {
  const [goals, setGoals] = useState<WeeklyGoal[]>(week.goals)
  const [orientation, setOrientation] = useState(week.orientation)
  const [published, setPublished] = useState(week.published)
  const [saved, setSaved] = useState({ goals: week.goals, orientation: week.orientation })
  const [editing, setEditing] = useState<{ goal: WeeklyGoal | null; day: number | null } | null>(null)
  const [confirmDuplicate, setConfirmDuplicate] = useState(false)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)

  const dirty = JSON.stringify(goals) !== JSON.stringify(saved.goals) || orientation !== saved.orientation
  const firstName = student.name.split(' ')[0]

  // Aviso ao sair da página com alterações não publicadas.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const byDay = useMemo(() => WEEKDAYS_PLUS_ANY.map((d) => goals.filter((g) => g.day === d)), [goals])
  const total = goals.reduce((s, g) => s + g.estimatedMinutes, 0)
  const capacityDay = student.hoursPerDay * 60
  const capacityWeek = capacityDay * 7

  const saveGoal = (draft: GoalDraft) => {
    setFeedback(null)
    if (editing?.goal) setGoals((list) => list.map((g) => (g.id === editing.goal!.id ? { ...g, ...draft } : g)))
    else setGoals((list) => [...list, { ...draft, id: newId(student.id), weekStart: week.weekStart }])
    setEditing(null)
  }
  const removeGoal = (g: WeeklyGoal) => {
    setFeedback(null)
    setGoals((list) => list.filter((x) => x.id !== g.id))
  }
  const duplicate = () => {
    setGoals(previous.goals.map((g) => ({ ...g, id: newId(student.id), weekStart: week.weekStart })))
    setConfirmDuplicate(false)
    setFeedback({ tone: 'ok', text: `Semana anterior copiada (${previous.goals.length} metas). Ajuste o que precisar e publique.` })
  }
  const publish = async () => {
    setSaving(true)
    setFeedback(null)
    try {
      const { noticeSent } = await saveMentorWeek(student.id, week.weekStart, goals, orientation)
      setSaved({ goals, orientation })
      setPublished(true)
      setFeedback({
        tone: 'ok',
        text: noticeSent
          ? `Semana publicada. ${firstName} recebeu um aviso no mural sobre a mudança.`
          : `Semana publicada. ${firstName} já vê as metas.`,
      })
    } catch {
      setFeedback({ tone: 'error', text: 'Não foi possível publicar agora. Tente de novo.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="builder">
      {/* Metas por dia */}
      <section className="builder__days" aria-label="Metas por dia">
        {goals.length === 0 && (
          <Card className="builder__empty">
            <EmptyState
              size="compact"
              icon={<Plus />}
              title="Semana ainda vazia"
              description={
                previous.goals.length
                  ? `Comece copiando a semana anterior (${previous.goals.length} metas) ou adicione metas dia a dia.`
                  : 'Adicione metas nos dias abaixo.'
              }
              action={
                previous.goals.length ? (
                  <Button variant="secondary" iconLeft={<Copy />} onClick={duplicate}>
                    Duplicar semana anterior
                  </Button>
                ) : undefined
              }
            />
          </Card>
        )}
        {WEEKDAYS_PLUS_ANY.map((d, i) => {
          const list = byDay[i]
          const minutes = list.reduce((s, g) => s + g.estimatedMinutes, 0)
          const over = d !== null && minutes > capacityDay
          return (
            <div key={d ?? 'livre'} className="day-block">
              <header className="day-block__head">
                <h2 className="day-block__title">
                  {d === null ? 'Qualquer dia' : DAY_LONG[d]}
                  {d !== null && <span className="day-block__date tabular">{addDays(week.weekStart, d).slice(8)}/{addDays(week.weekStart, d).slice(5, 7)}</span>}
                </h2>
                {list.length > 0 && (
                  <span className={`day-block__load tabular${over ? ' day-block__load--over' : ''}`}>
                    {formatMinutes(minutes)}
                    {over && ' · acima do tempo do aluno'}
                  </span>
                )}
              </header>
              {list.length > 0 && (
                <ul className="builder-goals">
                  {list.map((g) => (
                    <li key={g.id} className="builder-goal">
                      <span className={`builder-goal__kind builder-goal__kind--${g.kind}`}>{g.kind === 'fechada' ? 'Fechada' : 'Flexível'}</span>
                      <span className="builder-goal__text">
                        <strong>{g.subject}</strong>
                        <span>{goalDetail(g)}</span>
                      </span>
                      <span className="builder-goal__time tabular">{formatMinutes(g.estimatedMinutes)}</span>
                      <span className="builder-goal__actions">
                        <IconButton size="sm" label={`Editar ${g.subject}`} icon={<Pencil />} onClick={() => setEditing({ goal: g, day: g.day })} />
                        <IconButton size="sm" label={`Remover ${g.subject}`} icon={<Trash2 />} onClick={() => removeGoal(g)} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" className="day-block__add" onClick={() => setEditing({ goal: null, day: d })}>
                <Plus aria-hidden="true" /> Adicionar meta{d === null ? ' sem dia' : ` em ${DAY_SHORT[d].toLowerCase()}`}
              </button>
            </div>
          )
        })}
      </section>

      {/* Lateral: resumo, orientação e publicar */}
      <aside className="builder__side">
        <Card as="section" aria-labelledby="carga">
          <h2 id="carga" className="home2__h2 side-title">
            Carga da semana
          </h2>
          <ProgressBar
            label={`${formatMinutes(total)} de ${formatMinutes(capacityWeek)} disponíveis`}
            valueText={`${Math.round((total / capacityWeek) * 100)}%`}
            value={total}
            max={capacityWeek}
            tone={total > capacityWeek ? 'warning' : 'accent'}
          />
          <p className="builder-side__hint">
            {goals.length} metas · {firstName} tem {student.hoursPerDay}h por dia
          </p>
          <ol className="load-days" aria-label="Carga por dia">
            {DAY_SHORT.map((label, d) => {
              const m = byDay[d].reduce((s, g) => s + g.estimatedMinutes, 0)
              const pct = Math.min(100, Math.round((m / capacityDay) * 100))
              return (
                <li key={label} className={`load-days__day${m > capacityDay ? ' load-days__day--over' : ''}`}>
                  <span className="load-days__bar" aria-hidden="true">
                    <span style={{ height: `${pct}%` }} />
                  </span>
                  <span className="load-days__label">{label}</span>
                  <span className="sr-only">{formatMinutes(m)}</span>
                </li>
              )
            })}
          </ol>
          {previous.goals.length > 0 && goals.length > 0 && (
            <Button variant="ghost" size="sm" iconLeft={<Copy />} onClick={() => setConfirmDuplicate(true)}>
              Duplicar semana anterior
            </Button>
          )}
        </Card>

        <Card as="section">
          <Field label="Orientação da semana" optional hint="Aparece em destaque na tela inicial do aluno.">
            <Textarea rows={4} value={orientation} onChange={(e) => setOrientation(e.target.value)} maxLength={400} placeholder="Ex.: foco em exatas nesta semana…" />
          </Field>
        </Card>

        <div className={dirty ? 'builder-publish builder-publish--dirty' : 'builder-publish'}>
          {feedback && (
            <p className={`builder-publish__msg builder-publish__msg--${feedback.tone}`} role={feedback.tone === 'error' ? 'alert' : 'status'}>
              {feedback.text}
            </p>
          )}
          {!feedback && (
            <p className="builder-publish__state">
              {dirty ? 'Alterações ainda não publicadas.' : published ? 'Publicada. O aluno já vê esta semana.' : 'Ainda não publicada.'}
            </p>
          )}
          <Button size="lg" fullWidth iconLeft={<Send />} loading={saving} disabled={!dirty || goals.length === 0} onClick={publish}>
            Publicar semana
          </Button>
          {dirty && (
            <Button
              variant="ghost"
              fullWidth
              onClick={() => {
                setGoals(saved.goals)
                setOrientation(saved.orientation)
                setFeedback(null)
              }}
            >
              Descartar alterações
            </Button>
          )}
        </div>
      </aside>

      <GoalFormDialog
        open={editing !== null}
        initial={editing?.goal ?? null}
        defaultDay={editing?.day ?? null}
        onClose={() => setEditing(null)}
        onSave={saveGoal}
      />

      <Dialog
        open={confirmDuplicate}
        onClose={() => setConfirmDuplicate(false)}
        title="Substituir as metas desta semana?"
        description={`As ${goals.length} metas atuais serão trocadas pelas ${previous.goals.length} da semana anterior. Nada é publicado até você clicar em “Publicar semana”.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDuplicate(false)}>
              Cancelar
            </Button>
            <Button onClick={duplicate}>Substituir</Button>
          </>
        }
      />
    </div>
  )
}
