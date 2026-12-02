/**
 * Ajustes do mentor: regras do radar de abandono (em um lugar só) e aparência.
 */
import { useState, type FormEvent } from 'react'
import { Check, ChevronRight, Library, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, CardHeader, ErrorState, NumberStepper, PageHeader, Skeleton } from '../../components/ui'
import { ThemeToggle } from '../../components/nav'
import { getRadarRules, saveRadarRules } from '../../data/api'
import { DEFAULT_RULES } from '../../data/radar'
import type { RadarRules } from '../../data/types'
import { useAsync } from '../../hooks/useAsync'
import { RADAR_EVENT } from './MentorLayout'
import { BrandCard } from './BrandCard'

export function SettingsPage() {
  const state = useAsync(getRadarRules)
  return (
    <div className="home">
      <PageHeader title="Ajustes" description="Sua marca, regras do radar e preferências da conta." />
      <BrandCard />
      <div className="settings-grid">
        {state.status === 'loading' && <Skeleton shape="block" height="24rem" />}
        {state.status === 'error' && <ErrorState onRetry={state.reload} />}
        {state.status === 'success' && <RulesForm initial={state.data} />}
        <Card as="section">
          <CardHeader
            title="Matérias e assuntos"
            description="O catálogo do ENEM que organiza metas, listas e a análise de desempenho. Esconda o que não usa e crie o que faltar."
            level={2}
          />
          <div className="student-spacer" />
          <Link to="/mentor/atividades/catalogo" className="btn btn--secondary btn--md">
            <Library aria-hidden="true" />
            Abrir o catálogo
            <ChevronRight aria-hidden="true" />
          </Link>
        </Card>
        <Card as="section">
          <CardHeader title="Aparência" description="Automático segue o tema do seu computador ou celular." level={2} />
          <div className="student-spacer" />
          <ThemeToggle alwaysLabels />
        </Card>
      </div>
    </div>
  )
}

function RulesForm({ initial }: { initial: RadarRules }) {
  const [rules, setRules] = useState(initial)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (patch: Partial<RadarRules>) => {
    setSaved(false)
    setError(null)
    setRules((r) => ({ ...r, ...patch }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (rules.missingAfterDays <= rules.attentionAfterDays)
      return setError('“Sumido” precisa de mais dias sem registro do que “Atenção”.')
    setSaving(true)
    try {
      await saveRadarRules(rules)
      window.dispatchEvent(new Event(RADAR_EVENT))
      setSaved(true)
    } catch {
      setError('Não foi possível salvar agora. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  const days = (v: number) => (v === 1 ? 'dia sem registro' : 'dias sem registro')

  return (
    <Card as="section">
      <form onSubmit={submit} noValidate className="rules-form">
        <CardHeader
          title="Regras do radar"
          description="Definem quando um aluno aparece como atenção ou sumido no painel."
          level={2}
        />
        <div className="rules-form__group">
          <p className="rules-form__label">
            <span className="rules-dot rules-dot--atencao" aria-hidden="true" /> Atenção quando…
          </p>
          <NumberStepper
            label="Cumprimento abaixo de"
            value={rules.attentionBelowPercent}
            onChange={(v) => set({ attentionBelowPercent: v })}
            min={10}
            max={100}
            step={5}
            unit={() => '% das metas vencidas'}
          />
          <NumberStepper
            label="Ou sem registro há"
            value={rules.attentionAfterDays}
            onChange={(v) => set({ attentionAfterDays: v })}
            min={1}
            max={14}
            unit={days}
          />
        </div>
        <div className="rules-form__group">
          <p className="rules-form__label">
            <span className="rules-dot rules-dot--sumido" aria-hidden="true" /> Sumido quando…
          </p>
          <NumberStepper
            label="Sem registro há"
            value={rules.missingAfterDays}
            onChange={(v) => set({ missingAfterDays: v })}
            min={2}
            max={30}
            unit={days}
          />
        </div>
        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        <div className="rules-form__actions">
          <Button variant="ghost" iconLeft={<RotateCcw />} onClick={() => set(DEFAULT_RULES)}>
            Voltar ao padrão
          </Button>
          <Button type="submit" loading={saving} iconLeft={saved ? <Check /> : undefined}>
            {saved ? 'Regras salvas' : 'Salvar regras'}
          </Button>
        </div>
        <p className="sr-only" aria-live="polite">
          {saved ? 'Regras salvas.' : ''}
        </p>
      </form>
    </Card>
  )
}
