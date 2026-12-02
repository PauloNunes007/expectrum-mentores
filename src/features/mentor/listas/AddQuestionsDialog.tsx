/** Acrescenta questões "só gabarito" no fim da lista (numeradas em sequência). */
import { useState } from 'react'
import { Button, Dialog, Field, NumberStepper, Select } from '../../../components/ui'
import { addKeyOnlyQuestions } from '../../../data/api'
import type { ExerciseList } from '../../../data/types'
import { KIND_OPTIONS, parseKind } from './NewListDialog'

interface Props {
  open: boolean
  list: ExerciseList
  firstLabel: number
  firstPosition: number
  onClose: () => void
  onDone: (message: string) => void
}

export function AddQuestionsDialog({ open, list, firstLabel, firstPosition, onClose, onDone }: Props) {
  const [count, setCount] = useState(10)
  const [kind, setKind] = useState('multipla-5')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()

  const save = async () => {
    setSaving(true)
    setError(undefined)
    try {
      await addKeyOnlyQuestions(list, { count, ...parseKind(kind), firstLabel, firstPosition })
      onDone(`${count} ${count === 1 ? 'questão adicionada' : 'questões adicionadas'} (da ${firstLabel} à ${firstLabel + count - 1}). Agora marque o gabarito.`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível adicionar. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Adicionar questões só com gabarito" description={`Para questões de livro, apostila ou PDF. A numeração continua a partir da ${firstLabel}.`}>
      <div className="goal-form">
        <div className="goal-form__row">
          <NumberStepper label="Quantidade" value={count} onChange={setCount} min={1} max={Math.max(1, 200 - firstPosition + 1)} unit={() => ''} />
          <Field label="Tipo das questões">
            <Select options={KIND_OPTIONS} value={kind} onChange={setKind} />
          </Field>
        </div>
        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog__footer">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={save} loading={saving}>
            Adicionar
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
