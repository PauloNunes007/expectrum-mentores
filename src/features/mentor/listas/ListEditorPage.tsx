/**
 * Editor de uma lista do mentor.
 * Pergunta principal: "a lista está pronta para enviar?" (questões, assuntos e gabarito conferidos).
 *
 * - O gabarito é marcado direto na linha de cada questão (salva na hora).
 * - "Colar gabarito" lê "1A 2C 3D…" e mostra o que entendeu antes de gravar.
 * - "Assunto em bloco" liga várias questões ao mesmo assunto (ex.: da 1 à 10).
 * - Depois que algum aluno respondeu, as questões ficam fixas; o gabarito ainda pode
 *   ser corrigido, e as respostas são recorrigidas com registro.
 */
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardPaste, ExternalLink, FileText, Lock, Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, IconButton, LetterPicker, Skeleton } from '../../../components/ui'
import { getCatalog, getListEditor, removeQuestionFromList, setAnswer } from '../../../data/api'
import { keyProgress, lettersFor, nextLabel } from '../../../data/lists'
import type { CatalogSubject, ListEditorData, ListQuestion } from '../../../data/types'
import { useAsync } from '../../../hooks/useAsync'
import { catalogNames } from './CatalogFields'
import { AddQuestionsDialog } from './AddQuestionsDialog'
import { BlockTopicDialog } from './BlockTopicDialog'
import { EditListDialog } from './EditListDialog'
import { PasteKeyDialog } from './PasteKeyDialog'
import { QuestionDialog } from './QuestionDialog'
import { MathText } from '../../../components/ui/MathText'
import './listas.css'

type Open = null | 'paste' | 'block' | 'add' | 'details' | { question: ListQuestion | null }

export function ListEditorPage() {
  const { id = '' } = useParams()
  const location = useLocation()
  const justCreated = (location.state as { justCreated?: string } | null)?.justCreated
  const state = useAsync(() => Promise.all([getListEditor(id), getCatalog()]), [id])
  const [open, setOpen] = useState<Open>(null)
  const [message, setMessage] = useState<{ text: string; tone: 'ok' | 'erro' } | null>(
    justCreated === 'gabarito' ? { text: 'Lista criada. Agora marque o gabarito de cada questão ou cole o gabarito inteiro.', tone: 'ok' } : null,
  )

  if (state.status === 'loading')
    return (
      <div className="home" aria-busy="true">
        <span className="sr-only">Carregando a lista…</span>
        <Skeleton width="30%" />
        <Skeleton shape="block" height="6rem" />
        <Skeleton shape="block" height="20rem" />
      </div>
    )
  if (state.status === 'error') return <ErrorState onRetry={state.reload} />
  const [data, catalog] = state.data
  if (!data)
    return (
      <EmptyState
        icon={<FileText />}
        title="Lista não encontrada"
        description="Ela pode ter sido apagada, ou o endereço está incompleto."
        action={
          <Link className="btn btn--secondary btn--md" to="/mentor/atividades">
            Voltar para as listas
          </Link>
        }
      />
    )

  const done = (text: string) => {
    setOpen(null)
    setMessage({ text, tone: 'ok' })
    state.refresh()
  }

  return (
    <div className="home list-editor">
      <Link to="/mentor/atividades" className="back-link">
        <ArrowLeft aria-hidden="true" /> Atividades
      </Link>
      <ListHeader data={data} catalog={catalog} onEdit={() => setOpen('details')} />

      {message && (
        <p className={`builder-publish__msg builder-publish__msg--${message.tone === 'ok' ? 'ok' : 'error'}`} role="status">
          {message.text}
        </p>
      )}

      <section className="list-editor__questions" aria-labelledby="questoes-titulo">
        <header className="list-editor__toolbar">
          <h2 id="questoes-titulo" className="list-editor__h2">
            Questões e gabarito
          </h2>
          <div className="list-editor__actions">
            <Button size="sm" variant="secondary" iconLeft={<ClipboardPaste />} onClick={() => setOpen('paste')} disabled={!data.questions.length}>
              Colar gabarito
            </Button>
            <Button size="sm" variant="secondary" iconLeft={<Tags />} onClick={() => setOpen('block')} disabled={!data.questions.length || data.locked}>
              Assunto em bloco
            </Button>
            {!data.locked && (
              <>
                <Button size="sm" variant="secondary" iconLeft={<Plus />} onClick={() => setOpen('add')}>
                  Só gabarito
                </Button>
                <Button size="sm" iconLeft={<Plus />} onClick={() => setOpen({ question: null })}>
                  Questão com enunciado
                </Button>
              </>
            )}
          </div>
        </header>

        {data.locked && (
          <p className="list-editor__lock">
            <Lock aria-hidden="true" />
            <span>
              Alunos já responderam esta lista, então as questões ficam fixas. Você ainda pode corrigir o gabarito: as respostas são recorrigidas e a mudança fica registrada.
            </span>
          </p>
        )}

        {data.questions.length === 0 ? (
          <EmptyState
            icon={<FileText />}
            title="Nenhuma questão ainda"
            description="Use “Só gabarito” para questões de livro ou apostila (você só informa a resposta certa), ou “Questão com enunciado” para digitar a questão inteira."
          />
        ) : (
          <ol className="q-rows">
            {data.questions.map((q) => (
              <QuestionRow
                // a chave inclui o gabarito: depois de "Colar gabarito", a linha recomeça com o valor novo
                key={`${q.id}-${q.answer}-${q.annulled}`}
                q={q}
                catalog={catalog}
                listTopicId={data.list.topicId}
                locked={data.locked}
                onEdit={() => setOpen({ question: q })}
                onMessage={(text, tone) => setMessage({ text, tone })}
                onChanged={state.refresh}
                listId={data.list.id}
              />
            ))}
          </ol>
        )}
      </section>

      {open === 'paste' && (
        <PasteKeyDialog open questions={data.questions} onClose={() => setOpen(null)} onDone={done} />
      )}
      {open === 'block' && (
        <BlockTopicDialog open questions={data.questions} catalog={catalog} onClose={() => setOpen(null)} onDone={done} />
      )}
      {open === 'add' && (
        <AddQuestionsDialog
          open
          list={data.list}
          firstLabel={nextLabel(data.questions.map((q) => q.label))}
          firstPosition={Math.max(0, ...data.questions.map((q) => q.position)) + 1}
          onClose={() => setOpen(null)}
          onDone={done}
        />
      )}
      {open === 'details' && (
        <EditListDialog open data={data} catalog={catalog} onClose={() => setOpen(null)} onDone={done} />
      )}
      {open !== null && typeof open === 'object' && (
        <QuestionDialog
          open
          question={open.question}
          list={data.list}
          locked={data.locked}
          catalog={catalog}
          nextLabel={String(nextLabel(data.questions.map((q) => q.label)))}
          nextPosition={Math.max(0, ...data.questions.map((q) => q.position)) + 1}
          onClose={() => setOpen(null)}
          onDone={done}
        />
      )}
    </div>
  )
}

function ListHeader({ data, catalog, onEdit }: { data: ListEditorData; catalog: CatalogSubject[]; onEdit: () => void }) {
  const { list, questions } = data
  const names = catalogNames(catalog, list.subjectId, list.topicId)
  const key = keyProgress(questions.length, questions.filter((q) => q.answer || q.annulled).length)
  const material = data.materials.find((m) => m.id === list.sourceMaterialId)
  return (
    <header className="list-head">
      <div className="list-head__text">
        <h1 className="list-head__title">{list.title}</h1>
        <p className="list-head__meta">
          {[names.subject || 'Sem matéria', names.topic, `${questions.length} ${questions.length === 1 ? 'questão' : 'questões'}`].filter(Boolean).join(' · ')}
        </p>
        <div className="list-head__badges">
          <Badge tone={key.complete ? 'success' : 'warning'}>{key.label}</Badge>
          {list.archived && <Badge>Arquivada</Badge>}
        </div>
        {(material || list.sourceNote) && (
          <p className="list-head__source">
            <FileText aria-hidden="true" />
            {material && (
              <a href={material.url || undefined} target="_blank" rel="noreferrer">
                {material.title}
                <ExternalLink aria-hidden="true" />
              </a>
            )}
            {material && list.sourceNote && ' · '}
            {list.sourceNote}
          </p>
        )}
        {list.instructions && <p className="list-head__instructions">{list.instructions}</p>}
      </div>
      <Button variant="secondary" iconLeft={<Pencil />} onClick={onEdit}>
        Editar dados
      </Button>
    </header>
  )
}

function QuestionRow({
  q,
  catalog,
  listTopicId,
  locked,
  listId,
  onEdit,
  onMessage,
  onChanged,
}: {
  q: ListQuestion
  catalog: CatalogSubject[]
  listTopicId: string | null
  locked: boolean
  listId: string
  onEdit: () => void
  onMessage: (text: string, tone: 'ok' | 'erro') => void
  onChanged: () => void
}) {
  const [answer, setLocal] = useState(q.answer)
  const [saving, setSaving] = useState(false)
  const names = catalogNames(catalog, q.subjectId, q.topicId)

  const change = async (letter: string | null) => {
    const before = answer
    setLocal(letter)
    setSaving(true)
    try {
      const n = await setAnswer(q.id, letter, q.annulled)
      if (n > 0) onMessage(`Gabarito da questão ${q.label} corrigido. ${n === 1 ? '1 resposta foi recorrigida' : `${n} respostas foram recorrigidas`}.`, 'ok')
    } catch (e) {
      setLocal(before)
      onMessage(e instanceof Error ? e.message : 'Não foi possível salvar o gabarito. Tente de novo.', 'erro')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    try {
      await removeQuestionFromList(listId, q)
      onMessage(`Questão ${q.label} removida da lista.`, 'ok')
      onChanged()
    } catch (e) {
      onMessage(e instanceof Error ? e.message : 'Não foi possível remover. Tente de novo.', 'erro')
    }
  }

  return (
    <li className="q-row" aria-busy={saving || undefined}>
      <span className="q-row__num" aria-hidden="true">
        {q.label}
      </span>
      <div className="q-row__body">
        <p className="sr-only">Questão {q.label}</p>
        {q.statement ? (
          <div className="q-row__statement">
            <MathText text={q.statement} />
          </div>
        ) : q.imagePaths.length ? (
          <p className="q-row__keyonly">Questão em imagem</p>
        ) : null}
        <p className="q-row__topic">
          {names.topic ? (
            <span data-own={q.topicId !== listTopicId || undefined}>{names.topic}</span>
          ) : (
            <span className="q-row__no-topic">Sem assunto</span>
          )}
          {q.annulled && <Badge tone="neutral">Anulada</Badge>}
          {q.kind === 'certo_errado' && <span className="q-row__kind">Certo ou errado</span>}
        </p>
      </div>
      <div className="q-row__key">
        <LetterPicker size="sm" letters={lettersFor(q.kind, q.altCount)} value={answer} onChange={change} allowClear label={`Gabarito da questão ${q.label}`} />
      </div>
      <div className="q-row__tools">
        <IconButton size="sm" icon={<Pencil />} label={`Editar questão ${q.label}`} onClick={onEdit} />
        {!locked && <IconButton size="sm" icon={<Trash2 />} label={`Remover questão ${q.label} da lista`} onClick={remove} />}
      </div>
    </li>
  )
}
