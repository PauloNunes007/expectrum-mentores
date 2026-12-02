/** Editar nome, matéria/assunto, fonte e orientações da lista (e arquivar). */
import { useState, type FormEvent } from 'react'
import { Archive, RotateCcw } from 'lucide-react'
import { Button, Dialog, Field, Select, TextInput, Textarea } from '../../../components/ui'
import { setListArchived, updateExerciseList } from '../../../data/api'
import type { CatalogSubject, ListEditorData } from '../../../data/types'
import { CatalogFields, catalogErrors, catalogNames, resolveCatalog } from './CatalogFields'

interface Props {
  open: boolean
  data: ListEditorData
  catalog: CatalogSubject[]
  onClose: () => void
  onDone: (message: string) => void
}

export function EditListDialog({ open, data, catalog, onClose, onDone }: Props) {
  const l = data.list
  const [title, setTitle] = useState(l.title)
  const [where, setWhere] = useState(catalogNames(catalog, l.subjectId, l.topicId))
  const [materialId, setMaterialId] = useState(l.sourceMaterialId ?? '')
  const [sourceNote, setSourceNote] = useState(l.sourceNote ?? '')
  const [instructions, setInstructions] = useState(l.instructions)
  const [errors, setErrors] = useState<{ title?: string; subject?: string; topic?: string; form?: string }>({})
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { ...catalogErrors(catalog, where), title: title.trim().length < 3 ? 'O nome precisa ter pelo menos 3 letras.' : undefined }
    setErrors(next)
    if (next.title || next.subject || next.topic) return
    setSaving(true)
    try {
      const { subjectId, topicId } = resolveCatalog(catalog, where)
      await updateExerciseList(l.id, { title, subjectId, topicId, instructions, sourceMaterialId: materialId || null, sourceNote: sourceNote || null })
      onDone('Dados da lista salvos.')
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Não foi possível salvar. Tente de novo.' })
    } finally {
      setSaving(false)
    }
  }

  const toggleArchive = async () => {
    setSaving(true)
    try {
      await setListArchived(l.id, !l.archived)
      onDone(l.archived ? 'Lista reativada.' : 'Lista arquivada. Ela sai da lista principal, mas o histórico dos alunos continua.')
    } catch {
      setErrors({ form: 'Não foi possível arquivar agora. Tente de novo.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Dados da lista" size="lg">
      <form className="goal-form" onSubmit={submit} noValidate>
        <Field label="Nome da lista" error={errors.title}>
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
        </Field>
        <CatalogFields catalog={catalog} value={where} onChange={setWhere} errors={errors} topicHint="Assunto principal da lista. Cada questão pode ter o seu." />
        <div className="goal-form__row">
          <Field label="Material da biblioteca" optional>
            <Select options={[{ value: '', label: 'Nenhum' }, ...data.materials.map((m) => ({ value: m.id, label: m.title }))]} value={materialId} onChange={setMaterialId} />
          </Field>
          <Field label="Onde estão as questões" optional>
            <TextInput value={sourceNote} onChange={(e) => setSourceNote(e.target.value)} maxLength={160} placeholder="Ex.: Apostila 2, págs. 120 a 124" />
          </Field>
        </div>
        <Field label="Orientações para o aluno" optional>
          <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={1000} rows={3} />
        </Field>
        {errors.form && (
          <p className="field__error" role="alert">
            {errors.form}
          </p>
        )}
        <div className="dialog__footer dialog__footer--split">
          <Button variant="ghost" iconLeft={l.archived ? <RotateCcw /> : <Archive />} onClick={toggleArchive} disabled={saving}>
            {l.archived ? 'Reativar lista' : 'Arquivar lista'}
          </Button>
          <span className="dialog__footer-spacer" />
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Salvar
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
