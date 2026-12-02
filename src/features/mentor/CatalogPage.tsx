/**
 * Catálogo de matérias e assuntos do mentor.
 * Pergunta principal: "quais nomes organizam as metas, listas e a análise?"
 *
 * O catálogo-base (ENEM e vestibulares) vem pronto e é igual para todos.
 * O mentor esconde o que não usa e cria o que faltar. Nada é apagado:
 * itens próprios são arquivados, para não quebrar metas e listas antigas.
 */
import { useState, type FormEvent } from 'react'
import { Archive, Eye, EyeOff, Plus, RotateCcw } from 'lucide-react'
import { Badge, Button, Dialog, IconButton, ErrorState, Field, PageHeader, Select, Skeleton, TextInput } from '../../components/ui'
import { createSubject, createTopic, getCatalog, setCatalogArchived, setCatalogHidden } from '../../data/api'
import { AREA_LABEL, AREA_ORDER, groupByArea } from '../../data/catalog'
import type { CatalogSubject, CatalogTopic, SubjectArea } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ActivitiesNav } from './ActivitiesNav'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import './catalog.css'

export function CatalogPage() {
  const state = useAsync(getCatalog)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const wide = useMediaQuery('(min-width: 900px)')

  const catalog = state.status === 'success' ? state.data : []
  const selected = catalog.find((s) => s.id === selectedId) ?? catalog.find((s) => !s.hidden && !s.archived) ?? null

  return (
    <div className="home">
      <PageHeader
        title="Matérias e assuntos"
        description="Os nomes que organizam metas, listas e a análise de desempenho. O catálogo do ENEM já vem pronto: esconda o que não usa e crie o que faltar."
        actions={
          <Button iconLeft={<Plus />} onClick={() => setCreating(true)} disabled={state.status !== 'success'}>
            Nova matéria
          </Button>
        }
      />
      <ActivitiesNav />

      {state.status === 'loading' && (
        <div className="catalog" aria-busy="true">
          <span className="sr-only">Carregando o catálogo…</span>
          <Skeleton shape="block" height="24rem" />
          <Skeleton shape="block" height="24rem" />
        </div>
      )}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}

      {state.status === 'success' && (
        <div className="catalog">
          {wide ? (
            <nav className="catalog__nav" aria-label="Matérias">
              {groupByArea(catalog).map((g) => (
                <div key={g.area} className="catalog__group">
                  <p className="catalog__area">{g.label}</p>
                  <ul>
                    {g.subjects.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          className="catalog__subject"
                          aria-current={selected?.id === s.id ? 'true' : undefined}
                          data-muted={s.hidden || s.archived || undefined}
                          onClick={() => setSelectedId(s.id)}
                        >
                          <span>{s.name}</span>
                          <span className="catalog__count">{s.hidden || s.archived ? (s.hidden ? 'escondida' : 'arquivada') : countLabel(s)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ) : (
            <Field label="Matéria">
              <Select
                value={selected?.id ?? ''}
                onChange={setSelectedId}
                options={catalog.map((s) => ({ value: s.id, label: s.name, description: `${AREA_LABEL[s.area]} · ${countLabel(s)}` }))}
              />
            </Field>
          )}

          {selected ? <SubjectPanel key={selected.id} subject={selected} onChanged={state.reload} /> : <p>Nenhuma matéria ainda.</p>}
        </div>
      )}

      <NewSubjectDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(id) => {
          setCreating(false)
          setSelectedId(id)
          state.reload()
        }}
      />
    </div>
  )
}

const countLabel = (s: CatalogSubject) => {
  const n = s.topics.filter((t) => !t.hidden && !t.archived).length
  return n === 1 ? '1 assunto' : `${n} assuntos`
}

/* ---------- Assuntos da matéria escolhida ---------- */

function SubjectPanel({ subject, onChanged }: { subject: CatalogSubject; onChanged: () => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const run = async (key: string, action: () => Promise<unknown>, done: string) => {
    setBusy(key)
    setError(undefined)
    try {
      await action()
      setMessage(done)
      onChanged()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar agora. Tente de novo.')
    } finally {
      setBusy(null)
    }
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (n.length < 2) return setError('Escreva o nome do assunto. Ex.: Constante de equilíbrio (Kc).')
    if (subject.topics.some((t) => t.name.toLowerCase() === n.toLowerCase())) return setError('Esta matéria já tem um assunto com esse nome.')
    void run('add', () => createTopic(subject.id, n), `“${n}” adicionado a ${subject.name}.`).then(() => setName(''))
  }

  const inUse = subject.topics.filter((t) => !t.hidden && !t.archived)
  const setAside = subject.topics.filter((t) => t.hidden || t.archived)
  const subjectOff = subject.hidden || subject.archived

  return (
    <section className="catalog__panel" aria-labelledby="materia-titulo">
      <header className="catalog__panel-head">
        <div>
          <h2 id="materia-titulo" className="catalog__title">
            {subject.name}
          </h2>
          <p className="catalog__meta">
            {AREA_LABEL[subject.area]} · {subject.own ? 'criada por você' : 'catálogo-base'}
          </p>
        </div>
        <ItemAction
          item={subject}
          kind="subject"
          busy={busy === subject.id}
          onRun={(action, done) => run(subject.id, action, done)}
        />
      </header>

      {subjectOff && (
        <p className="catalog__notice" role="note">
          {subject.hidden
            ? 'Matéria escondida: ela não aparece ao criar metas e listas. O que já existe continua igual.'
            : 'Matéria arquivada: ela não aparece ao criar metas e listas. O que já existe continua igual.'}
        </p>
      )}

      {!subjectOff && (
        <form className="catalog__add" onSubmit={add} noValidate>
          <Field label="Novo assunto" error={error} hint="Seja específico: assuntos menores mostram melhor onde está a dificuldade.">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Ex.: Constante de equilíbrio (Kc)" />
          </Field>
          <Button type="submit" variant="secondary" iconLeft={<Plus />} loading={busy === 'add'}>
            Adicionar
          </Button>
        </form>
      )}
      {message && (
        <p className="catalog__msg" role="status">
          {message}
        </p>
      )}

      {inUse.length === 0 ? (
        <p className="catalog__empty">Nenhum assunto em uso. Adicione o primeiro acima.</p>
      ) : (
        <ul className="catalog__topics" aria-label={`Assuntos de ${subject.name}`}>
          {inUse.map((t) => (
            <TopicRow key={t.id} topic={t} busy={busy === t.id} onRun={(action, done) => run(t.id, action, done)} />
          ))}
        </ul>
      )}

      {setAside.length > 0 && (
        <details className="catalog__aside">
          <summary>Escondidos e arquivados ({setAside.length})</summary>
          <ul className="catalog__topics">
            {setAside.map((t) => (
              <TopicRow key={t.id} topic={t} busy={busy === t.id} onRun={(action, done) => run(t.id, action, done)} />
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}

type Runner = (action: () => Promise<unknown>, done: string) => void

function TopicRow({ topic, busy, onRun }: { topic: CatalogTopic; busy: boolean; onRun: Runner }) {
  return (
    <li className="catalog__topic" data-muted={topic.hidden || topic.archived || undefined}>
      <span className="catalog__topic-name">{topic.name}</span>
      {topic.own && <Badge tone="info">Seu</Badge>}
      <ItemAction item={topic} kind="topic" busy={busy} onRun={onRun} compact />
    </li>
  )
}

/** Base: esconder/mostrar. Próprio: arquivar/reativar. */
function ItemAction({
  item,
  kind,
  busy,
  onRun,
  compact,
}: {
  item: CatalogTopic | CatalogSubject
  kind: 'subject' | 'topic'
  busy: boolean
  onRun: Runner
  /** Só o ícone (linhas de assunto): evita repetir a mesma palavra em toda a lista. */
  compact?: boolean
}) {
  const label = kind === 'subject' ? 'matéria' : 'assunto'
  if (compact) {
    const a = actionFor(item, kind)
    return <IconButton size="sm" label={`${a.verb} ${label} ${item.name}`} icon={a.icon} loading={busy} onClick={() => onRun(a.run, a.done)} />
  }
  if (!item.own) {
    return item.hidden ? (
      <Button size="sm" variant="ghost" iconLeft={<Eye />} loading={busy} onClick={() => onRun(() => setCatalogHidden(kind, item.id, false), `“${item.name}” voltou a aparecer.`)}>
        Mostrar
      </Button>
    ) : (
      <Button
        size="sm"
        variant="ghost"
        iconLeft={<EyeOff />}
        loading={busy}
        aria-label={`Esconder ${label} ${item.name}`}
        onClick={() => onRun(() => setCatalogHidden(kind, item.id, true), `“${item.name}” escondido. Dá para mostrar de novo quando quiser.`)}
      >
        Esconder
      </Button>
    )
  }
  return item.archived ? (
    <Button size="sm" variant="ghost" iconLeft={<RotateCcw />} loading={busy} onClick={() => onRun(() => setCatalogArchived(kind, item.id, false), `“${item.name}” reativado.`)}>
      Reativar
    </Button>
  ) : (
    <Button
      size="sm"
      variant="ghost"
      iconLeft={<Archive />}
      loading={busy}
      aria-label={`Arquivar ${label} ${item.name}`}
      onClick={() => onRun(() => setCatalogArchived(kind, item.id, true), `“${item.name}” arquivado. Metas e listas antigas continuam com ele.`)}
    >
      Arquivar
    </Button>
  )
}

/* ---------- Nova matéria ---------- */

function NewSubjectDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const [name, setName] = useState('')
  const [area, setArea] = useState<SubjectArea>('outra')
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) return setError('Escreva o nome da matéria. Ex.: Atualidades.')
    setSaving(true)
    try {
      const id = await createSubject(name, area)
      setName('')
      setError(undefined)
      onCreated(id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar agora. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Nova matéria" description="Use para o que não está no catálogo do ENEM, como uma disciplina específica de um vestibular.">
      <form className="goal-form" onSubmit={submit} noValidate>
        <Field label="Nome" error={error}>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Ex.: Atualidades" />
        </Field>
        <Field label="Área">
          <Select value={area} onChange={(v) => setArea(v as SubjectArea)} options={AREA_ORDER.map((a) => ({ value: a, label: AREA_LABEL[a] }))} />
        </Field>
        <div className="dialog__footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Criar matéria
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

/** O que fazer com o item: base esconde/mostra; próprio arquiva/reativa. */
function actionFor(item: CatalogTopic | CatalogSubject, kind: 'subject' | 'topic') {
  if (!item.own)
    return item.hidden
      ? { verb: 'Mostrar', icon: <Eye />, run: () => setCatalogHidden(kind, item.id, false), done: `“${item.name}” voltou a aparecer.` }
      : { verb: 'Esconder', icon: <EyeOff />, run: () => setCatalogHidden(kind, item.id, true), done: `“${item.name}” escondido. Dá para mostrar de novo quando quiser.` }
  return item.archived
    ? { verb: 'Reativar', icon: <RotateCcw />, run: () => setCatalogArchived(kind, item.id, false), done: `“${item.name}” reativado.` }
    : { verb: 'Arquivar', icon: <Archive />, run: () => setCatalogArchived(kind, item.id, true), done: `“${item.name}” arquivado. Metas e listas antigas continuam com ele.` }
}
