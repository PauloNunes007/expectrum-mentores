/**
 * Janela para criar ou editar uma meta da semana.
 * Fechada: o mentor define o tema. Flexível: só matéria e quantidade.
 */
import { useEffect, useState, type FormEvent } from 'react'
import { Autocomplete, Button, ChoiceCard, Dialog, Field, NumberStepper, Select, TextInput } from '../../components/ui'
import { DAY_LONG, formatMinutes } from '../../data/goals'
import type { GoalUnit, WeeklyGoal } from '../../data/types'

const SUBJECTS = ['Matemática', 'Física', 'Química', 'Biologia', 'Português', 'Literatura', 'Redação', 'História', 'Geografia', 'Filosofia', 'Sociologia', 'Inglês', 'Espanhol', 'Revisão', 'Simulado']

const UNIT_OPTIONS: Array<{ value: GoalUnit; label: string }> = [
  { value: 'questoes', label: 'Questões' },
  { value: 'blocos', label: 'Blocos de estudo' },
  { value: 'paginas', label: 'Páginas' },
  { value: 'redacoes', label: 'Redações' },
  { value: 'simulados', label: 'Simulados' },
]

const DAY_OPTIONS = [
  ...DAY_LONG.map((label, i) => ({ value: String(i), label })),
  { value: 'livre', label: 'Qualquer dia da semana', description: 'O aluno encaixa onde for melhor' },
]

export type GoalDraft = Omit<WeeklyGoal, 'id' | 'weekStart'>

interface Props {
  open: boolean
  /** Meta sendo editada (null = nova). */
  initial: GoalDraft | null
  /** Dia sugerido ao criar (vem do botão "Adicionar" do dia). */
  defaultDay: number | null
  onClose: () => void
  onSave: (goal: GoalDraft) => void
}

export function GoalFormDialog({ open, initial, defaultDay, onClose, onSave }: Props) {
  const [subject, setSubject] = useState('')
  const [kind, setKind] = useState<'fechada' | 'flexivel'>('fechada')
  const [topic, setTopic] = useState('')
  const [quantity, setQuantity] = useState(20)
  const [unit, setUnit] = useState<GoalUnit>('questoes')
  const [day, setDay] = useState<string>('0')
  const [minutes, setMinutes] = useState(60)
  const [errors, setErrors] = useState<{ subject?: string; topic?: string }>({})

  // Preenche ao abrir.
  useEffect(() => {
    if (!open) return
    setSubject(initial?.subject ?? '')
    setKind(initial?.kind ?? 'fechada')
    setTopic(initial?.topic ?? '')
    setQuantity(initial?.quantity ?? 20)
    setUnit(initial?.unit ?? 'questoes')
    const d = initial ? initial.day : defaultDay
    setDay(d === null ? 'livre' : String(d))
    setMinutes(initial?.estimatedMinutes ?? 60)
    setErrors({})
  }, [open, initial, defaultDay])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (subject.trim().length < 2) next.subject = 'Informe a matéria. Ex.: Matemática.'
    if (kind === 'fechada' && topic.trim().length < 2) next.topic = 'Na meta fechada, diga o tema. Ex.: Funções.'
    setErrors(next)
    if (next.subject || next.topic) return
    onSave({
      subject: subject.trim(),
      kind,
      topic: kind === 'fechada' ? topic.trim() : undefined,
      quantity,
      unit,
      day: day === 'livre' ? null : Number(day),
      estimatedMinutes: minutes,
    })
  }

  return (
    <Dialog open={open} onClose={onClose} title={initial ? 'Editar meta' : 'Nova meta'} description="O aluno vê a meta assim que você publicar a semana.">
      <form className="goal-form" onSubmit={submit} noValidate>
        <Field label="Matéria" error={errors.subject}>
          <Autocomplete value={subject} onChange={setSubject} suggestions={SUBJECTS} placeholder="Ex.: Matemática" maxLength={40} />
        </Field>

        <fieldset className="goal-form__kind">
          <legend className="field__label">Tipo de meta</legend>
          <ChoiceCard type="radio" name="tipo-meta" title="Fechada" description="Você define o tema" checked={kind === 'fechada'} onChange={() => setKind('fechada')} />
          <ChoiceCard type="radio" name="tipo-meta" title="Flexível" description="O aluno escolhe o tema" checked={kind === 'flexivel'} onChange={() => setKind('flexivel')} />
        </fieldset>

        {kind === 'fechada' && (
          <Field label="Tema" error={errors.topic}>
            <TextInput value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ex.: Funções do 1º grau" maxLength={60} />
          </Field>
        )}

        <div className="goal-form__row">
          <NumberStepper label="Quantidade" value={quantity} onChange={setQuantity} min={1} max={300} unit={() => ''} />
          <Field label="Unidade">
            <Select options={UNIT_OPTIONS} value={unit} onChange={(v) => setUnit(v as GoalUnit)} />
          </Field>
        </div>

        <div className="goal-form__row">
          <Field label="Dia">
            <Select options={DAY_OPTIONS} value={day} onChange={setDay} />
          </Field>
          <NumberStepper
            label="Tempo estimado"
            value={minutes}
            onChange={setMinutes}
            min={5}
            max={480}
            step={5}
            unit={() => (minutes >= 60 ? formatMinutes(minutes) : 'minutos')}
          />
        </div>

        <div className="dialog__footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">{initial ? 'Salvar meta' : 'Adicionar meta'}</Button>
        </div>
      </form>
    </Dialog>
  )
}
