import { useNavigate } from 'react-router-dom'
import { CalendarClock, Map, Pencil, Star } from 'lucide-react'
import { Badge, Button, Card, CardHeader, EmptyState, ErrorState, Skeleton } from '../../components/ui'
import { getStudentHome, listExams } from '../../data/api'
import { daysLabel, daysUntil, formatLongDate, formatShortDate, nextStage } from '../../data/exams'
import { PHASES } from '../../data/phases'
import type { Exam, StudentHome } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { PhaseTrack } from './PhaseTrack'

/** Pergunta principal da tela: "quanto falta e em que fase eu estou?" */
export function HomePage() {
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
  const next = nextStage(trackExams)
  const focus = trackExams.find((e) => e.id === track.focusExamId)
  const focusNext = focus ? nextStage([focus]) : null
  const phase = PHASES.find((p) => p.id === home.phase)!

  return (
    <div className="student-stack">
      <h1 className="sr-only">Início</h1>

      {/* 1. Contagem regressiva — o mais importante da tela */}
      <Card variant="muted" as="section" aria-labelledby="proxima-prova">
        {next ? (
          <div className="countdown">
            <p className="card__eyebrow" id="proxima-prova">
              Próxima prova
            </p>
            <p className="countdown__exam">
              {next.exam.name} · {next.stage}
            </p>
            <p className="countdown__days tabular">
              {daysUntil(next.date) > 1 ? (
                <>
                  <span className="countdown__number">{daysUntil(next.date)}</span>
                  <span className="countdown__unit">dias</span>
                </>
              ) : (
                <span className="countdown__number">{daysLabel(daysUntil(next.date))}</span>
              )}
            </p>
            <p className="countdown__date">{formatLongDate(next.date)}</p>
            {next.isExample && <Badge tone="neutral">Data de exemplo</Badge>}
            {focusNext && focusNext.id !== next.id && (
              <p className="countdown__focus">
                <Star aria-hidden="true" />
                <span>
                  Seu foco, {focusNext.exam.name} ({focusNext.stage}), é em{' '}
                  <strong className="tabular">{daysLabel(daysUntil(focusNext.date)).toLowerCase()}</strong>.
                </span>
              </p>
            )}
          </div>
        ) : (
          <EmptyState
            size="compact"
            icon={<CalendarClock />}
            title="Nenhuma data cadastrada ainda"
            description="Seu mentor atualiza as datas assim que os editais saem. Elas aparecem aqui automaticamente."
          />
        )}
      </Card>

      {/* 2. Fase atual */}
      <Card as="section">
        <CardHeader eyebrow="Fase atual" title={phase.label} description={phase.description} level={2} />
        <div className="student-spacer" />
        <PhaseTrack current={home.phase} />
        <p className="student-note">Definida por {home.mentorName}.</p>
      </Card>

      {/* 3. Resumo da trilha */}
      <Card as="section">
        <CardHeader
          eyebrow="Sua trilha"
          title={track.course}
          description={`${track.hoursPerDay} ${track.hoursPerDay === 1 ? 'hora' : 'horas'} de estudo por dia`}
          level={2}
          action={
            <Button variant="ghost" size="sm" iconLeft={<Pencil />} onClick={() => navigate('/aluno/trilha')}>
              Editar
            </Button>
          }
        />
        <ul className="track-list">
          {trackExams.map((exam) => {
            const n = nextStage([exam])
            return (
              <li key={exam.id} className="track-list__item">
                <span className="track-list__name">
                  {exam.name}
                  {exam.id === track.focusExamId && (
                    <Badge tone="info" icon={<Star aria-hidden="true" />}>
                      Foco
                    </Badge>
                  )}
                </span>
                <span className="track-list__date tabular">
                  {n ? `${formatShortDate(n.date)} · ${daysLabel(daysUntil(n.date)).toLowerCase()}` : 'Sem data'}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}

function NoTrack() {
  const navigate = useNavigate()
  return (
    <Card>
      <EmptyState
        icon={<Map />}
        title="Monte sua trilha"
        description="Escolha os vestibulares que você vai prestar e qual é o seu foco. Leva menos de um minuto."
        action={<Button onClick={() => navigate('/aluno/trilha')}>Começar</Button>}
      />
    </Card>
  )
}

function HomeSkeleton() {
  return (
    <div className="student-stack" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando…</span>
      <Skeleton shape="block" height="13rem" />
      <Skeleton shape="block" height="10rem" />
      <Skeleton shape="block" height="8rem" />
    </div>
  )
}
