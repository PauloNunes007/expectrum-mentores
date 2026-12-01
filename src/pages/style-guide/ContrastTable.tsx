import { useLayoutEffect, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'

/**
 * Mede o contraste real (WCAG) entre pares de tokens, lendo as cores
 * calculadas pelo navegador dentro do tema em que a tabela aparece.
 */
const pairs = [
  { fg: '--color-text', bg: '--color-bg', label: 'Texto / fundo', min: 4.5 },
  { fg: '--color-text', bg: '--color-surface', label: 'Texto / cartão', min: 4.5 },
  { fg: '--color-text-muted', bg: '--color-bg', label: 'Secundário / fundo', min: 4.5 },
  { fg: '--color-text-muted', bg: '--color-surface', label: 'Secundário / cartão', min: 4.5 },
  { fg: '--color-text-muted', bg: '--color-surface-muted', label: 'Secundário / apoio', min: 4.5 },
  { fg: '--color-text-brand', bg: '--color-surface', label: 'Marca / cartão', min: 4.5 },
  { fg: '--color-text-on-primary', bg: '--color-primary', label: 'Botão principal', min: 4.5 },
  { fg: '--color-success', bg: '--color-success-soft', label: 'Selo em dia', min: 4.5 },
  { fg: '--color-warning', bg: '--color-warning-soft', label: 'Selo atenção', min: 4.5 },
  { fg: '--color-danger', bg: '--color-danger-soft', label: 'Selo sumido', min: 4.5 },
  { fg: '--color-info', bg: '--color-info-soft', label: 'Selo informativo', min: 4.5 },
  { fg: '--color-border-strong', bg: '--color-surface', label: 'Borda de campo', min: 3 },
  { fg: '--color-sidebar-text', bg: '--color-sidebar', label: 'Barra lateral', min: 4.5 },
  { fg: '--color-hero-text-2', bg: '--color-hero-b', label: 'Texto no painel azul', min: 4.5 },
  { fg: '--color-text-on-accent', bg: '--color-accent', label: 'Texto sobre o céu', min: 4.5 },
  { fg: '--color-focus', bg: '--color-bg', label: 'Anel de foco', min: 3 },
]

function luminance([r, g, b]: number[]) {
  const c = [r, g, b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

function parseRgb(value: string) {
  return (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
}

function ratio(a: string, b: string) {
  const [l1, l2] = [luminance(parseRgb(a)), luminance(parseRgb(b))].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

export function ContrastTable() {
  const ref = useRef<HTMLTableElement>(null)
  const [results, setResults] = useState<number[]>([])

  useLayoutEffect(() => {
    const table = ref.current
    if (!table) return
    const probe = document.createElement('span')
    table.appendChild(probe)
    const read = (token: string) => {
      probe.style.color = `var(${token})`
      return getComputedStyle(probe).color
    }
    setResults(pairs.map((p) => ratio(read(p.fg), read(p.bg))))
    probe.remove()
  }, [])

  return (
    <table ref={ref} className="sg-contrast">
      <caption className="sr-only">Contraste dos pares de cores</caption>
      <thead>
        <tr>
          <th scope="col">Par</th>
          <th scope="col">Amostra</th>
          <th scope="col">Contraste</th>
        </tr>
      </thead>
      <tbody>
        {pairs.map((p, i) => {
          const r = results[i]
          const ok = r !== undefined && r >= p.min
          return (
            <tr key={p.label}>
              <td>{p.label}</td>
              <td>
                <span className="sg-contrast__sample" style={{ color: `var(${p.fg})`, background: `var(${p.bg})` }}>
                  Aa
                </span>
              </td>
              <td className="tabular">
                {r !== undefined && (
                  <span className={ok ? 'sg-contrast__ok' : 'sg-contrast__fail'}>
                    {ok ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
                    {r.toFixed(1).replace('.', ',')}:1
                    <span className="sr-only">{ok ? ', aprovado' : ', reprovado'}</span>
                  </span>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
