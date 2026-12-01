/**
 * Trilha do aluno (onboarding) em 3 passos curtos:
 * 1. Quais vestibulares  2. Qual é o foco  3. Curso e horas por dia.
 * Também serve para editar a trilha depois (vem preenchida).
 */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Brand, TopBar } from '../../components/nav'
import {
  Badge,
  Button,
  ChoiceCard,
  ErrorState,
  Field,
  IconButton,
  NumberStepper,
  ProgressBar,
  Skeleton,
  TextInput,
} from '../../components/ui'
import { getStudentTrack, listExams, saveStudentTrack } from '../../data/api'
import { formatShortDate, nextStage } from '../../data/exams'
import type { Exam, StudentTrack } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from './ExampleNotice'
import './student.css'

const STEPS = [
  { short: 'Vestibulares', title: 'Quais vestibulares você vai prestar?', hint: 'Marque todos. Dá para mudar depois.' },
  { short: 'Foco principal', title: 'Qual é o seu foco principal?', hint: 'O vestibular mais importante para você. Ele guia o seu plano.' },
  { short: 'Curso e tempo', title: 'Seu objetivo e seu tempo', hint: 'Isso ajuda seu mentor a montar metas do seu tamanho.' },
]

const COURSE_SUGGESTIONS = ['Medicina', 'Direito', 'Engenharia', 'Psicologia', 'Arquitetura', 'Ciência da Computação', 'Odontologia', 'Administração']

export function TrackPage() {
  const state = useAsync(() => Promise.all([listExams(), getStudentTrack()]))

  return (
    <div className="onboarding">
      {state.status === 'loading' && (
        <div className="onboarding__body" aria-busy="true">
          <span className="sr-only">Carregando…</span>
          <Skeleton width="60%" height="1.75rem" />
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} shape="block" height="3.5rem" />
          ))}
        </div>
      )}
      {state.status === 'error' && (
        <div className="onboarding__body">
          <ErrorState onRetry={state.reload} />
        </div>
      )}
      {state.status === 'success' && <TrackForm exams={state.data[0]} initial={state.data[1]} />}
    </div>
  )
}

function TrackForm({ exams, initial }: { exams: Exam[]; initial: StudentTrack | null }) {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [examIds, setExamIds] = useState<string[]>(initial?.examIds ?? [])
  const [focusId, setFocusId] = useState(initial?.focusExamId ?? '')
  const [course, setCourse] = useState(initial?.course ?? '')
  const [hours, setHours] = useState(initial?.hoursPerDay ?? 4)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Ao trocar de passo, leva o foco ao título (leitores de tela e teclado).
  useEffect(() => {
    headingRef.current?.focus()
  }, [step])

  const selectedExams = exams.filter((e) => examIds.includes(e.id))

  const toggleExam = (id: string) => {
    setError(null)
    setExamIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))
  }

  const goNext = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (step === 0) {
      if (examIds.length === 0) return setError('Escolha pelo menos um vestibular para continuar.')
      // Mantém o foco válido; com um só vestibular, ele já é o foco.
      if (!examIds.includes(focusId)) setFocusId(examIds.length === 1 ? examIds[0] : '')
      return setStep(1)
    }
    if (step === 1) {
      if (!focusId) return setError('Escolha qual vestibular é o seu foco.')
      return setStep(2)
    }

    const trimmed = course.trim()
    if (trimmed.length < 2) return setError('Conte qual curso você quer fazer. Pode ser só o nome, como “Medicina”.')
    setSaving(true)
    try {
      await saveStudentTrack({ examIds, focusExamId: focusId, course: trimmed, hoursPerDay: hours })
      navigate('/aluno', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar. Tente de novo.')
      setSaving(false)
    }
  }

  const goBack = () => {
    setError(null)
    if (step === 0) navigate('/aluno')
    else setStep(step - 1)
  }

  const isLast = step === STEPS.length - 1

  return (
    <form className="onboarding__form" onSubmit={goNext} noValidate>
      <TopBar
        className="onboarding__topbar"
        title={initial ? 'Editar trilha' : 'Sua trilha'}
        leading={<IconButton label={step === 0 ? 'Voltar ao início' : 'Voltar ao passo anterior'} icon={<ArrowLeft />} onClick={goBack} />}
      />
      <div className="onboarding__layout">
      <aside className="onboarding__aside">
        <Brand />
        <div className="onboarding__aside-text">
          <p className="onboarding__aside-title">{initial ? 'Editar trilha' : 'Monte sua trilha'}</p>
          <p className="onboarding__hint">Três passos rápidos. Seu mentor usa essas respostas para planejar suas semanas.</p>
        </div>
        <ol className="onboarding__steps">
          {STEPS.map((st, i) => (
            <li
              key={st.short}
              className={`onboarding__step onboarding__step--${i < step ? 'done' : i === step ? 'current' : 'next'}`}
              aria-current={i === step ? 'step' : undefined}
            >
              <span className="onboarding__step-marker tabular" aria-hidden="true">
                {i < step ? <Check /> : i + 1}
              </span>
              {st.short}
            </li>
          ))}
        </ol>
      </aside>

      <div className="onboarding__main">
      <div className="onboarding__body">
        <ExampleNotice />
        <ProgressBar label={`Passo ${step + 1} de ${STEPS.length}`} value={step + 1} max={STEPS.length} valueText="" size="sm" />

        <header className="onboarding__header">
          <h1 ref={headingRef} tabIndex={-1} className="onboarding__title">
            {STEPS[step].title}
          </h1>
          <p className="onboarding__hint">{STEPS[step].hint}</p>
        </header>

        {error && step < 2 && (
          <p className="onboarding__error" role="alert">
            <AlertCircle aria-hidden="true" />
            {error}
          </p>
        )}

        {step === 0 && (
          <fieldset className="choice-list">
            <legend className="sr-only">Vestibulares</legend>
            {exams.map((exam) => {
              const n = nextStage([exam])
              return (
                <ChoiceCard
                  key={exam.id}
                  name="vestibulares"
                  title={exam.name}
                  description={n ? `${n.stage} · ${formatShortDate(n.date)}${n.isExample ? ' (exemplo)' : ''}` : exam.fullName}
                  checked={examIds.includes(exam.id)}
                  onChange={() => toggleExam(exam.id)}
                />
              )
            })}
          </fieldset>
        )}

        {step === 1 && (
          <fieldset className="choice-list">
            <legend className="sr-only">Foco principal</legend>
            {selectedExams.map((exam) => (
              <ChoiceCard
                key={exam.id}
                type="radio"
                name="foco"
                title={exam.name}
                description={exam.fullName}
                checked={focusId === exam.id}
                onChange={() => {
                  setError(null)
                  setFocusId(exam.id)
                }}
                aside={focusId === exam.id ? <Badge tone="info">Foco</Badge> : undefined}
              />
            ))}
          </fieldset>
        )}

        {step === 2 && (
          <div className="onboarding__fields">
            <Field label="Curso que você quer fazer" hint="Se ainda estiver em dúvida, coloque o mais provável." error={error ?? undefined}>
              <TextInput
                value={course}
                onChange={(e) => {
                  setError(null)
                  setCourse(e.target.value)
                }}
                list="sugestoes-curso"
                placeholder="Ex.: Medicina"
                autoComplete="off"
                maxLength={80}
              />
            </Field>
            <datalist id="sugestoes-curso">
              {COURSE_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <NumberStepper
              label="Horas de estudo por dia"
              value={hours}
              onChange={setHours}
              min={1}
              max={14}
              unit={(v) => (v === 1 ? 'hora por dia' : 'horas por dia')}
              hint="Conte só o tempo de estudo fora da escola ou do cursinho."
            />
          </div>
        )}

      </div>

      <footer className="onboarding__footer">
        <div className="onboarding__footer-inner">
          <Button variant="ghost" size="lg" iconLeft={<ArrowLeft />} onClick={goBack} className="onboarding__back">
            {step === 0 ? 'Cancelar' : 'Voltar'}
          </Button>
          <Button type="submit" size="lg" loading={saving} iconRight={isLast ? <Check /> : <ArrowRight />} className="onboarding__submit">
            {isLast ? 'Salvar trilha' : 'Continuar'}
          </Button>
        </div>
      </footer>
      </div>
      </div>
    </form>
  )
}
