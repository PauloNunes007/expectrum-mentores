/**
 * Biblioteca de materiais do mentor.
 * Pergunta principal: "o que eu enviei e quem já viu?"
 *
 * Cada material mostra o resumo de status dos alunos e abre a lista por aluno.
 * "Novo material" cria (link ou PDF) e envia; "Enviar" manda para mais alunos.
 */
import { useState } from 'react'
import { BookOpen, ChevronDown, ExternalLink, FileText, Link2, Plus, Send } from 'lucide-react'
import { Button, Dialog, EmptyState, ErrorState, MaterialStatusBadge, PageHeader, ProgressBar, Skeleton } from '../../components/ui'
import { listLibrary, listMentorStudents, sendMaterial } from '../../data/api'
import { formatShortDate } from '../../data/exams'
import type { LibraryMaterial, MentorStudent } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ActivitiesNav } from './ActivitiesNav'
import { ExampleNotice } from '../aluno/ExampleNotice'
import { NewMaterialDialog } from './NewMaterialDialog'
import { StudentPicker } from './StudentPicker'

export function LibraryPage() {
  const state = useAsync(() => Promise.all([listLibrary(), listMentorStudents()]))
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  return (
    <div className="home">
      <PageHeader
        title="Materiais"
        description="Sua biblioteca. Suba uma vez e envie para quantos alunos quiser."
        meta={<ExampleNotice />}
        actions={
          <Button iconLeft={<Plus />} onClick={() => setCreating(true)} disabled={state.status !== 'success'}>
            Novo material
          </Button>
        }
      />
      <ActivitiesNav />
      {message && (
        <p className="builder-publish__msg builder-publish__msg--ok" role="status">
          {message}
        </p>
      )}
      {state.status === 'loading' && (
        <div className="library" aria-busy="true">
          <span className="sr-only">Carregando materiais…</span>
          <Skeleton shape="block" height="7rem" />
          <Skeleton shape="block" height="7rem" />
          <Skeleton shape="block" height="7rem" />
        </div>
      )}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}
      {state.status === 'success' && (
        <>
          {state.data[0].length === 0 ? (
            <EmptyState
              icon={<BookOpen />}
              title="Sua biblioteca está vazia"
              description="Adicione listas, resumos e links. Prefira links do Google Drive: eles não ocupam espaço."
              action={<Button iconLeft={<Plus />} onClick={() => setCreating(true)}>Novo material</Button>}
            />
          ) : (
            <ul className="library">
              {state.data[0].map((m) => (
                <LibraryItem
                  key={m.id}
                  material={m}
                  students={state.data[1]}
                  onSent={(text) => {
                    setMessage(text)
                    state.reload()
                  }}
                />
              ))}
            </ul>
          )}
          <NewMaterialDialog
            open={creating}
            students={state.data[1]}
            onClose={() => setCreating(false)}
            onCreated={(text) => {
              setCreating(false)
              setMessage(text)
              state.reload()
            }}
          />
        </>
      )}
    </div>
  )
}

function LibraryItem({ material, students, onSent }: { material: LibraryMaterial; students: MentorStudent[]; onSent: (text: string) => void }) {
  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [to, setTo] = useState<string[]>([])
  const [error, setError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)

  const sentIds = Object.keys(material.assignments)
  const counts = { 'nao-aberto': 0, aberto: 0, concluido: 0 }
  sentIds.forEach((id) => counts[material.assignments[id].status]++)
  const Icon = material.kind === 'pdf' ? FileText : Link2
  const kindText = material.kind === 'pdf' ? `PDF${material.sizeKb ? ` · ${(material.sizeKb / 1024).toFixed(1).replace('.', ',')} MB` : ''}` : 'Link'
  const panelId = `alunos-${material.id}`

  const send = async () => {
    if (to.length === 0) return setError('Escolha pelo menos um aluno.')
    setSaving(true)
    try {
      await sendMaterial(material.id, to)
      setSending(false)
      onSent(`“${material.title}” enviado para ${to.length} aluno${to.length > 1 ? 's' : ''}.`)
    } catch {
      setError('Não foi possível enviar agora. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <li className="lib-item">
      <div className="lib-item__main">
        <span className="material__icon" aria-hidden="true">
          <Icon />
        </span>
        <div className="lib-item__text">
          <p className="material__subject">{material.subject}</p>
          <h2 className="lib-item__title">{material.title}</h2>
          <p className="material__meta">
            {kindText} · adicionado em {formatShortDate(material.createdOn)}
            {material.url && (
              <>
                {' · '}
                <a href={material.url} target="_blank" rel="noreferrer" className="lib-item__open">
                  abrir <ExternalLink aria-hidden="true" />
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </>
            )}
          </p>
        </div>
        <div className="lib-item__progress">
          {sentIds.length ? (
            <ProgressBar
              label={`${counts.concluido} de ${sentIds.length} concluíram`}
              valueText=""
              value={counts.concluido}
              max={sentIds.length}
              size="sm"
              tone={counts.concluido === sentIds.length ? 'success' : 'accent'}
            />
          ) : (
            <p className="material__meta">Ainda não enviado</p>
          )}
          {sentIds.length > 0 && (
            <p className="lib-item__counts">
              {counts.aberto} abertos · {counts['nao-aberto']} não abertos
            </p>
          )}
        </div>
        <div className="lib-item__actions">
          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Send />}
            onClick={() => {
              setTo([])
              setError(undefined)
              setSending(true)
            }}
          >
            Enviar
          </Button>
          {sentIds.length > 0 && (
            <Button variant="ghost" size="sm" aria-expanded={open} aria-controls={panelId} iconRight={<ChevronDown className={open ? 'lib-item__chev lib-item__chev--open' : 'lib-item__chev'} />} onClick={() => setOpen((o) => !o)}>
              Alunos ({sentIds.length})
            </Button>
          )}
        </div>
      </div>

      {open && (
        <ul id={panelId} className="lib-item__students">
          {students
            .filter((s) => material.assignments[s.id])
            .sort((a, b) => order(material.assignments[a.id].status) - order(material.assignments[b.id].status))
            .map((s) => (
              <li key={s.id}>
                <span className="lib-item__student">{s.name}</span>
                <span className="lib-item__sent">enviado em {formatShortDate(material.assignments[s.id].sentOn)}</span>
                <MaterialStatusBadge status={material.assignments[s.id].status} />
              </li>
            ))}
        </ul>
      )}

      <Dialog
        open={sending}
        onClose={() => setSending(false)}
        title="Enviar material"
        description={`“${material.title}” vai aparecer na tela de Materiais dos alunos escolhidos.`}
      >
        <StudentPicker students={students} selected={to} onChange={(ids) => { setError(undefined); setTo(ids) }} already={sentIds} error={error} />
        <div className="dialog__footer">
          <Button variant="ghost" onClick={() => setSending(false)}>
            Cancelar
          </Button>
          <Button loading={saving} iconLeft={<Send />} onClick={send}>
            {to.length ? `Enviar (${to.length})` : 'Enviar'}
          </Button>
        </div>
      </Dialog>
    </li>
  )
}

/** Não abertos primeiro: são os que o mentor talvez precise cobrar. */
const order = (s: string) => (s === 'nao-aberto' ? 0 : s === 'aberto' ? 1 : 2)
