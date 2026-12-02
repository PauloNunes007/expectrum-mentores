/**
 * Materiais enviados pelo mentor.
 * Pergunta principal: "o que meu mentor me mandou e o que falta ver?"
 * Abrir um material marca como "aberto"; o aluno marca "concluído" quando terminar.
 */
import { useState } from 'react'
import { BookOpen, Check, ExternalLink, FileText, Link2, RotateCcw } from 'lucide-react'
import { Button, EmptyState, ErrorState, MaterialStatusBadge, PageHeader, Skeleton, Tabs } from '../../components/ui'
import { listMaterials, setMaterialStatus } from '../../data/api'
import { formatShortDate } from '../../data/exams'
import type { MaterialAssignment, MaterialStatus } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from './ExampleNotice'
import './materials.css'

const ORDER: Record<MaterialStatus, number> = { 'nao-aberto': 0, aberto: 1, concluido: 2 }

export function MaterialsPage() {
  const state = useAsync(listMaterials)
  return (
    <div className="home">
      <PageHeader title="Materiais" description="Tudo o que seu mentor enviou para você, num lugar só." meta={<ExampleNotice />} />
      {state.status === 'loading' && (
        <div className="materials-grid" aria-busy="true">
          <span className="sr-only">Carregando materiais…</span>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} shape="block" height="11rem" />
          ))}
        </div>
      )}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}
      {state.status === 'success' && <MaterialsList initial={state.data} />}
    </div>
  )
}

function MaterialsList({ initial }: { initial: MaterialAssignment[] }) {
  const [items, setItems] = useState(initial)
  const [message, setMessage] = useState('')

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen />}
        title="Nenhum material ainda"
        description="Quando seu mentor enviar listas, resumos ou links, eles aparecem aqui."
      />
    )
  }

  const update = async (id: string, status: MaterialStatus, note: string) => {
    const before = items
    setItems((list) => list.map((m) => (m.material.id === id ? { ...m, status, statusOn: new Date().toISOString().slice(0, 10) } : m)))
    setMessage(note)
    try {
      await setMaterialStatus(id, status)
    } catch {
      setItems(before)
      setMessage('Não foi possível salvar. Tente de novo.')
    }
  }

  const sorted = [...items].sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.sentOn.localeCompare(a.sentOn))
  const by = (s: MaterialStatus) => sorted.filter((m) => m.status === s)
  const toSee = by('nao-aberto')

  const list = (subset: MaterialAssignment[], emptyText: string) =>
    subset.length ? (
      <ul className="materials-grid">
        {subset.map((m) => (
          <MaterialCard
            key={m.material.id}
            item={m}
            onOpen={() => m.status === 'nao-aberto' && update(m.material.id, 'aberto', `${m.material.title} aberto.`)}
            onComplete={() => update(m.material.id, 'concluido', `${m.material.title} marcado como concluído.`)}
            onUndo={() => update(m.material.id, 'aberto', `${m.material.title} voltou para abertos.`)}
          />
        ))}
      </ul>
    ) : (
      <p className="materials-empty">{emptyText}</p>
    )

  return (
    <>
      <Tabs
        variant="segmented"
        label="Filtrar materiais"
        className="materials-tabs"
        defaultValue={toSee.length ? 'ver' : by('aberto').length ? 'abertos' : 'concluidos'}
        items={[
          { id: 'ver', label: 'Para ver', count: toSee.length, content: list(toSee, 'Você está em dia. Nenhum material novo.') },
          { id: 'abertos', label: 'Abertos', count: by('aberto').length, content: list(by('aberto'), 'Nenhum material aberto no momento.') },
          { id: 'concluidos', label: 'Concluídos', count: by('concluido').length, content: list(by('concluido'), 'Nenhum material concluído ainda.') },
        ]}
      />
      <p className="sr-only" aria-live="polite">
        {message}
      </p>
    </>
  )
}

function MaterialCard({
  item,
  onOpen,
  onComplete,
  onUndo,
}: {
  item: MaterialAssignment
  onOpen: () => void
  onComplete: () => void
  onUndo: () => void
}) {
  const { material, status } = item
  const Icon = material.kind === 'pdf' ? FileText : Link2
  const kindText = material.kind === 'pdf' ? `PDF${material.sizeKb ? ` · ${(material.sizeKb / 1024).toFixed(1).replace('.', ',')} MB` : ''}` : 'Link'

  return (
    <li className={`material material--${status}`}>
      <div className="material__top">
        <span className="material__icon" aria-hidden="true">
          <Icon />
        </span>
        <MaterialStatusBadge status={status} />
      </div>
      <div className="material__body">
        <p className="material__subject">{material.subject}</p>
        <h3 className="material__title">{material.title}</h3>
        <p className="material__meta">
          {kindText} · enviado em {formatShortDate(item.sentOn)}
        </p>
        {material.note && <p className="material__note">“{material.note}”</p>}
      </div>
      <div className="material__actions">
        {material.url ? (
          <a className="btn btn--secondary btn--md" href={material.url} target="_blank" rel="noreferrer" onClick={onOpen}>
            <ExternalLink aria-hidden="true" />
            <span>Abrir</span>
            <span className="sr-only"> {material.title} (abre em nova aba)</span>
          </a>
        ) : (
          // PDF enviado no modo de exemplo: o arquivo não é guardado de verdade
          <Button variant="secondary" disabled title="O arquivo fica disponível quando o banco estiver ligado">
            Arquivo indisponível
          </Button>
        )}
        {status === 'concluido' ? (
          <Button variant="ghost" iconLeft={<RotateCcw />} onClick={onUndo}>
            Desfazer
          </Button>
        ) : (
          <Button variant="ghost" iconLeft={<Check />} onClick={onComplete}>
            Concluí
          </Button>
        )}
      </div>
    </li>
  )
}
