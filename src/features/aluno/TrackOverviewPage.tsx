/**
 * Visão da trilha do aluno (antes era a tela inicial).
 * Pergunta principal: "quanto falta e em que fase eu estou?"
 *
 * Hierarquia:
 *  1. Destaque: contagem regressiva da próxima prova (+ etapas seguintes).
 *  2. Complemento: fase atual e resumo do plano (coluna lateral, sem caixas).
 *  3. Referência: calendário completo da trilha.
 * No celular, tudo vira uma coluna nessa mesma ordem de importância.
 */
import { useNavigate } from 'react-router-dom'
import { CalendarClock, Map, Pencil, Star } from 'lucide-react'
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, PageSection, Skeleton } from '../../components/ui'
import { getStudentHome, listExams } from '../../data/api'
import { daysLabel, daysUntil, formatLongDate, formatShortDate, parseDate } from '../../data/exams'
import { PHASES } from '../../data/phases'
import type { Exam, ExamStage, StudentHome } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from './ExampleNotice'
import { PhaseTrack } from './PhaseTrack'

type StageWithExam = ExamStage & { exam: Exam }

const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })

export function TrackOverviewPage() {
  const state = useAsync(() => Promise.all([getStudentHome(), listExams()]))

  if (state.status === 'loading') return <HomeSkeleton />
  if (state.status === 'error') return <ErrorState onRetry={state.reload} />

  const [home, exams] = state.data
  if (!home.track) return <NoTrack />
  return <HomeContent home={home} exams={exams} />
}

function HomeContent({ home, exams }: { home: StudentHome; exams: Exam[] }) {
  const navigate = useNavigate()
  const track = home.track!
  const trackExams = exams.filter((e) => track.examIds.includes(e.id))
  const focus = trackExams.find((e) => e.id === track.focusExamId)

  // Todas as etapas futuras da trilha, em ordem de data.
  const upcoming: StageWithExam[] = trackExams
    .flatMap((exam) => exam.stages.map((s) => ({ ...s, exam })))
    .filter((s) => daysUntil(s.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
  const [next, ...after] = upcoming

  const phase = PHASES.find((p) => p.id === home.phase)!

  return (
    <div className="home">
      <PageHeader
        className="home__header"
        eyebrow={today}
        title="Sua trilha"
        description={focus ? `${track.course} · foco na ${focus.name}` : track.course}
        meta={<ExampleNotice />}
        actions={
          <Button variant="secondary" iconLeft={<Pencil />} onClick={() => navigate('/aluno/trilha/editar')}>
            Editar trilha
          </Button>
        }
      />

      <div className="home__grid">
        {/* 1. Destaque principal */}
        <section className="home__hero countdown" aria-labelledby="proxima-prova">
          {next ? (
            <>
              <div className="countdown__main">
                <p className="eyebrow countdown__eyebrow" id="proxima-prova">
                  Próxima prova
                </p>
                <p className="countdown__exam">
                  {next.exam.name}
                  {next.exam.id === track.focusExamId && <Star className="countdown__star" aria-label="Seu foco" />}
                </p>
                <p className="countdown__stage">{next.stage}</p>
                <p className="countdown__days tabular" aria-label={`Faltam ${daysLabel(daysUntil(next.date)).toLowerCase()}`}>
                  {daysUntil(next.date) > 1 ? (
                    <>
                      <span className="countdown__number">{daysUntil(next.date)}</span>
                      <span className="countdown__unit">dias</span>
                    </>
                  ) : (
                    <span className="countdown__number countdown__number--word">{daysLabel(daysUntil(next.date))}</span>
                  )}
                </p>
                <p className="countdown__date">{formatLongDate(next.date)}</p>
                {next.isExample && (
                  <Badge tone="neutral" className="countdown__badge">
                    Data de exemplo
                  </Badge>
                )}
              </div>

              {after.length > 0 && (
                <div className="countdown__after">
                  <p className="eyebrow">Depois dela</p>
                  <ol className="countdown__list">
                    {after.slice(0, 3).map((s) => (
                      <li key={s.id} className="countdown__item">
                        <span className="countdown__item-name">
                          {s.exam.name}
                          {s.exam.id === track.focusExamId && <Star className="countdown__star" aria-label="Seu foco" />}
                        </span>
                        <span className="countdown__item-meta">{s.stage}</span>
                        <span className="countdown__item-days tabular">{daysLabel(daysUntil(s.date)).toLowerCase()}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              size="compact"
              icon={<CalendarClock />}
              title="Nenhuma data cadastrada ainda"
              description="Seu mentor atualiza as datas assim que os editais saem. Elas aparecem aqui automaticamente."
            />
          )}
        </section>

        {/* 2. Complementos: fase atual e plano (coluna lateral no computador) */}
        <div className="home__side">
        <PageSection id="fase-atual" title="Fase atual" description={`Definida por ${home.mentorName}`}>
          <PhaseTrack current={home.phase} />
          <p className="home__phase-note">
            <strong>{phase.label}:</strong> {phase.description}
          </p>
        </PageSection>

        {/* 4. Resumo do plano */}
        <PageSection id="seu-plano" title="Seu plano">
          <dl className="plan">
            <div className="plan__row">
              <dt>Curso</dt>
              <dd>{track.course}</dd>
            </div>
            <div className="plan__row">
              <dt>Estudo por dia</dt>
              <dd className="tabular">
                {track.hoursPerDay} {track.hoursPerDay === 1 ? 'hora' : 'horas'}
              </dd>
            </div>
            <div className="plan__row">
              <dt>Vestibulares</dt>
              <dd>{trackExams.map((e) => e.name).join(', ')}</dd>
            </div>
          </dl>
        </PageSection>
        </div>

        {/* 3. Referência: calendário da trilha */}
        <PageSection id="calendario" className="home__calendar" title="Calendário da trilha" description="Todas as etapas dos seus vestibulares">
          {upcoming.length > 0 ? (
            <Card padding="md" className="calendar-card">
              <table className="calendar">
                <thead className="sr-only">
                  <tr>
                    <th scope="col">Prova</th>
                    <th scope="col">Data</th>
                    <th scope="col">Faltam</th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.map((s) => (
                    <tr key={s.id} className={s.id === next?.id ? 'calendar__row calendar__row--next' : 'calendar__row'}>
                      <td>
                        <span className="calendar__exam">
                          {s.exam.name}
                          {s.exam.id === track.focusExamId && (
                            <Badge tone="info" icon={<Star aria-hidden="true" />}>
                              Foco
                            </Badge>
                          )}
                        </span>
                        <span className="calendar__stage">{s.stage}</span>
                      </td>
                      <td className="calendar__date tabular">
                        <span className="calendar__weekday">{weekday.format(parseDate(s.date)).replace('.', '')}, </span>
                        {formatShortDate(s.date)}
                      </td>
                      <td className="calendar__days tabular">{daysLabel(daysUntil(s.date)).toLowerCase()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ) : (
            <p className="home__muted">Nenhuma etapa com data ainda.</p>
          )}
        </PageSection>

      </div>
    </div>
  )
}

function NoTrack() {
  const navigate = useNavigate()
  return (
    <div className="home">
      <PageHeader eyebrow={today} title="Boas-vindas" meta={<ExampleNotice />} />
      <Card>
        <EmptyState
          icon={<Map />}
          title="Monte sua trilha"
          description="Escolha os vestibulares que você vai prestar e qual é o seu foco. Leva menos de um minuto."
          action={<Button onClick={() => navigate('/aluno/trilha/editar')}>Começar</Button>}
        />
      </Card>
    </div>
  )
}

function HomeSkeleton() {
  return (
    <div className="home" aria-busy="true">
      <span className="sr-only">Carregando…</span>
      <div className="home__header">
        <Skeleton width="10rem" />
        <div className="student-spacer-sm" />
        <Skeleton width="16rem" height="2rem" />
      </div>
      <div className="home__grid">
        <Skeleton shape="block" height="18rem" className="home__hero" />
        <Skeleton shape="block" height="14rem" />
        <Skeleton shape="block" height="14rem" className="home__calendar" />
      </div>
    </div>
  )
}
