/**
 * Ficha do aluno (visão do mentor).
 * Pergunta principal: "como esse aluno está e o que eu faço?"
 * Mostra o motivo do status, metas da semana, histórico, último check-in e materiais.
 */
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, CalendarPlus, CheckCircle2, Clock, Megaphone, UserX } from 'lucide-react'
import { Badge, Button, Card, EmptyState, ErrorState, Field, ProgressBar, Select, Skeleton, StatusBadge } from '../../components/ui'
import { getMentorStudent, getRadarRules, setStudentPhase } from '../../data/api'
import { DAY_SHORT, formatMinutes, goalDetail, goalStatus, todayISO } from '../../data/goals'
import { formatShortDate } from '../../data/exams'
import { PHASES } from '../../data/phases'
import { daysSinceLog, duePercent, lastLogLabel, radarStatus } from '../../data/radar'
import type { MentorStudent, Phase, RadarRules, WeekPlan } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from '../aluno/ExampleNotice'

const WEEK_LABELS = ['Muito difícil', 'Difícil', 'Normal', 'Boa', 'Ótima']
const ENERGY_LABELS = ['Muito baixa', 'Baixa', 'Média', 'Alta', 'Muito alta']

export function StudentPage() {
  const { id = '' } = useParams()
  const state = useAsync(() => Promise.all([getMentorStudent(id), getRadarRules()]), [id])

  if (state.status === 'loading')
    return (
      <div className="home" aria-busy="true">
        <span className="sr-only">Carregando aluno…</span>
        <Skeleton shape="block" height="9rem" />
        <Skeleton shape="block" height="20rem" />
      </div>
    )
  if (state.status === 'error') return <ErrorState onRetry={state.reload} />
  const [data, rules] = state.data
  if (!data)
    return (
      <EmptyState
        icon={<UserX />}
        title="Aluno não encontrado"
        description="Ele pode ter saído da sua lista. Volte ao painel para ver seus alunos."
        action={
          <Link className="btn btn--secondary btn--md" to="/mentor">
            Voltar ao painel
          </Link>
        }
      />
    )
  return <StudentDetail student={data.student} week={data.week} rules={rules} hasTrack={data.hasTrack} />
}

function StudentDetail({ student, week, rules, hasTrack }: { student: MentorStudent; week: WeekPlan; rules: RadarRules; hasTrack: boolean }) {
  const [phaseValue, setPhaseValue] = useState<Phase>(student.phase)
  const [phaseMsg, setPhaseMsg] = useState<string | null>(null)
  const changePhase = async (v: string) => {
    const prev = phaseValue
    setPhaseValue(v as Phase)
    setPhaseMsg(null)
    try {
      await setStudentPhase(student.id, v as Phase)
      setPhaseMsg('Fase atualizada. O aluno já vê na tela inicial.')
    } catch {
      setPhaseValue(prev)
      setPhaseMsg('Não foi possível mudar a fase agora. Tente de novo.')
    }
  }
  const navigate = useNavigate()
  const radar = radarStatus(student, rules)
  const days = daysSinceLog(student)
  const percent = duePercent(student)
  const phase = PHASES.find((p) => p.id === phaseValue)!
  const logs = Object.fromEntries(week.logs.map((l) => [l.goalId, l]))
  const today = todayISO()
  const initials = student.name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')

  return (
    <div className="home2 student-detail">
      <Link to="/mentor" className="back-link">
        <ArrowLeft aria-hidden="true" /> Painel
      </Link>

      {/* Cabeçalho do aluno */}
      <header className="profile-head">
        <span className="profile-head__avatar" aria-hidden="true">
          {initials}
        </span>
        <div className="profile-head__text">
          <div className="profile-head__title-row">
            <h1 className="profile-head__name">{student.name}</h1>
            <StatusBadge status={radar.status} />
          </div>
          <p className="profile-head__meta">
            {student.course} · foco {student.focusExamName} · fase {phase.label.toLowerCase()}
          </p>
          <ExampleNotice />
        </div>
        <div className="profile-head__actions">
          <Button iconLeft={<CalendarPlus />} onClick={() => navigate(`/mentor/metas?aluno=${student.id}`)}>
            Montar semana
          </Button>
          <Button variant="secondary" iconLeft={<Megaphone />} onClick={() => navigate(`/mentor/mural?aluno=${student.id}`)}>
            Enviar aviso
          </Button>
        </div>
      </header>

      {/* Por que esse status (só quando precisa de atenção) */}
      {radar.status !== 'em-dia' && (
        <div className={`why why--${radar.status}`} role="note">
          <AlertTriangle aria-hidden="true" />
          <div>
            <p className="why__title">{radar.status === 'sumido' ? 'Por que está como sumido' : 'Por que precisa de atenção'}</p>
            <ul className="why__list">
              {radar.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Números da semana */}
      <dl className="detail-stats">
        <div>
          <dt>Metas vencidas feitas</dt>
          <dd className="tabular">{percent === null ? '—' : `${percent}%`}</dd>
          <p>
            {student.goalsDueDone} de {student.goalsDue} · {student.goalsDone} feitas no total
          </p>
        </div>
        <div>
          <dt>Tempo registrado</dt>
          <dd className="tabular">{formatMinutes(student.minutesStudied)}</dd>
          <p>de {formatMinutes(student.minutesPlanned)} previstos</p>
        </div>
        <div>
          <dt>Último registro</dt>
          <dd>{lastLogLabel(days)}</dd>
          <p>{student.lastLogOn ? formatShortDate(student.lastLogOn) : 'Nenhum registro ainda'}</p>
        </div>
      </dl>

      <div className="home2__grid">
        <div className="home2__main">
          {/* Metas da semana */}
          <Card as="section" aria-labelledby="metas-aluno">
            <header className="home2__section-head">
              <div>
                <h2 id="metas-aluno" className="home2__h2">
                  Metas desta semana
                </h2>
                <p className="home2__sub">Status calculado pelos registros do aluno</p>
              </div>
            </header>
            <ul className="mentor-goals">
              {week.goals.map((g) => {
                const st = goalStatus(g, logs[g.id], today)
                const log = logs[g.id]
                return (
                  <li key={g.id} className={`mentor-goal mentor-goal--${st}`}>
                    <span className="mentor-goal__day">{g.day === null ? 'Livre' : DAY_SHORT[g.day]}</span>
                    <span className="mentor-goal__text">
                      <strong>{g.subject}</strong>
                      <span>{goalDetail(g)}</span>
                    </span>
                    <span className="mentor-goal__status">
                      {st === 'feita' && (
                        <Badge tone="success" icon={<CheckCircle2 aria-hidden="true" />}>
                          Feita{log?.minutes ? ` · ${formatMinutes(log.minutes)}` : ''}
                        </Badge>
                      )}
                      {st === 'atrasada' && (
                        <Badge tone="warning" icon={<AlertTriangle aria-hidden="true" />}>
                          Atrasada
                        </Badge>
                      )}
                      {st === 'pendente' && (
                        <span className="mentor-goal__pending">
                          <Clock aria-hidden="true" /> {formatMinutes(g.estimatedMinutes)}
                        </span>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          </Card>

        </div>

        <div className="home2__side">
          {/* Fase da preparação (definida pelo mentor) */}
          <Card as="section" aria-labelledby="fase-aluno">
            <h2 id="fase-aluno" className="home2__h2 side-title">
              Fase da preparação
            </h2>
            {hasTrack ? (
              <>
                <Field label="Fase atual" hint="O aluno vê a fase na tela inicial.">
                  <Select value={phaseValue} onChange={changePhase} options={PHASES.map((p) => ({ value: p.id, label: p.label, description: p.description }))} />
                </Field>
                {phaseMsg && (
                  <p className="home2__sub" role="status">
                    {phaseMsg}
                  </p>
                )}
              </>
            ) : (
              <p className="home2__sub">O aluno ainda não montou a trilha. A fase pode ser definida depois disso.</p>
            )}
          </Card>

          {/* Último check-in */}
          <Card as="section" aria-labelledby="checkin-aluno">
            <h2 id="checkin-aluno" className="home2__h2 side-title">
              Último check-in
            </h2>
            {student.checkin ? (
              <dl className="checkin-mini">
                <div>
                  <dt>Semana</dt>
                  <dd>{WEEK_LABELS[student.checkin.weekRating - 1]}</dd>
                </div>
                <div>
                  <dt>Energia</dt>
                  <dd>{ENERGY_LABELS[student.checkin.energy - 1]}</dd>
                </div>
                {student.checkin.difficulty && (
                  <div className="checkin-mini__wide">
                    <dt>Maior dificuldade</dt>
                    <dd>{student.checkin.difficulty}</dd>
                  </div>
                )}
                {student.checkin.messageToMentor && (
                  <div className="checkin-mini__wide">
                    <dt>Recado</dt>
                    <dd className="checkin-mini__quote">“{student.checkin.messageToMentor}”</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="home2__sub">Ainda não enviou o check-in desta semana.</p>
            )}
          </Card>

          {/* Histórico */}
          <Card as="section" aria-labelledby="historico">
            <header className="home2__section-head">
              <div>
                <h2 id="historico" className="home2__h2">
                  Histórico de cumprimento
                </h2>
                <p className="home2__sub">{student.history.length ? `Últimas ${student.history.length} semanas com metas` : 'Aparece a partir da segunda semana com metas.'}</p>
              </div>
            </header>
            <ol className="history">
              {student.history.map((h) => (
                <li key={h.weekStart} className="history__item">
                  <span className="history__label">Semana de {formatShortDate(h.weekStart)}</span>
                  <ProgressBar
                    label={`Semana de ${formatShortDate(h.weekStart)}`}
                    hideLabel
                    value={h.percent}
                    size="sm"
                    tone={h.percent < rules.attentionBelowPercent ? 'warning' : 'accent'}
                  />
                  <span className="history__value tabular">{h.percent}%</span>
                </li>
              ))}
            </ol>
          </Card>
          {/* Materiais */}
          <Card as="section" aria-labelledby="materiais-aluno">
            <h2 id="materiais-aluno" className="home2__h2 side-title">
              Materiais
            </h2>
            <ul className="material-counts">
              <li>
                <span>Não abertos</span>
                <strong className="tabular">{student.materials['nao-aberto']}</strong>
              </li>
              <li>
                <span>Abertos</span>
                <strong className="tabular">{student.materials.aberto}</strong>
              </li>
              <li>
                <span>Concluídos</span>
                <strong className="tabular">{student.materials.concluido}</strong>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
