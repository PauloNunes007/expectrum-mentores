/**
 * Tela de entrada do aluno: o ponto de partida da jornada.
 * Pergunta principal: "como está minha preparação e o que eu faço hoje?"
 *
 * Hierarquia:
 *  1. Painel de boas-vindas (azul, único bloco forte da tela): saudação,
 *     frase da jornada, linha das fases e anel de progresso da semana.
 *  2. Hoje: metas do dia, com o mesmo toque da tela de Metas.
 *  3. Orientação do mentor e "Comece por aqui" (some quando concluído).
 *  4. Sua semana: horas, consistência e check-in.
 */
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, ClipboardCheck, Coffee, Flag, Map, Megaphone, MessageSquareQuote, PlayCircle, Sparkles } from 'lucide-react'
import { Badge, Button, Card, EmptyState, ErrorState, ProgressBar, ProgressRing, Skeleton } from '../../components/ui'
import { getCheckin, getStudentHome, getWeekOrientation, getWeekPlan, listAnnouncements, listExams } from '../../data/api'
import { daysUntil, formatShortDate, nextStage } from '../../data/exams'
import {
  activeWeekdays,
  currentStreak,
  DAY_SHORT,
  formatMinutes,
  greeting,
  startOfWeek,
  weekdayIndex,
} from '../../data/goals'
import { PHASES } from '../../data/phases'
import type { Announcement, Checkin, Exam, StudentHome, WeekOrientation, WeekPlan } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../auth/AuthProvider'
import { ExampleNotice } from './ExampleNotice'
import { GoalItem } from './GoalItem'
import { LogDialog } from './LogDialog'
import { useGoalActions } from './useGoalActions'
import './home.css'

const todayLong = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

export function HomePage() {
  const { profile } = useAuth()
  const week = startOfWeek()
  const state = useAsync(() =>
    Promise.all([getStudentHome(), listExams(), getWeekPlan(week), getWeekOrientation(), getCheckin(week), listAnnouncements()]),
  )

  if (state.status === 'loading') return <HomeSkeleton />
  if (state.status === 'error') return <ErrorState onRetry={state.reload} />

  const [home, exams, plan, orientation, checkin, announcements] = state.data
  if (!home.track) return <Welcome name={profile?.full_name ?? ''} />
  return <Dashboard home={home} exams={exams} plan={plan} orientation={orientation} checkin={checkin} announcements={announcements} />
}

/* =========================================================
   Painel principal
   ========================================================= */
function Dashboard({
  home,
  exams,
  plan,
  orientation,
  checkin,
  announcements,
}: {
  announcements: Announcement[]
  home: StudentHome
  exams: Exam[]
  plan: WeekPlan
  orientation: WeekOrientation | null
  checkin: Checkin | null
}) {
  const navigate = useNavigate()
  const track = home.track!
  const actions = useGoalActions(plan.logs)
  const { logs, statusOf, today } = actions
  const { profile } = useAuth()
  const firstName = (profile?.full_name ?? '').split(' ')[0]

  // Jornada
  const trackExams = exams.filter((e) => track.examIds.includes(e.id))
  const focus = trackExams.find((e) => e.id === track.focusExamId)
  const focusNext = focus ? nextStage([focus]) : null
  const next = nextStage(trackExams)
  const phaseIndex = PHASES.findIndex((p) => p.id === home.phase)
  const phase = PHASES[phaseIndex]

  // Semana
  const logList = Object.values(logs)
  const doneCount = plan.goals.filter((g) => statusOf(g) === 'feita').length
  const percent = plan.goals.length ? Math.round((doneCount / plan.goals.length) * 100) : 0
  const studied = logList.reduce((s, l) => s + (l.minutes ?? 0), 0)
  const planned = plan.goals.reduce((s, g) => s + g.estimatedMinutes, 0)
  const activeDays = activeWeekdays(logList, plan.weekStart)
  const streak = currentStreak(logList, today)
  const todayIndex = weekdayIndex(today)

  // Hoje
  const todayGoals = plan.goals.filter((g) => g.day === todayIndex)
  const lateCount = plan.goals.filter((g) => statusOf(g) === 'atrasada').length

  // Primeiros passos (some quando tudo estiver feito)
  const steps = [
    { label: 'Montar sua trilha', done: true, to: '/aluno/trilha/editar' },
    { label: 'Marcar sua primeira meta', done: logList.length > 0, to: '/aluno/metas' },
    { label: 'Enviar seu primeiro check-in', done: checkin !== null, to: '/aluno/checkin' },
  ]
  const stepsDone = steps.filter((s) => s.done).length
  const unreadCount = announcements.filter((a) => !a.read).length

  return (
    <div className="home2">
      {/* 1. Boas-vindas */}
      <section className="welcome" aria-labelledby="saudacao">
        <div className="welcome__main">
          <p className="welcome__eyebrow">{todayLong}</p>
          <h1 id="saudacao" className="welcome__title">
            {greeting()}{firstName ? `, ${firstName}` : ''}.
          </h1>
          <p className="welcome__intro">
            {focusNext ? (
              <>
                Sua prova foco, {focusNext.exam.name} ({focusNext.stage}), é em <strong className="tabular">{daysUntil(focusNext.date)} dias</strong>.{' '}
              </>
            ) : null}
            Você está na fase de <strong>{phase.label.toLowerCase()}</strong>: {phase.description.charAt(0).toLowerCase() + phase.description.slice(1)}
          </p>

          <ol className="journey" aria-label="Sua jornada">
            {PHASES.map((p, i) => {
              const state = i < phaseIndex ? 'done' : i === phaseIndex ? 'current' : 'next'
              return (
                <li key={p.id} className={`journey__step journey__step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                  <span className="journey__bar" aria-hidden="true" />
                  <span className="journey__label">{p.label}</span>
                  {state === 'current' && <span className="journey__here">você está aqui</span>}
                </li>
              )
            })}
            <li className="journey__step journey__step--goal">
              <span className="journey__bar" aria-hidden="true" />
              <span className="journey__label">
                <Flag aria-hidden="true" />
                {next ? `Prova · ${formatShortDate(next.date)}` : 'Prova'}
              </span>
            </li>
          </ol>

          <div className="welcome__links">
            <Link to="/aluno/trilha" className="welcome__link">
              Ver trilha e calendário <ArrowRight aria-hidden="true" />
            </Link>
            <ExampleNotice />
          </div>
        </div>

        <div className="welcome__progress">
          <ProgressRing percent={percent} label={`${percent}% das metas da semana feitas`} tone="onHero">
            <div>
              <span className="welcome__percent tabular">{percent}%</span>
              <span className="welcome__percent-label">da semana</span>
            </div>
          </ProgressRing>
          <p className="welcome__progress-text tabular">
            {doneCount} de {plan.goals.length} metas · {formatMinutes(studied)} de {formatMinutes(planned)}
          </p>
        </div>
      </section>

      <div className="home2__grid">
        <div className="home2__main">
        {/* 2. Hoje */}
        <Card as="section" className="today" aria-labelledby="hoje">
          <header className="home2__section-head">
            <div>
              <h2 id="hoje" className="home2__h2">
                Hoje
              </h2>
              <p className="home2__sub">
                {todayGoals.length
                  ? `${todayGoals.filter((g) => statusOf(g) === 'feita').length} de ${todayGoals.length} feitas`
                  : 'Nenhuma meta marcada para hoje'}
                {lateCount > 0 && ` · ${lateCount} atrasada${lateCount > 1 ? 's' : ''} na semana`}
              </p>
            </div>
            <Link to="/aluno/metas" className="home2__more">
              Ver semana <ArrowRight aria-hidden="true" />
            </Link>
          </header>
          {todayGoals.length ? (
            <ul className="goal-list today__list">
              {todayGoals.map((g) => (
                <GoalItem
                  key={g.id}
                  goal={g}
                  log={logs[g.id]}
                  status={statusOf(g)}
                  onToggle={() => actions.toggle(g)}
                  onEdit={() => actions.setEditing(g)}
                />
              ))}
            </ul>
          ) : (
            <p className="today__free">
              <Coffee aria-hidden="true" />
              Dia livre. Se quiser, adiante uma meta de “qualquer dia” na tela de Metas.
            </p>
          )}
        </Card>

        {/* 4. Sua semana */}
        <Card as="section" variant="tint" className="week-band" aria-labelledby="sua-semana">
          <h2 id="sua-semana" className="sr-only">
            Sua semana
          </h2>
          <div className="week-band__item">
            <p className="week-band__label">Horas de estudo na semana</p>
            <p className="week-band__value tabular">
              {formatMinutes(studied)} <span>de {formatMinutes(planned)} previstas</span>
            </p>
            <ProgressBar label="Horas de estudo" hideLabel value={studied} max={planned || 1} size="sm" />
          </div>

          <div className="week-band__item">
            <p className="week-band__label">Consistência</p>
            <p className="week-band__value tabular">
              {streak} <span>{streak === 1 ? 'dia seguido' : 'dias seguidos'}</span>
            </p>
            <ol className="consistency" aria-label="Dias com estudo registrado nesta semana">
              {DAY_SHORT.map((d, i) => {
                const on = activeDays.has(i)
                const isToday = i === todayIndex
                return (
                  <li
                    key={d}
                    className={`consistency__day${on ? ' consistency__day--on' : ''}${isToday ? ' consistency__day--today' : ''}`}
                    aria-label={`${d}: ${on ? 'estudou' : i > todayIndex ? 'ainda não chegou' : 'sem registro'}`}
                  >
                    {on ? <Check aria-hidden="true" /> : d[0]}
                  </li>
                )
              })}
            </ol>
            <p className="week-band__hint">{encouragement(streak, activeDays.size)}</p>
          </div>

          <div className="week-band__item week-band__item--checkin">
            <p className="week-band__label">Check-in da semana</p>
            <div className="week-band__checkin-row">
              {checkin ? (
                <>
                  <p className="week-band__value">
                    Enviado <Badge tone="success" icon={<Check aria-hidden="true" />}>Seu mentor vai ler</Badge>
                  </p>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/aluno/checkin')}>
                    Ver ou editar
                  </Button>
                </>
              ) : (
                <>
                  <p className="week-band__hint">4 perguntas rápidas. Seu mentor lê antes de montar a próxima semana.</p>
                  <Button variant="secondary" iconLeft={<ClipboardCheck />} onClick={() => navigate('/aluno/checkin')}>
                    Fazer check-in
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
        </div>

        <div className="home2__side">
          {/* 3a. Orientação do mentor */}
          {orientation && (
            <section className="note" aria-labelledby="orientacao">
              <span className="note__icon" aria-hidden="true">
                <MessageSquareQuote />
              </span>
              <div className="note__body">
                <h2 id="orientacao" className="note__title">
                  Orientação da semana
                </h2>
                <p className="note__text">{orientation.text}</p>
                <p className="note__author">{orientation.mentorName}</p>
                {orientation.videoUrl && (
                  <a className="home2__more" href={orientation.videoUrl} target="_blank" rel="noreferrer">
                    <PlayCircle aria-hidden="true" /> Assistir vídeo do mentor
                  </a>
                )}
              </div>
            </section>
          )}

          {/* 3b. Mural: os dois avisos mais recentes */}
          {announcements.length > 0 && (
            <Card as="section" padding="md" className="mural-peek" aria-labelledby="mural-peek">
              <header className="home2__section-head mural-peek__head">
                <h2 id="mural-peek" className="home2__h2 mural-peek__title">
                  <Megaphone className="start__spark" aria-hidden="true" />
                  Mural
                  {unreadCount > 0 && <span className="mural-peek__count">{unreadCount} novo{unreadCount > 1 ? 's' : ''}</span>}
                </h2>
                <Link to="/aluno/mural" className="home2__more">
                  Ver tudo <ArrowRight aria-hidden="true" />
                </Link>
              </header>
              <ul className="mural-peek__list">
                {announcements.slice(0, 2).map((a) => (
                  <li key={a.id} className={a.read ? 'mural-peek__item' : 'mural-peek__item mural-peek__item--new'}>
                    <span className="mural-peek__date">{formatShortDate(a.publishedOn)}</span>
                    <span className="mural-peek__text">{a.title}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* 3c. Comece por aqui */}
          {stepsDone < steps.length && (
            <Card as="section" className="start" aria-labelledby="comece">
              <header className="home2__section-head">
                <div>
                  <h2 id="comece" className="home2__h2">
                    <Sparkles className="start__spark" aria-hidden="true" />
                    Comece por aqui
                  </h2>
                  <p className="home2__sub">
                    {stepsDone} de {steps.length} passos para aproveitar a plataforma
                  </p>
                </div>
              </header>
              <ol className="start__steps">
                {steps.map((s) => (
                  <li key={s.label} className={s.done ? 'start__step start__step--done' : 'start__step'}>
                    <span className="start__marker" aria-hidden="true">
                      {s.done && <Check />}
                    </span>
                    {s.done ? (
                      <span>
                        {s.label}
                        <span className="sr-only"> (feito)</span>
                      </span>
                    ) : (
                      <Link to={s.to}>{s.label}</Link>
                    )}
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {actions.message}
      </p>
      <LogDialog
        goal={actions.editing}
        log={actions.editing ? logs[actions.editing.id] : undefined}
        onClose={() => actions.setEditing(null)}
        onSave={actions.saveDetails}
      />
    </div>
  )
}

/** Mensagem curta de incentivo, sem exagero. */
function encouragement(streak: number, daysThisWeek: number) {
  if (streak >= 5) return 'Ritmo excelente. Lembre de descansar também.'
  if (streak >= 2) return 'Bom ritmo. Mantenha a sequência amanhã.'
  if (daysThisWeek > 0) return 'Um pouco por dia vale mais que muito de uma vez.'
  return 'Marque uma meta hoje para começar a sequência.'
}

/* =========================================================
   Primeiro acesso (sem trilha)
   ========================================================= */
function Welcome({ name }: { name: string }) {
  const navigate = useNavigate()
  return (
    <div className="home2">
      <section className="welcome welcome--first" aria-labelledby="saudacao">
        <div className="welcome__main">
          <p className="welcome__eyebrow">{todayLong}</p>
          <h1 id="saudacao" className="welcome__title">
            {greeting()}{name ? `, ${name.split(' ')[0]}` : ''}.
          </h1>
          <p className="welcome__intro">
            Aqui você organiza sua preparação com o seu mentor: metas da semana, materiais e a contagem até as suas provas. O
            primeiro passo é montar sua trilha.
          </p>
          <div className="welcome__links">
            <Button size="lg" className="welcome__cta" iconRight={<ArrowRight />} onClick={() => navigate('/aluno/trilha/editar')}>
              Montar minha trilha
            </Button>
            <ExampleNotice />
          </div>
        </div>
        <div className="welcome__progress welcome__progress--icon" aria-hidden="true">
          <Map />
        </div>
      </section>
      <Card>
        <EmptyState
          icon={<Sparkles />}
          size="compact"
          title="Leva menos de um minuto"
          description="Escolha os vestibulares, o seu foco, o curso e quantas horas por dia você tem. Seu mentor usa isso para planejar suas semanas."
        />
      </Card>
    </div>
  )
}

function HomeSkeleton() {
  return (
    <div className="home2" aria-busy="true">
      <span className="sr-only">Carregando…</span>
      <Skeleton shape="block" height="17rem" />
      <div className="home2__grid">
        <Skeleton shape="block" height="16rem" />
        <Skeleton shape="block" height="16rem" />
      </div>
    </div>
  )
}

