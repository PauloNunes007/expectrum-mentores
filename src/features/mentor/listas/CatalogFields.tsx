/**
 * Campos "Matéria" e "Assunto" ligados ao catálogo, reaproveitados em listas e questões.
 * O mentor digita e escolhe; só nomes do catálogo são aceitos (é o que permite a análise por assunto).
 */
import { Autocomplete, Field } from '../../../components/ui'
import { activeSubjects, activeTopics, findSubject, findTopic } from '../../../data/catalog'
import type { CatalogSubject } from '../../../data/types'

export interface CatalogValue {
  subject: string
  topic: string
}

/** Converte os textos digitados em ids do catálogo (ou null quando vazio). */
export function resolveCatalog(catalog: CatalogSubject[], v: CatalogValue) {
  const s = findSubject(catalog, v.subject)
  const t = findTopic(s, v.topic)
  return { subject: s, topic: t, subjectId: s?.id ?? null, topicId: t?.id ?? null }
}

/** Valida: vazio é aceito (opcional); texto fora do catálogo não. */
export function catalogErrors(catalog: CatalogSubject[], v: CatalogValue) {
  const r = resolveCatalog(catalog, v)
  return {
    subject: v.subject.trim() && !r.subject ? 'Escolha uma matéria da lista. Para criar outra, use Matérias e assuntos.' : undefined,
    topic: v.topic.trim() && !r.topic ? (r.subject ? `Escolha um assunto de ${r.subject.name} da lista, ou crie em Matérias e assuntos.` : 'Escolha a matéria primeiro.') : undefined,
  }
}

/** Nomes da matéria e do assunto a partir dos ids. */
export function catalogNames(catalog: CatalogSubject[], subjectId: string | null, topicId: string | null): CatalogValue {
  const s = catalog.find((x) => x.id === subjectId)
  const t = s?.topics.find((x) => x.id === topicId) ?? catalog.flatMap((x) => x.topics).find((x) => x.id === topicId)
  return { subject: s?.name ?? '', topic: t?.name ?? '' }
}

export function CatalogFields({
  catalog,
  value,
  onChange,
  errors,
  topicHint = 'Quanto mais específico, melhor a análise.',
}: {
  catalog: CatalogSubject[]
  value: CatalogValue
  onChange: (v: CatalogValue) => void
  errors?: { subject?: string; topic?: string }
  topicHint?: string
}) {
  const subject = findSubject(catalog, value.subject)
  return (
    <div className="goal-form__row">
      <Field label="Matéria" optional error={errors?.subject}>
        <Autocomplete
          value={value.subject}
          onChange={(s) => onChange({ subject: s, topic: findSubject(catalog, s) === subject ? value.topic : '' })}
          suggestions={activeSubjects(catalog).map((s) => s.name)}
          placeholder="Ex.: Química"
          maxLength={40}
        />
      </Field>
      <Field label="Assunto" optional error={errors?.topic} hint={errors?.topic ? undefined : topicHint}>
        <Autocomplete
          value={value.topic}
          onChange={(t) => onChange({ ...value, topic: t })}
          suggestions={subject ? activeTopics(subject).map((t) => t.name) : []}
          placeholder={subject ? 'Ex.: Equilíbrio químico' : 'Escolha a matéria antes'}
          maxLength={60}
          disabled={!subject}
        />
      </Field>
    </div>
  )
}
