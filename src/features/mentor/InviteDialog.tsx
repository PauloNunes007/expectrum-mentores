/**
 * Convidar aluno (dados reais do Supabase): gera link e código,
 * copia com um toque e lista convites pendentes e usados.
 */
import { useCallback, useEffect, useState } from 'react'
import { Check, Copy, Link2, Plus } from 'lucide-react'
import { Badge, Button, Dialog, Skeleton } from '../../components/ui'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../auth/AuthProvider'
import { formatShortDate } from '../../data/exams'

interface InviteRow {
  id: string
  code: string
  created_at: string
  expires_at: string
  used_at: string | null
  student: { full_name: string } | null
}

const linkFor = (code: string) => `${window.location.origin}/convite/${code}`

export function InviteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile } = useAuth()
  const [invites, setInvites] = useState<InviteRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    const { data, error: err } = await supabase
      .from('invites')
      .select('id, code, created_at, expires_at, used_at, student:profiles!invites_used_by_fkey(full_name)')
      .order('created_at', { ascending: false })
      .limit(20)
    if (err) return setError('Não foi possível carregar os convites. Tente de novo.')
    setInvites(data as unknown as InviteRow[])
  }, [])

  useEffect(() => {
    if (open) void load()
  }, [open, load])

  const create = async () => {
    if (!profile) return
    setCreating(true)
    setError(null)
    const { error: err } = await supabase.from('invites').insert({ mentor_id: profile.id })
    setCreating(false)
    if (err) return setError('Não foi possível gerar o convite. Tente de novo.')
    await load()
  }

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      setError('Não foi possível copiar. Selecione o texto e copie manualmente.')
    }
  }

  const now = new Date().toISOString()
  const pending = invites?.filter((i) => !i.used_at && i.expires_at > now) ?? []
  const used = invites?.filter((i) => i.used_at) ?? []

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Convidar aluno"
      description="Cada convite vale para um aluno e expira em 30 dias. Envie o link pelo WhatsApp ou e-mail."
    >
      <div className="invites">
        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        <Button iconLeft={<Plus />} loading={creating} onClick={create}>
          Gerar novo convite
        </Button>

        {invites === null && !error && <Skeleton shape="block" height="6rem" />}

        {pending.length > 0 && (
          <section className="invites__group" aria-label="Convites pendentes">
            <p className="field__label">Aguardando o aluno</p>
            <ul className="invites__list">
              {pending.map((i) => (
                <li key={i.id} className="invite-row">
                  <div className="invite-row__main">
                    <span className="invite-row__code tabular">{i.code}</span>
                    <span className="invite-row__meta">expira em {formatShortDate(i.expires_at.slice(0, 10))}</span>
                  </div>
                  <div className="invite-row__actions">
                    <Button size="sm" variant="secondary" iconLeft={copied === i.id + 'l' ? <Check /> : <Link2 />} onClick={() => copy(linkFor(i.code), i.id + 'l')}>
                      {copied === i.id + 'l' ? 'Link copiado' : 'Copiar link'}
                    </Button>
                    <Button size="sm" variant="ghost" iconLeft={copied === i.id + 'c' ? <Check /> : <Copy />} onClick={() => copy(i.code, i.id + 'c')}>
                      {copied === i.id + 'c' ? 'Copiado' : 'Código'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {invites !== null && pending.length === 0 && <p className="field__hint">Nenhum convite pendente. Gere um para enviar ao próximo aluno.</p>}

        {used.length > 0 && (
          <section className="invites__group" aria-label="Convites usados">
            <p className="field__label">Já usados</p>
            <ul className="invites__list">
              {used.map((i) => (
                <li key={i.id} className="invite-row invite-row--used">
                  <span className="invite-row__code tabular">{i.code}</span>
                  <Badge tone="success" icon={<Check aria-hidden="true" />}>
                    {i.student?.full_name ?? 'Aluno'} · {formatShortDate((i.used_at ?? '').slice(0, 10))}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Dialog>
  )
}
