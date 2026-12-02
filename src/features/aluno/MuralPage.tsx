/**
 * Mural de avisos do mentor.
 * Pergunta principal: "o que meu mentor comunicou?"
 * Abrir o mural marca os avisos como lidos (o destaque de "novo" fica até sair da tela).
 */
import { useEffect } from 'react'
import { CalendarClock, Megaphone, UserRound } from 'lucide-react'
import { Badge, EmptyState, ErrorState, PageHeader, Skeleton } from '../../components/ui'
import { listAnnouncements, markAnnouncementsRead } from '../../data/api'
import { parseDate } from '../../data/exams'
import type { Announcement } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from './ExampleNotice'
import './mural.css'

const dayFmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('pt-BR', { month: 'short' })

export function MuralPage() {
  const state = useAsync(listAnnouncements)

  useEffect(() => {
    if (state.status !== 'success') return
    const unread = state.data.filter((a) => !a.read).map((a) => a.id)
    if (unread.length) void markAnnouncementsRead(unread)
  }, [state])

  return (
    <div className="home">
      <PageHeader title="Mural de avisos" description="Comunicados do seu mentor e mudanças no seu planejamento." meta={<ExampleNotice />} />
      {state.status === 'loading' && (
        <div className="mural" aria-busy="true">
          <span className="sr-only">Carregando avisos…</span>
          <Skeleton shape="block" height="7rem" />
          <Skeleton shape="block" height="7rem" />
        </div>
      )}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}
      {state.status === 'success' &&
        (state.data.length ? (
          <ol className="mural">
            {state.data.map((a) => (
              <AnnouncementItem key={a.id} item={a} />
            ))}
          </ol>
        ) : (
          <EmptyState icon={<Megaphone />} title="Nenhum aviso por enquanto" description="Quando seu mentor publicar um comunicado, ele aparece aqui." />
        ))}
    </div>
  )
}

function AnnouncementItem({ item }: { item: Announcement }) {
  const date = parseDate(item.publishedOn)
  return (
    <li className={`notice${item.read ? '' : ' notice--new'}`}>
      <time className="notice__date" dateTime={item.publishedOn}>
        <span className="notice__day tabular">{dayFmt.format(date)}</span>
        <span className="notice__month">{monthFmt.format(date).replace('.', '')}</span>
      </time>
      <div className="notice__body">
        <div className="notice__tags">
          {item.kind === 'planejamento' ? (
            <Badge tone="info" icon={<CalendarClock aria-hidden="true" />}>
              Planejamento alterado
            </Badge>
          ) : (
            <Badge tone="neutral" icon={<Megaphone aria-hidden="true" />}>
              Aviso
            </Badge>
          )}
          {item.audience === 'voce' && (
            <Badge tone="neutral" icon={<UserRound aria-hidden="true" />}>
              Só para você
            </Badge>
          )}
          {!item.read && <span className="notice__new">Novo</span>}
        </div>
        <h2 className="notice__title">{item.title}</h2>
        <p className="notice__text">{item.body}</p>
      </div>
    </li>
  )
}
