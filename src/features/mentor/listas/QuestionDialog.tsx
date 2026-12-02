/**
 * Criar ou editar uma questão da lista: enunciado (com fórmulas), imagens,
 * alternativas, gabarito, assunto, dificuldade, fonte e observação.
 * Tudo além do gabarito é opcional: a questão pode ser só "número + resposta".
 */
import { useRef, useState, type FormEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Button, ChoiceCard, Dialog, Field, IconButton, LetterPicker, Select, TextInput, Textarea } from '../../../components/ui'
import { MathText } from '../../../components/ui/MathText'
import { addQuestionToList, setAnswer, updateQuestion, uploadQuestionImage } from '../../../data/api'
import { lettersFor } from '../../../data/lists'
import type { Alternative, CatalogSubject, ExerciseList, ListQuestion } from '../../../data/types'
import { CatalogFields, catalogErrors, catalogNames, resolveCatalog } from './CatalogFields'
import { KIND_OPTIONS, parseKind } from './NewListDialog'

interface Props {
  open: boolean
  /** null = nova questão no fim da lista */
  question: ListQuestion | null
  list: ExerciseList
  locked: boolean
  catalog: CatalogSubject[]
  nextLabel: string
  nextPosition: number
  onClose: () => void
  onDone: (message: string) => void
}

const DIFFICULTY_OPTIONS = [
  { value: '', label: 'Não informada' },
  { value: '1', label: 'Fácil' },
  { value: '2', label: 'Média' },
  { value: '3', label: 'Difícil' },
]

export function QuestionDialog({ open, question: q, list, locked, catalog, nextLabel, nextPosition, onClose, onDone }: Props) {
  const [kind, setKind] = useState(q ? (q.kind === 'certo_errado' ? 'certo_errado' : `multipla-${q.altCount === 4 ? 4 : 5}`) : 'multipla-5')
  const [statement, setStatement] = useState(q?.statement ?? '')
  const [alts, setAlts] = useState<Record<string, string>>(Object.fromEntries((q?.alternatives ?? []).map((a) => [a.letter, a.text])))
  const [images, setImages] = useState<Array<{ path: string; url: string }>>(q ? q.imagePaths.map((p, i) => ({ path: p, url: q.imageUrls[i] })) : [])
  const [answer, setAnswerLocal] = useState<string | null>(q?.answer ?? null)
  const [annulled, setAnnulled] = useState(q?.annulled ?? false)
  const [where, setWhere] = useState(catalogNames(catalog, q ? q.subjectId : list.subjectId, q ? q.topicId : list.topicId))
  const [difficulty, setDifficulty] = useState(q?.difficulty ? String(q.difficulty) : '')
  const [source, setSource] = useState(q?.source ?? '')
  const [notes, setNotes] = useState(q?.notes ?? '')
  const [errors, setErrors] = useState<{ subject?: string; topic?: string; image?: string; form?: string }>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const { kind: qKind, altCount } = parseKind(kind)
  const letters = lettersFor(qKind, altCount)
  // Questão já respondida não muda de tipo (o banco também impede).
  const shapeLocked = locked && !!q

  const addImage = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    setErrors((e) => ({ ...e, image: undefined }))
    try {
      const img = await uploadQuestionImage(file)
      setImages((list) => [...list, img])
    } catch (e) {
      setErrors((x) => ({ ...x, image: e instanceof Error ? e.message : 'Não foi possível enviar a imagem.' }))
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = catalogErrors(catalog, where)
    setErrors(next)
    if (next.subject || next.topic) return
    const { subjectId, topicId } = resolveCatalog(catalog, where)
    const alternatives: Alternative[] = qKind === 'multipla' ? letters.map((l) => ({ letter: l, text: alts[l] ?? '' })) : []
    const input = {
      kind: qKind,
      altCount,
      statement,
      alternatives,
      imagePaths: images.map((i) => i.path),
      subjectId,
      topicId,
      difficulty: difficulty ? (Number(difficulty) as 1 | 2 | 3) : null,
      source,
      notes,
    }
    const validAnswer = answer && letters.includes(answer) ? answer : null
    setSaving(true)
    try {
      if (q) {
        await updateQuestion(q.id, input)
        let recorrected = 0
        if (validAnswer !== q.answer || annulled !== q.annulled) recorrected = await setAnswer(q.id, validAnswer, annulled)
        onDone(`Questão ${q.label} salva.${recorrected ? ` ${recorrected === 1 ? '1 resposta foi recorrigida' : `${recorrected} respostas foram recorrigidas`}.` : ''}`)
      } else {
        const id = await addQuestionToList(list.id, input, nextLabel, nextPosition, annulled ? null : validAnswer)
        if (annulled) await setAnswer(id, validAnswer, true)
        onDone(`Questão ${nextLabel} adicionada.`)
      }
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Não foi possível salvar. Tente de novo.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={q ? `Questão ${q.label}` : `Nova questão (${nextLabel})`} size="lg">
      <form className="goal-form" onSubmit={submit} noValidate>
        <Field label="Tipo" hint={shapeLocked ? 'Já foi respondida: o tipo não muda mais.' : undefined}>
          <Select options={KIND_OPTIONS} value={kind} onChange={setKind} disabled={shapeLocked} />
        </Field>

        <Field label="Enunciado" optional hint="Fórmulas entre cifrões: $K_c = \frac{[C]^2}{[A][B]}$. Para escrever dinheiro, use \$ (ex.: R\$ 10).">
          <Textarea value={statement} onChange={(e) => setStatement(e.target.value)} maxLength={6000} rows={5} />
        </Field>
        {statement.includes('$') && (
          <div className="q-preview">
            <p className="q-preview__label">Prévia</p>
            <MathText text={statement} />
          </div>
        )}

        <div className="q-images">
          <p className="field__label">
            Imagens <span className="field__optional">(opcional)</span>
          </p>
          {images.length > 0 && (
            <ul className="q-images__list">
              {images.map((img, i) => (
                <li key={img.path}>
                  {img.url ? <img src={img.url} alt={`Imagem ${i + 1} da questão`} /> : <span className="q-images__missing">Imagem {i + 1}</span>}
                  <IconButton size="sm" icon={<X />} label={`Remover imagem ${i + 1}`} onClick={() => setImages((l) => l.filter((x) => x.path !== img.path))} />
                </li>
              ))}
            </ul>
          )}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" id="q-image-input" onChange={(e) => addImage(e.target.files?.[0])} />
          <Button variant="secondary" size="sm" iconLeft={<ImagePlus />} loading={uploading} onClick={() => fileRef.current?.click()} disabled={images.length >= 6}>
            Adicionar imagem
          </Button>
          <p className="field__hint">Figuras, gráficos e tabelas. A imagem é reduzida antes de enviar.</p>
          {errors.image && (
            <p className="field__error" role="alert">
              {errors.image}
            </p>
          )}
        </div>

        {qKind === 'multipla' && (
          <fieldset className="q-alts">
            <legend className="field__label">
              Alternativas <span className="field__optional">(opcional: deixe em branco se estão no livro ou na imagem)</span>
            </legend>
            {letters.map((l) => (
              <label key={l} className="q-alts__row">
                <span className="q-alts__letter" aria-hidden="true">
                  {l}
                </span>
                <TextInput aria-label={`Alternativa ${l}`} value={alts[l] ?? ''} onChange={(e) => setAlts((a) => ({ ...a, [l]: e.target.value }))} maxLength={600} />
              </label>
            ))}
          </fieldset>
        )}

        <div className="q-key">
          <p className="field__label" id="q-gabarito">
            Gabarito
          </p>
          <LetterPicker letters={letters} value={answer} onChange={setAnswerLocal} allowClear label="Gabarito da questão" />
          <ChoiceCard title="Questão anulada" description="Não conta como acerto nem erro para ninguém." checked={annulled} onChange={(e) => setAnnulled(e.target.checked)} />
        </div>

        <CatalogFields catalog={catalog} value={where} onChange={setWhere} errors={errors} />
        <div className="goal-form__row">
          <Field label="Dificuldade" optional>
            <Select options={DIFFICULTY_OPTIONS} value={difficulty} onChange={setDifficulty} />
          </Field>
          <Field label="Fonte" optional>
            <TextInput value={source} onChange={(e) => setSource(e.target.value)} maxLength={80} placeholder="Ex.: Fuvest 2023" />
          </Field>
        </div>
        <Field label="Observação" optional hint="O aluno também vê esta observação.">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={2} />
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
          <Button type="submit" loading={saving} disabled={uploading}>
            {q ? 'Salvar questão' : 'Adicionar questão'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
