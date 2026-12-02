/**
 * "Sua marca": o mentor escolhe o nome da mentoria e a cor da marca.
 * A prévia mostra o resultado antes de salvar; salvar aplica para ele e
 * para todos os alunos dele.
 */
import { useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { Button, Card, CardHeader, Field, TextInput } from '../../components/ui'
import { BRAND_PRESETS, brandInitials, brandTokens, hexToHueSat, PLATFORM_NAME, type BrandSettings } from '../../theme/brand'
import { useBrand } from '../../theme/BrandProvider'

const DEFAULT_SWATCH = '#1f6fa8'
const lightSide = (v: string) => /light-dark\((#[0-9a-f]{6})/i.exec(v)?.[1] ?? v

export function BrandCard() {
  const { brand, setBrand } = useBrand()
  const [name, setName] = useState(brand.name)
  const presetMatch = BRAND_PRESETS.find((p) => p.hue === brand.hue && p.saturation === brand.saturation)
  const [choice, setChoice] = useState<string>(presetMatch?.id ?? 'personalizada')
  const [customHex, setCustomHex] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  // Configuração escolhida (ainda não salva)
  const draft: BrandSettings | null = useMemo(() => {
    if (choice !== 'personalizada') {
      const p = BRAND_PRESETS.find((x) => x.id === choice)!
      return { name, hue: p.hue, saturation: p.saturation }
    }
    if (!customHex) return brand.hue !== null && !presetMatch ? { name, hue: brand.hue, saturation: brand.saturation } : null
    const hs = hexToHueSat(customHex)
    return hs ? { name, hue: hs.hue, saturation: hs.saturation } : null
  }, [choice, customHex, name, brand, presetMatch])

  // Variáveis de cor só dentro da prévia
  const previewStyle = (draft?.hue != null ? brandTokens(draft.hue, draft.saturation) : {}) as CSSProperties

  const [saving, setSaving] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length > 40) return setError('Use até 40 caracteres no nome.')
    if (!draft) return setError('Digite a cor no formato #RRGGBB. Ex.: #2E7D32.')
    setError(null)
    setSaving(true)
    try {
      await setBrand({ ...draft, name: name.trim() })
      setSaved(true)
    } catch {
      setError('Não foi possível salvar a marca agora. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  const reset = () => {
    setName('')
    setChoice('azul')
    setCustomHex('')
    setError(null)
    setSaved(false)
  }

  const previewName = name.trim() || PLATFORM_NAME

  return (
    <Card as="section" className="brand-card">
      <form onSubmit={submit} noValidate className="brand-form">
        <CardHeader
          title="Sua marca"
          description="Coloque o nome da sua mentoria e a cor da sua identidade. Vale para você e para todos os seus alunos."
          level={2}
        />

        <Field label="Nome da mentoria" optional hint={`Aparece no menu e no título da página. Sem nome, a plataforma usa “${PLATFORM_NAME}”.`}>
          <TextInput
            value={name}
            onChange={(e) => {
              setSaved(false)
              setName(e.target.value)
            }}
            placeholder="Ex.: Mentoria Carlos Andrade"
            maxLength={40}
          />
        </Field>

        <fieldset className="swatches">
          <legend className="field__label">Cor da marca</legend>
          <p className="field__hint swatches__hint">A plataforma ajusta o claro e o escuro de cada tom para manter a leitura confortável.</p>
          <div className="swatches__grid">
            {BRAND_PRESETS.map((p) => {
              const color = p.hue === null ? DEFAULT_SWATCH : lightSide(brandTokens(p.hue, p.saturation)['--color-primary'])
              return (
                <label key={p.id} className="swatch">
                  <input
                    type="radio"
                    name="cor-marca"
                    className="swatch__input"
                    checked={choice === p.id}
                    onChange={() => {
                      setSaved(false)
                      setChoice(p.id)
                    }}
                  />
                  <span className="swatch__face">
                    <span className="swatch__color" style={{ background: color }} aria-hidden="true">
                      <Check />
                    </span>
                    <span className="swatch__label">{p.label}</span>
                  </span>
                </label>
              )
            })}
            <label className="swatch">
              <input
                type="radio"
                name="cor-marca"
                className="swatch__input"
                checked={choice === 'personalizada'}
                onChange={() => {
                  setSaved(false)
                  setChoice('personalizada')
                }}
              />
              <span className="swatch__face">
                <span className="swatch__color swatch__color--custom" style={draft && choice === 'personalizada' && draft.hue !== null ? { background: lightSide(brandTokens(draft.hue, draft.saturation)['--color-primary']) } : undefined} aria-hidden="true">
                  <Check />
                </span>
                <span className="swatch__label">Personalizada</span>
              </span>
            </label>
          </div>
          {choice === 'personalizada' && (
            <Field label="Cor da sua marca (hexadecimal)" hint="Ex.: #2E7D32. Usamos o tom dessa cor, com claridade ajustada para leitura." error={error ?? undefined}>
              <TextInput
                value={customHex}
                onChange={(e) => {
                  setSaved(false)
                  setError(null)
                  setCustomHex(e.target.value)
                }}
                placeholder="#2E7D32"
                maxLength={7}
                spellCheck={false}
              />
            </Field>
          )}
        </fieldset>

        {/* Prévia ao vivo */}
        <div className="brand-preview" style={previewStyle} aria-label="Prévia da marca">
          <div className="brand-preview__side">
            <span className="brand-preview__mark">{name.trim() ? brandInitials(previewName) || previewName[0] : '▲'}</span>
            <span className="brand-preview__name">{previewName}</span>
            <span className="brand-preview__item brand-preview__item--on" />
            <span className="brand-preview__item" />
            <span className="brand-preview__item" />
          </div>
          <div className="brand-preview__main">
            <div className="brand-preview__hero">
              <span>Boa tarde, Ana.</span>
              <span className="brand-preview__ring" />
            </div>
            <div className="brand-preview__row">
              <span className="brand-preview__btn">Botão principal</span>
              <span className="brand-preview__chip">Destaque</span>
            </div>
          </div>
        </div>

        {error && (choice !== 'personalizada' || !error.startsWith('Digite')) && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        <div className="rules-form__actions">
          <Button variant="ghost" iconLeft={<RotateCcw />} onClick={reset}>
            Usar marca padrão
          </Button>
          <Button type="submit" loading={saving} iconLeft={saved ? <Check /> : undefined}>
            {saved ? 'Marca salva' : 'Salvar marca'}
          </Button>
        </div>
        <p className="sr-only" aria-live="polite">
          {saved ? 'Marca salva e aplicada.' : ''}
        </p>
      </form>
    </Card>
  )
}

