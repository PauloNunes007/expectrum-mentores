/**
 * Lista de alunos com caixas de seleção e "Selecionar todos".
 * Alunos que já receberam aparecem marcados e travados.
 */
import { Checkbox } from '../../components/ui'
import type { MentorStudent } from '../../data/types'

interface Props {
  students: MentorStudent[]
  selected: string[]
  onChange: (ids: string[]) => void
  /** Alunos que já receberam (não podem ser escolhidos de novo). */
  already?: string[]
  error?: string
}

export function StudentPicker({ students, selected, onChange, already = [], error }: Props) {
  const available = students.filter((s) => !already.includes(s.id))
  const allSelected = available.length > 0 && available.every((s) => selected.includes(s.id))
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])

  return (
    <fieldset className="picker" aria-describedby={error ? 'picker-erro' : undefined}>
      <legend className="field__label">Enviar para</legend>
      {available.length > 1 && (
        <Checkbox
          className="picker__all"
          label={`Todos os alunos (${available.length})`}
          checked={allSelected}
          onChange={() => onChange(allSelected ? [] : available.map((s) => s.id))}
        />
      )}
      <div className="picker__list">
        {students.map((s) => {
          const sent = already.includes(s.id)
          return (
            <Checkbox
              key={s.id}
              label={s.name}
              description={sent ? 'Já recebeu' : s.course}
              checked={sent || selected.includes(s.id)}
              disabled={sent}
              onChange={() => toggle(s.id)}
            />
          )
        })}
      </div>
      {error && (
        <p id="picker-erro" className="field__error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
