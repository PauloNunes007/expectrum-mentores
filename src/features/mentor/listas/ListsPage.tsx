/**
 * Atividades → Listas do mentor.
 * Pergunta principal: "quais listas eu tenho e quais estão prontas para enviar?"
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, ClipboardList, Plus } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, PageHeader, Skeleton } from '../../../components/ui'
import { getCatalog, listExerciseLists, listLibrary } from '../../../data/api'
import { formatShortDate } from '../../../data/exams'
import { keyProgress } from '../../../data/lists'
import type { CatalogSubject, ListSummary } from '../../../data/types'
import { useAsync } from '../../../hooks/useAsync'
import { ActivitiesNav } from '../ActivitiesNav'
import { catalogNames } from './CatalogFields'
import { NewListDialog } from './NewListDialog'
import './listas.css'

export function ListsPage() {
  const state = useAsync(() => Promise.all([listExerciseLists(), getCatalog(), listLibrary()]))
  const [creating, setCreating] = useState(false)

  const lists = state.status === 'success' ? state.data[0] : []
  const active = lists.filter((l) => !l.archived)
  const archived = lists.filter((l) => l.archived)

  return (
    <div className="home">
      <PageHeader
        title="Atividades"
        description="Listas de questões para os alunos resolverem. Você vê exatamente o que cada um errou e por quê."
        actions={
          <Button iconLeft={<Plus />} onClick={() => setCreating(true)} disabled={state.status !== 'success'}>
            Nova lista
          </Button>
        }
      />
      <ActivitiesNav />

      {state.status === 'loading' && (
        <div className="lists" aria-busy="true">
          <span className="sr-only">Carregando listas…</span>
          <Skeleton shape="block" height="5.5rem" />
          <Skeleton shape="block" height="5.5rem" />
          <Skeleton shape="block" height="5.5rem" />
        </div>
      )}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}

      {state.status === 'success' && (
        <>
          {active.length === 0 ? (
            <EmptyState
              icon={<ClipboardList />}
              title="Crie sua primeira lista"
              description="Digite as questões aqui ou use só o gabarito de um livro, apostila ou PDF. O aluno registra as respostas e você vê questão por questão o que ele errou."
              action={
                <Button iconLeft={<Plus />} onClick={() => setCreating(true)}>
                  Nova lista
                </Button>
              }
            />
          ) : (
            <ul className="lists">
              {active.map((l) => (
                <ListRow key={l.id} list={l} catalog={state.data[1]} />
              ))}
            </ul>
          )}
          {archived.length > 0 && (
            <details className="lists__archived">
              <summary>Arquivadas ({archived.length})</summary>
              <ul className="lists">
                {archived.map((l) => (
                  <ListRow key={l.id} list={l} catalog={state.data[1]} />
                ))}
              </ul>
            </details>
          )}
          <NewListDialog
            open={creating}
            catalog={state.data[1]}
            materials={state.data[2].map((m) => ({ id: m.id, title: m.title }))}
            onClose={() => setCreating(false)}
          />
        </>
      )}
    </div>
  )
}

function ListRow({ list, catalog }: { list: ListSummary; catalog: CatalogSubject[] }) {
  const names = catalogNames(catalog, list.subjectId, list.topicId)
  const key = keyProgress(list.questionCount, list.keyCount)
  const where = [names.subject, names.topic].filter(Boolean).join(' · ')
  return (
    <li className="list-row">
      <div className="list-row__main">
        <Link to={`/mentor/atividades/listas/${list.id}`} className="list-row__title">
          {list.title}
        </Link>
        <p className="list-row__meta">
          {[where || 'Sem matéria definida', `${list.questionCount} ${list.questionCount === 1 ? 'questão' : 'questões'}`, `criada em ${formatShortDate(list.createdAt.slice(0, 10))}`].join(' · ')}
        </p>
      </div>
      <div className="list-row__status">
        <Badge tone={key.complete ? 'success' : 'warning'}>{key.label}</Badge>
        <span className="list-row__assigned">
          {list.assignedCount === 0 ? 'Não enviada' : list.assignedCount === 1 ? 'Enviada a 1 aluno' : `Enviada a ${list.assignedCount} alunos`}
        </span>
      </div>
      <ChevronRight className="list-row__go" aria-hidden="true" />
    </li>
  )
}
