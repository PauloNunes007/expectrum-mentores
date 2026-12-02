/**
 * Mural do mentor: publicar avisos e ver o histórico.
 * Pergunta principal: "o que eu quero comunicar aos meus alunos?"
 * Avisos de "planejamento alterado" são gerados sozinhos ao republicar uma semana.
 */
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarClock, Megaphone, Send, Trash2, UserRound, Users } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Dialog, EmptyState, ErrorState, Field, IconButton, PageHeader, Select, Skeleton, Textarea, TextInput } from '../../components/ui'
import { deleteNotice, listMentorNotices, listMentorStudents, publishNotice } from '../../data/api'
import { formatShortDate } from '../../data/exams'
import type { MentorStudent, StoredAnnouncement } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { ExampleNotice } from '../aluno/ExampleNotice'

const ALL = 'todos'

export function MentorMuralPage() {
  const state = useAsync(() => Promise.all([listMentorNotices(), listMentorStudents()]))
  return (
    <div className="home">
      <PageHeader title="Mural" description="Avisos para todos os alunos ou para um aluno só." meta={<ExampleNotice />} />
      {state.status === 'loading' && <Skeleton shape="block" height="22rem" />}
      {state.status === 'error' && <ErrorState onRetry={state.reload} />}
      {state.status === 'success' && <Mural initial={state.data[0]} students={state.data[1]} />}
    </div>
  )
}

function Mural({ initial, students }: { initial: StoredAnnouncement[]; students: MentorStudent[] }) {
  const [notices, setNotices] = useState(initial)
  const [params] = useSearchParams()
  const preset = params.get('aluno')
  const [audience, setAudience] = useState<string>(preset && students.some((s) => s.id === preset) ? preset : ALL)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [removing, setRemoving] = useState<StoredAnnouncement | null>(null)

  const nameOf = (id: string | null) => (id ? students.find((s) => s.id === id)?.name ?? 'Aluno' : null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (title.trim().length < 3) next.title = 'Escreva um título curto. Ex.: Conversa de dúvidas na sexta.'
    if (body.trim().length < 5) next.body = 'Escreva a mensagem do aviso.'
    setErrors(next)
    if (next.title || next.body) return
    setSaving(true)
    try {
      const notice = await publishNotice(audience === ALL ? null : audience, title.trim(), body.trim())
      setNotices((list) => [notice, ...list])
      setMessage(audience === ALL ? `Aviso publicado para todos os ${students.length} alunos.` : `Aviso publicado só para ${nameOf(audience)}.`)
      setTitle('')
      setBody('')
    } catch {
      setErrors({ title: 'Não foi possível publicar agora. Tente de novo.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mural-mentor">
      <Card as="section" className="mural-mentor__form">
        <form onSubmit={submit} noValidate className="goal-form">
          <CardHeader title="Novo aviso" description="O aluno vê no mural e recebe o número de avisos novos no sino." level={2} />
          <Field label="Para quem">
            <Select
              value={audience}
              onChange={(v) => {
                setMessage(null)
                setAudience(v)
              }}
              options={[
                { value: ALL, label: 'Todos os alunos', description: `${students.length} alunos` },
                ...students.map((s) => ({ value: s.id, label: s.name, description: 'Só este aluno' })),
              ]}
            />
          </Field>
          <Field label="Título" error={errors.title}>
            <TextInput value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Ex.: Simulado no sábado" />
          </Field>
          <Field label="Mensagem" error={errors.body} hint="Seja direto: o que, quando e o que o aluno precisa fazer.">
            <Textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} maxLength={600} />
          </Field>
          {message && (
            <p className="builder-publish__msg builder-publish__msg--ok" role="status">
              {message}
            </p>
          )}
          <div className="rules-form__actions">
            <Button type="submit" iconLeft={<Send />} loading={saving}>
              Publicar aviso
            </Button>
          </div>
        </form>
      </Card>

      <section className="mural-mentor__history" aria-labelledby="historico-avisos">
        <h2 id="historico-avisos" className="home2__h2">
          Avisos publicados
        </h2>
        {notices.length === 0 ? (
          <EmptyState size="compact" icon={<Megaphone />} title="Nenhum aviso ainda" description="Os avisos que você publicar aparecem aqui." />
        ) : (
          <ol className="notice-list">
            {notices.map((n) => {
              const editable = !n.id.startsWith('exemplo-')
              return (
                <li key={n.id} className="notice-row">
                  <div className="notice-row__tags">
                    {n.kind === 'planejamento' ? (
                      <Badge tone="info" icon={<CalendarClock aria-hidden="true" />}>
                        Automático: planejamento
                      </Badge>
                    ) : (
                      <Badge tone="neutral" icon={<Megaphone aria-hidden="true" />}>
                        Aviso
                      </Badge>
                    )}
                    <Badge tone="neutral" icon={n.studentId ? <UserRound aria-hidden="true" /> : <Users aria-hidden="true" />}>
                      {n.studentId ? nameOf(n.studentId) : 'Todos'}
                    </Badge>
                    <span className="notice-row__date">{formatShortDate(n.publishedOn)}</span>
                  </div>
                  <h3 className="notice-row__title">{n.title}</h3>
                  <p className="notice-row__body">{n.body}</p>
                  {editable && (
                    <IconButton className="notice-row__delete" size="sm" label={`Excluir aviso ${n.title}`} icon={<Trash2 />} onClick={() => setRemoving(n)} />
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </section>

      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title="Excluir este aviso?"
        description={removing ? `“${removing.title}” some do mural ${removing.studentId ? 'do aluno' : 'de todos os alunos'}.` : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRemoving(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              iconLeft={<Trash2 />}
              onClick={async () => {
                if (!removing) return
                await deleteNotice(removing.id)
                setRemoving(null)
                setNotices((list) => list.filter((x) => x.id !== removing.id))
                setMessage('Aviso excluído.')
              }}
            >
              Excluir
            </Button>
          </>
        }
      />
    </div>
  )
}
