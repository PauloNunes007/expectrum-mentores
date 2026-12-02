/** Liga várias questões ao mesmo assunto de uma vez (ex.: "da 1 à 10: Constante de equilíbrio"). */
import { useState } from 'react'
import { Button, Dialog, NumberStepper } from '../../../components/ui'
import { setQuestionsTopic } from '../../../data/api'
import type { CatalogSubject, ListQuestion } from '../../../data/types'
import { CatalogFields, catalogErrors, resolveCatalog, type CatalogValue } from './CatalogFields'

interface Props {
  open: boolean
  questions: ListQuestion[]
  catalog: CatalogSubject[]
  onClose: () => void
  onDone: (message: string) => void
}

export function BlockTopicDialog({ open, questions, catalog, onClose, onDone }: Props) {
  const nums = questions.map((q) => Number(q.label)).filter(Number.isFinite)
  const min = nums.length ? Math.min(...nums) : 1
  const max = nums.length ? Math.max(...nums) : 1
  const [from, setFrom] = useState(min)
  const [to, setTo] = useState(max)
  const [where, setWhere] = useState<CatalogValue>({ subject: '', topic: '' })
  const [errors, setErrors] = useState<{ subject?: string; topic?: string; form?: string }>({})
  const [saving, setSaving] = useState(false)

  const selected = questions.filter((q) => Number(q.label) >= Math.min(from, to) && Number(q.label) <= Math.max(from, to))

  const save = async () => {
    const e = catalogErrors(catalog, where)
    if (!where.subject.trim()) e.subject = 'Escolha a matéria.'
    setErrors(e)
    if (e.subject || e.topic) return
    const { subjectId, topicId, topic, subject } = resolveCatalog(catalog, where)
    setSaving(true)
    try {
      await setQuestionsTopic(selected.map((q) => q.id), subjectId, topicId)
      onDone(`Questões ${Math.min(from, to)} a ${Math.max(from, to)} ligadas a ${topic?.name ?? subject?.name}.`)
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Não foi possível salvar. Tente de novo.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Assunto em bloco" description="Útil quando a lista mistura assuntos. Cada questão entra na análise pelo assunto dela.">
      <div className="goal-form">
        <div className="goal-form__row">
          <NumberStepper label="Da questão" value={from} onChange={setFrom} min={min} max={max} unit={() => ''} />
          <NumberStepper label="Até a questão" value={to} onChange={setTo} min={min} max={max} unit={() => ''} />
        </div>
        <p className="field__hint">
          {selected.length} {selected.length === 1 ? 'questão selecionada' : 'questões selecionadas'}.
        </p>
        <CatalogFields catalog={catalog} value={where} onChange={setWhere} errors={errors} />
        {errors.form && (
          <p className="field__error" role="alert">
            {errors.form}
          </p>
        )}
        <div className="dialog__footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={save} loading={saving} disabled={!selected.length}>
            Aplicar
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
