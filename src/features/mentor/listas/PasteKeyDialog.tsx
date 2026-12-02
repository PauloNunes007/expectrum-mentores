/**
 * Colar o gabarito inteiro ("1A 2C 3D…"). Mostra o que foi entendido ANTES de gravar:
 * nada é associado sem o mentor ver. O que não deu para entender aparece como aviso.
 */
import { useMemo, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button, Dialog, Field, Textarea } from '../../../components/ui'
import { applyAnswerKey } from '../../../data/api'
import { parseAnswerKey } from '../../../data/lists'
import type { ListQuestion } from '../../../data/types'

interface Props {
  open: boolean
  questions: ListQuestion[]
  onClose: () => void
  onDone: (message: string) => void
}

export function PasteKeyDialog({ open, questions, onClose, onDone }: Props) {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()

  // A maioria das listas tem um só tipo; usa o da primeira questão para validar as letras.
  const first = questions[0]
  const parsed = useMemo(() => parseAnswerKey(text, first?.kind ?? 'multipla', first?.altCount ?? 5, Number(first?.label) || 1), [text, first])
  const byLabel = new Map(questions.map((q) => [q.label, q]))
  const known = parsed.entries.filter((e) => byLabel.has(e.label))
  const unknown = parsed.entries.filter((e) => !byLabel.has(e.label))
  const changes = known.filter((e) => {
    const q = byLabel.get(e.label)!
    return q.answer !== e.answer || q.annulled !== e.annulled
  })
  const overwrites = changes.filter((e) => byLabel.get(e.label)!.answer)

  const apply = async () => {
    setSaving(true)
    setError(undefined)
    try {
      const recorrected = await applyAnswerKey(questions, changes)
      setText('')
      onDone(
        `Gabarito aplicado em ${changes.length} ${changes.length === 1 ? 'questão' : 'questões'}.` +
          (recorrected ? ` ${recorrected === 1 ? '1 resposta foi recorrigida' : `${recorrected} respostas foram recorrigidas`}.` : ''),
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível gravar. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Colar gabarito" description="Copie o gabarito do livro, da apostila ou do PDF e cole aqui. Você confere antes de gravar." size="lg">
      <div className="goal-form">
        <Field label="Gabarito" hint="Formatos aceitos: “1A 2C 3D”, “1-A, 2-C”, “01) B” ou só as letras em sequência (“ACDBE”). Use X para anulada.">
          <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="1A 2C 3D 4B 5E…" />
        </Field>

        {text.trim() && (
          <div className="key-preview" aria-live="polite">
            <p className="key-preview__summary">
              Entendi {parsed.entries.length} {parsed.entries.length === 1 ? 'resposta' : 'respostas'}
              {changes.length !== known.length && ` (${known.length - changes.length} já estavam assim)`}.
            </p>
            {known.length > 0 && (
              <ol className="key-preview__grid">
                {known.map((e) => {
                  const q = byLabel.get(e.label)!
                  const changed = q.answer !== e.answer || q.annulled !== e.annulled
                  return (
                    <li key={e.label} data-changed={changed || undefined} data-overwrite={(changed && !!q.answer) || undefined}>
                      <span className="key-preview__num">{e.label}</span>
                      <strong>{e.annulled ? 'Anulada' : e.answer}</strong>
                      {changed && q.answer && <span className="key-preview__was">era {q.answer}</span>}
                    </li>
                  )
                })}
              </ol>
            )}
            {(parsed.problems.length > 0 || unknown.length > 0 || overwrites.length > 0) && (
              <ul className="key-preview__problems">
                {overwrites.length > 0 && (
                  <li>
                    <AlertTriangle aria-hidden="true" />
                    {overwrites.length === 1 ? 'Uma questão já tinha gabarito e vai mudar' : `${overwrites.length} questões já tinham gabarito e vão mudar`} (marcadas acima).
                  </li>
                )}
                {unknown.length > 0 && (
                  <li>
                    <AlertTriangle aria-hidden="true" />
                    A lista não tem {unknown.length === 1 ? 'a questão' : 'as questões'} {unknown.map((e) => e.label).join(', ')}. Essas respostas serão ignoradas.
                  </li>
                )}
                {parsed.problems.map((p) => (
                  <li key={p}>
                    <AlertTriangle aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog__footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={apply} loading={saving} disabled={changes.length === 0}>
            {changes.length ? `Gravar ${changes.length} ${changes.length === 1 ? 'resposta' : 'respostas'}` : 'Nada para gravar'}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
