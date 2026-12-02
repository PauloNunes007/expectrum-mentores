/**
 * Painel do mentor com radar de abandono.
 * Pergunta principal: "quem precisa de mim agora?"
 *
 * - Painel azul de destaque: resumo do radar (sumidos, atenção, em dia).
 * - Lista de alunos: sumidos e atenção primeiro; filtro e busca.
 * - Computador: tabela. Celular: cartões.
 */
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, Search, Settings2, UserPlus, Users } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, ProgressBar, Skeleton, StatusBadge, Tabs, TextInput } from '../../components/ui'
import { getRadarRules, listMentorStudents } from '../../data/api'
import { useAuth } from '../../auth/AuthProvider'
import { compareByRadar, daysSinceLog, duePercent, lastLogLabel, radarStatus, type RadarResult } from '../../data/radar'
import { greeting } from '../../data/goals'
import type { MentorStudent, RadarRules, StudentStatus } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from '../aluno/ExampleNotice'
import { InviteDialog } from './InviteDialog'

const todayLong = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

type Row = MentorStudent & RadarResult & { days: number | null; percent: number | null }

export function DashboardPage() {
  const state = useAsync(() => Promise.all([listMentorStudents(), getRadarRules()]))
  if (state.status === 'loading') return <DashboardSkeleton />
  if (state.status === 'error') return <ErrorState onRetry={state.reload} />
  const [students, rules] = state.data
  return <Dashboard students={students} rules={rules} />
}

function Dashboard({ students, rules }: { students: MentorStudent[]; rules: RadarRules }) {
  const { profile } = useAuth()
  const firstName = (profile?.full_name ?? '').split(' ')[0]
  const [query, setQuery] = useState('')
  const [inviting, setInviting] = useState(false)

  const rows: Row[] = useMemo(
    () =>
      students
        .map((s) => ({ ...s, ...radarStatus(s, rules), days: daysSinceLog(s), percent: duePercent(s) }))
        .sort(compareByRadar),
    [students, rules],
  )
  const count = (st: StudentStatus) => rows.filter((r) => r.status === st).length
  const needHelp = count('sumido') + count('atencao')

  const normalized = query.trim().toLowerCase()
  const filtered = (st?: StudentStatus) =>
    rows.filter((r) => (!st || r.status === st) && (!normalized || r.name.toLowerCase().includes(normalized)))

  if (students.length === 0) {
    return (
      <div className="home">
        <EmptyState
          icon={<Users />}
          title="Você ainda não tem alunos"
          description="Gere um link de convite e envie para seus alunos pelo WhatsApp ou e-mail. Eles aparecem aqui assim que criarem a conta."
          action={
            <Button iconLeft={<UserPlus />} onClick={() => setInviting(true)}>
              Convidar aluno
            </Button>
          }
        />
        <InviteDialog open={inviting} onClose={() => setInviting(false)} />
      </div>
    )
  }

  return (
    <div className="home2">
      {/* Resumo do radar (único bloco azul da tela) */}
      <section className="welcome radar-hero" aria-labelledby="radar-titulo">
        <div className="welcome__main">
          <p className="welcome__eyebrow">{todayLong}</p>
          <h1 id="radar-titulo" className="welcome__title">
            {greeting()}{firstName ? `, ${firstName}` : ''}.
          </h1>
          <p className="welcome__intro">
            {needHelp === 0 ? (
              <>Todos os seus alunos estão em dia nesta semana.</>
            ) : (
              <>
                <strong>
                  {needHelp} de {rows.length} alunos
                </strong>{' '}
                precisam da sua atenção nesta semana. Eles aparecem primeiro na lista.
              </>
            )}
          </p>
          <div className="welcome__links">
            <Button className="welcome__cta" iconLeft={<UserPlus />} onClick={() => setInviting(true)}>
              Convidar aluno
            </Button>
            <Link to="/mentor/configuracoes" className="welcome__link">
              <Settings2 aria-hidden="true" /> Regras do radar
            </Link>
            <ExampleNotice />
          </div>
        </div>
        <dl className="radar-counts">
          <RadarCount label="Sumidos" value={count('sumido')} tone="sumido" />
          <RadarCount label="Atenção" value={count('atencao')} tone="atencao" />
          <RadarCount label="Em dia" value={count('em-dia')} tone="em-dia" />
        </dl>
      </section>
      <InviteDialog open={inviting} onClose={() => setInviting(false)} />

      {/* Lista de alunos */}
      <section className="students" aria-labelledby="alunos-titulo">
        <header className="students__head">
          <div>
            <h2 id="alunos-titulo" className="home2__h2">
              Seus alunos
            </h2>
            <p className="home2__sub">Ordenados por quem precisa de você primeiro</p>
          </div>
          <div className="students__search">
            <TextInput
              type="search"
              placeholder="Buscar aluno"
              aria-label="Buscar aluno pelo nome"
              icon={<Search />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </header>
        <Tabs
          variant="segmented"
          label="Filtrar por status"
          className="students__tabs"
          items={[
            { id: 'todos', label: 'Todos', count: filtered().length, content: <StudentList rows={filtered()} rules={rules} /> },
            { id: 'sumido', label: 'Sumidos', count: filtered('sumido').length, content: <StudentList rows={filtered('sumido')} rules={rules} /> },
            { id: 'atencao', label: 'Atenção', count: filtered('atencao').length, content: <StudentList rows={filtered('atencao')} rules={rules} /> },
            { id: 'em-dia', label: 'Em dia', count: filtered('em-dia').length, content: <StudentList rows={filtered('em-dia')} rules={rules} /> },
          ]}
        />
      </section>
    </div>
  )
}

function RadarCount({ label, value, tone }: { label: string; value: number; tone: StudentStatus }) {
  return (
    <div className={`radar-count radar-count--${tone}`}>
      <dt>{label}</dt>
      <dd className="tabular">{value}</dd>
    </div>
  )
}

function StudentList({ rows, rules }: { rows: Row[]; rules: RadarRules }) {
  const navigate = useNavigate()
  if (rows.length === 0) return <p className="home2__sub">Nenhum aluno neste filtro.</p>
  return (
    <div className="roster" role="table" aria-label="Alunos">
      <div className="roster__head" role="row">
        <span role="columnheader">Aluno</span>
        <span role="columnheader">Status</span>
        <span role="columnheader">Metas vencidas</span>
        <span role="columnheader">Último registro</span>
        <span role="columnheader">Check-in</span>
        <span role="columnheader" className="sr-only">
          Abrir
        </span>
      </div>
      {rows.map((r) => {
        const initials = r.name
          .split(' ')
          .slice(0, 2)
          .map((p) => p[0])
          .join('')
        return (
          <div
            key={r.id}
            role="row"
            className={`roster__row roster__row--${r.status}`}
            onClick={() => navigate(`/mentor/alunos/${r.id}`)}
          >
            <span role="cell" className="roster__student">
              <span className="roster__avatar" aria-hidden="true">
                {initials}
              </span>
              <span className="roster__name-wrap">
                {/* O link é o alvo acessível; o clique na linha inteira é um atalho para mouse */}
                <Link to={`/mentor/alunos/${r.id}`} className="roster__name" onClick={(e) => e.stopPropagation()}>
                  {r.name}
                </Link>
                <span className="roster__meta">
                  {r.course} · foco {r.focusExamName}
                </span>
              </span>
            </span>
            <span role="cell" className="roster__status">
              <StatusBadge status={r.status} />
              {r.reasons[0] && <span className="roster__reason">{r.reasons[0]}</span>}
            </span>
            <span role="cell" className="roster__progress">
              {r.percent === null ? (
                <span className="roster__muted">Nenhuma venceu ainda</span>
              ) : (
                <ProgressBar
                  label={`${r.goalsDueDone} de ${r.goalsDue}`}
                  value={r.goalsDueDone}
                  max={r.goalsDue}
                  size="sm"
                  tone={r.percent < rules.attentionBelowPercent ? 'warning' : 'accent'}
                />
              )}
            </span>
            <span role="cell" className={`roster__last${r.status !== 'em-dia' && (r.days ?? 99) >= rules.attentionAfterDays ? ' roster__last--alert' : ''}`}>
              <span className="roster__cell-label">Último registro: </span>
              {lastLogLabel(r.days)}
            </span>
            <span role="cell" className="roster__checkin">
              <span className="roster__cell-label">Check-in: </span>
              {r.checkin ? <Badge tone="success">Enviado</Badge> : <span className="roster__muted">Pendente</span>}
            </span>
            <span role="cell" className="roster__go" aria-hidden="true">
              <ChevronRight />
            </span>
          </div>
        )
      })}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="home2" aria-busy="true">
      <span className="sr-only">Carregando…</span>
      <Skeleton shape="block" height="15rem" />
      <Skeleton shape="block" height="4rem" />
      <Skeleton shape="block" height="20rem" />
    </div>
  )
}
