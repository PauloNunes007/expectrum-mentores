/**
 * Criar uma lista. Duas formas:
 *  - "Do livro, apostila ou PDF": só número e gabarito de cada questão (rápido de montar);
 *  - "Digitadas aqui": o mentor escreve enunciado e alternativas no editor.
 */
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, ChoiceCard, Dialog, Field, NumberStepper, Select, TextInput, Textarea } from '../../../components/ui'
import { addKeyOnlyQuestions, createExerciseList } from '../../../data/api'
import type { CatalogSubject, QuestionKind } from '../../../data/types'
import { CatalogFields, catalogErrors, resolveCatalog, type CatalogValue } from './CatalogFields'

interface Props {
  open: boolean
  catalog: CatalogSubject[]
  materials: Array<{ id: string; title: string }>
  onClose: () => void
}

export const KIND_OPTIONS = [
  { value: 'multipla-5', label: 'Múltipla escolha (A a E)' },
  { value: 'multipla-4', label: 'Múltipla escolha (A a D)' },
  { value: 'certo_errado', label: 'Certo ou errado (C ou E)' },
]
export const parseKind = (v: string): { kind: QuestionKind; altCount: number } =>
  v === 'certo_errado' ? { kind: 'certo_errado', altCount: 2 } : { kind: 'multipla', altCount: Number(v.split('-')[1]) }

export function NewListDialog({ open, catalog, materials, onClose }: Props) {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [where, setWhere] = useState<CatalogValue>({ subject: '', topic: '' })
  const [mode, setMode] = useState<'gabarito' | 'digitada'>('gabarito')
  const [count, setCount] = useState(20)
  const [kind, setKind] = useState('multipla-5')
  const [materialId, setMaterialId] = useState('')
  const [sourceNote, setSourceNote] = useState('')
  const [instructions, setInstructions] = useState('')
  const [errors, setErrors] = useState<{ title?: string; subject?: string; topic?: string; form?: string }>({})
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { ...catalogErrors(catalog, where), title: title.trim().length < 3 ? 'Dê um nome à lista. Ex.: Lista 04 — Equilíbrio químico.' : undefined }
    setErrors(next)
    if (next.title || next.subject || next.topic) return
    const { subjectId, topicId } = resolveCatalog(catalog, where)
    setSaving(true)
    try {
      const id = await createExerciseList({
        title,
        subjectId,
        topicId,
        instructions,
        sourceMaterialId: materialId || null,
        sourceNote: sourceNote || null,
      })
      if (mode === 'gabarito') {
        await addKeyOnlyQuestions(
          { id, title, subjectId, topicId, instructions, sourceMaterialId: null, sourceNote: null, createdAt: '', archived: false },
          { count, ...parseKind(kind), firstLabel: 1, firstPosition: 1 },
        )
      }
      navigate(`/mentor/atividades/listas/${id}`, { state: { justCreated: mode } })
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Não foi possível criar a lista. Tente de novo.' })
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Nova lista" description="Depois de criar, você confere as questões e o gabarito antes de enviar." size="lg">
      <form className="goal-form" onSubmit={submit} noValidate>
        <Field label="Nome da lista" error={errors.title}>
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Ex.: Lista 04 — Equilíbrio químico" />
        </Field>
        <CatalogFields catalog={catalog} value={where} onChange={setWhere} errors={errors} topicHint="Vale para todas as questões; dá para mudar questão por questão depois." />

        <fieldset className="goal-form__kind">
          <legend className="field__label">De onde vêm as questões?</legend>
          <ChoiceCard type="radio" name="modo-lista" title="Livro, apostila ou PDF" description="Você cadastra só o gabarito" checked={mode === 'gabarito'} onChange={() => setMode('gabarito')} />
          <ChoiceCard type="radio" name="modo-lista" title="Digitadas aqui" description="Enunciado e alternativas na plataforma" checked={mode === 'digitada'} onChange={() => setMode('digitada')} />
        </fieldset>

        {mode === 'gabarito' && (
          <>
            <div className="goal-form__row">
              <NumberStepper label="Quantidade de questões" value={count} onChange={setCount} min={1} max={200} unit={() => ''} />
              <Field label="Tipo das questões">
                <Select options={KIND_OPTIONS} value={kind} onChange={setKind} />
              </Field>
            </div>
            <div className="goal-form__row">
              <Field label="Material da biblioteca" optional hint="O aluno abre direto da lista.">
                <Select
                  options={[{ value: '', label: 'Nenhum' }, ...materials.map((m) => ({ value: m.id, label: m.title }))]}
                  value={materialId}
                  onChange={setMaterialId}
                />
              </Field>
              <Field label="Onde estão as questões" optional>
                <TextInput value={sourceNote} onChange={(e) => setSourceNote(e.target.value)} maxLength={160} placeholder="Ex.: Apostila 2, págs. 120 a 124" />
              </Field>
            </div>
          </>
        )}

        <Field label="Orientações para o aluno" optional>
          <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={1000} rows={3} placeholder="Ex.: Revise a teoria antes. Faça sem consulta e marque o tempo." />
        </Field>

        {errors.form && (
          <p className="field__error" role="alert">
            {errors.form}
          </p>
        )}
        <div className="dialog__footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Criar lista
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
