/**
 * Novo material: link (recomendado) ou PDF com limite de tamanho.
 * Já permite escolher para quais alunos enviar.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FileUp, Link2 } from 'lucide-react'
import { Autocomplete, Button, ChoiceCard, Dialog, Field, TextInput, Textarea } from '../../components/ui'
import { createMaterial, PDF_LIMIT_MB } from '../../data/api'
import type { MentorStudent } from '../../data/types'
import { StudentPicker } from './StudentPicker'

const SUBJECTS = ['Matemática', 'Física', 'Química', 'Biologia', 'Português', 'Literatura', 'Redação', 'História', 'Geografia', 'Filosofia', 'Sociologia', 'Inglês', 'Geral']

interface Props {
  open: boolean
  students: MentorStudent[]
  onClose: () => void
  onCreated: (message: string) => void
}

type Errors = Partial<Record<'title' | 'subject' | 'url' | 'file', string>>

export function NewMaterialDialog({ open, students, onClose, onCreated }: Props) {
  const [kind, setKind] = useState<'link' | 'pdf'>('link')
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [url, setUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [note, setNote] = useState('')
  const [to, setTo] = useState<string[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setKind('link')
    setTitle('')
    setSubject('')
    setUrl('')
    setFile(null)
    setNote('')
    setTo([])
    setErrors({})
    setSaving(false)
  }, [open])

  const pickFile = (f: File | undefined) => {
    setErrors((e) => ({ ...e, file: undefined }))
    if (!f) return
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setFile(null)
      return setErrors((e) => ({ ...e, file: 'Envie um arquivo em PDF.' }))
    }
    if (f.size > PDF_LIMIT_MB * 1024 * 1024) {
      setFile(null)
      return setErrors((e) => ({
        ...e,
        file: `Esse PDF tem ${(f.size / 1024 / 1024).toFixed(1).replace('.', ',')} MB. O limite é ${PDF_LIMIT_MB} MB. Para arquivos grandes, prefira colar um link do Google Drive.`,
      }))
    }
    setFile(f)
    if (!title) setTitle(f.name.replace(/\.pdf$/i, ''))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (title.trim().length < 3) next.title = 'Dê um título que o aluno reconheça. Ex.: Lista de funções.'
    if (subject.trim().length < 2) next.subject = 'Informe a matéria.'
    if (kind === 'link' && !/^https?:\/\/\S+\.\S+/.test(url.trim())) next.url = 'Cole um link completo, começando com https://'
    if (kind === 'pdf' && !file) next.file = next.file ?? 'Escolha o arquivo PDF.'
    setErrors(next)
    if (Object.keys(next).length) return
    setSaving(true)
    try {
      await createMaterial(
        {
          title: title.trim(),
          subject: subject.trim(),
          kind,
          url: kind === 'link' ? url.trim() : '',
          sizeKb: file ? Math.round(file.size / 1024) : undefined,
          note: note.trim() || undefined,
        },
        to,
        kind === 'pdf' ? (file ?? undefined) : undefined,
      )
      onCreated(to.length ? `Material salvo e enviado para ${to.length} aluno${to.length > 1 ? 's' : ''}.` : 'Material salvo na biblioteca.')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível salvar agora. Tente de novo.'
      setErrors(kind === 'pdf' && msg.includes('PDF') ? { file: msg } : { title: msg })
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Novo material" description="Prefira links: eles não ocupam o armazenamento gratuito.">
      <form className="goal-form" onSubmit={submit} noValidate>
        <fieldset className="goal-form__kind">
          <legend className="field__label">Tipo</legend>
          <ChoiceCard type="radio" name="tipo-material" title="Link" description="Drive, YouTube, site" checked={kind === 'link'} onChange={() => setKind('link')} aside={<Link2 className="material-kind-icon" aria-hidden="true" />} />
          <ChoiceCard type="radio" name="tipo-material" title="PDF" description={`Até ${PDF_LIMIT_MB} MB`} checked={kind === 'pdf'} onChange={() => setKind('pdf')} aside={<FileUp className="material-kind-icon" aria-hidden="true" />} />
        </fieldset>

        {kind === 'link' ? (
          <Field label="Link" error={errors.url} hint="Confira se o link está aberto para quem tem o endereço.">
            <TextInput type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://drive.google.com/…" />
          </Field>
        ) : (
          <div className="file-pick">
            <p className="field__label">Arquivo PDF</p>
            <input ref={fileRef} type="file" accept="application/pdf,.pdf" className="sr-only" id="arquivo-pdf" onChange={(e) => pickFile(e.target.files?.[0])} />
            <Button variant="secondary" iconLeft={<FileUp />} onClick={() => fileRef.current?.click()}>
              {file ? 'Trocar arquivo' : 'Escolher PDF'}
            </Button>
            {file && (
              <p className="file-pick__name">
                {file.name} · {(file.size / 1024 / 1024).toFixed(1).replace('.', ',')} MB
              </p>
            )}
            {errors.file ? (
              <p className="field__error" role="alert">
                {errors.file}
              </p>
            ) : (
              <p className="field__hint">O arquivo fica guardado com segurança: só os alunos que você escolher conseguem abrir.</p>
            )}
          </div>
        )}

        <Field label="Título" error={errors.title}>
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Lista de funções" maxLength={80} />
        </Field>
        <Field label="Matéria" error={errors.subject}>
          <Autocomplete value={subject} onChange={setSubject} suggestions={SUBJECTS} placeholder="Ex.: Matemática" maxLength={40} />
        </Field>
        <Field label="Recado para o aluno" optional hint="Aparece junto do material. Ex.: faça antes da meta de quinta.">
          <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={160} />
        </Field>

        <StudentPicker students={students} selected={to} onChange={setTo} />

        <div className="dialog__footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {to.length ? `Salvar e enviar (${to.length})` : 'Salvar na biblioteca'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
