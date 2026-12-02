/**
 * Marca do mentor (white label): nome da mentoria e cor da marca.
 *
 * O mentor escolhe só um TOM (matiz). A paleta inteira — barra lateral,
 * botões, destaques, fundos e tema escuro — é gerada a partir dele, e a
 * claridade de cada cor é ajustada para manter o contraste WCAG AA.
 * Assim há liberdade de identidade sem risco de texto ilegível.
 *
 * Sem marca personalizada, valem os valores exatos de tokens.css (DESIGN.md).
 */

export interface BrandSettings {
  /** Nome exibido na plataforma (ex.: "Mentoria Carlos Andrade"). Vazio = Expectrum. */
  name: string
  /** Matiz da cor da marca (0–360). null = paleta padrão do DESIGN.md. */
  hue: number | null
  /** Saturação relativa (0–1). Tons mais sóbrios usam menos. */
  saturation: number
}

export const DEFAULT_BRAND: BrandSettings = { name: '', hue: null, saturation: 1 }
export const PLATFORM_NAME = 'Expectrum'

/** Opções prontas de cor (todas testadas para contraste). */
export const BRAND_PRESETS: Array<{ id: string; label: string; hue: number | null; saturation: number }> = [
  { id: 'azul', label: 'Azul (padrão)', hue: null, saturation: 1 },
  { id: 'indigo', label: 'Índigo', hue: 228, saturation: 0.85 },
  { id: 'petroleo', label: 'Verde-petróleo', hue: 186, saturation: 0.85 },
  { id: 'esmeralda', label: 'Esmeralda', hue: 158, saturation: 0.75 },
  { id: 'vinho', label: 'Vinho', hue: 342, saturation: 0.7 },
  { id: 'terracota', label: 'Terracota', hue: 16, saturation: 0.75 },
  { id: 'ameixa', label: 'Ameixa', hue: 285, saturation: 0.55 },
  { id: 'grafite', label: 'Grafite', hue: 210, saturation: 0.18 },
]

/* ---------- Cor: conversões e contraste ---------- */

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100
  l /= 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)]
}

const toHex = ([r, g, b]: number[]) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`

function luminance([r, g, b]: number[]) {
  const c = [r, g, b].map((v) => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

export function contrast(a: number[], b: number[]) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

/** Lê "#RRGGBB" e devolve o matiz (0–360) e a saturação (0–1). */
export function hexToHueSat(hex: string): { hue: number; saturation: number } | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  const l = (max + min) / 2
  if (d === 0) return { hue: 210, saturation: 0.1 }
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  h = Math.round(h * 60)
  if (h < 0) h += 360
  return { hue: h, saturation: Math.max(0.15, Math.min(1, s)) }
}

/**
 * Procura a claridade (0–100) mais próxima de `start`, andando em `dir`,
 * em que a cor atinge o contraste mínimo contra `against`.
 */
function fitLightness(h: number, s: number, start: number, dir: 1 | -1, against: number[], min: number) {
  let l = start
  while (l > 2 && l < 98 && contrast(hslToRgb(h, s, l), against) < min) l += dir
  return l
}

const WHITE = [255, 255, 255]

/* ---------- Geração dos tokens ---------- */

/** Gera os valores dos tokens de cor para um matiz. Retorna pares nome → valor CSS. */
export function brandTokens(hue: number, saturation = 1): Record<string, string> {
  const h = hue
  const S = (base: number) => Math.round(base * saturation)
  const hex = (s: number, l: number) => toHex(hslToRgb(h, S(s), l))
  const rgb = (s: number, l: number) => hslToRgb(h, S(s), l)

  // Claro
  const bg = rgb(60, 97)
  const ice = rgb(70, 93)
  const primaryL = fitLightness(h, S(68), 42, -1, WHITE, 4.7)
  const mutedL = fitLightness(h, S(22), 44, -1, ice, 4.7)
  const textL = 16
  const brandL = fitLightness(h, S(66), 30, -1, WHITE, 7)
  const borderStrongL = fitLightness(h, S(18), 60, -1, WHITE, 3.1)
  // Destaque claro o bastante para o texto escuro por cima
  const accentL = fitLightness(h, S(75), 60, 1, rgb(60, 13), 4.7)
  // Texto secundário do painel de destaque e o ponto mais claro do degradê
  const heroText2 = rgb(60, 96)
  const heroBL = fitLightness(h, S(68), primaryL, -1, heroText2, 4.7)

  // Escuro
  const night900 = rgb(52, 10)
  const night700 = rgb(48, 21)
  const nightSkyL = fitLightness(h, S(80), 64, 1, night900, 7)
  const nightMutedL = fitLightness(h, S(26), 72, 1, night700, 4.7)
  const nightBorderL = fitLightness(h, S(22), 48, 1, rgb(48, 15), 3.2)

  const L = (light: string, dark: string) => `light-dark(${light}, ${dark})`

  return {
    '--color-bg': L(toHex(bg), toHex(night900)),
    '--color-bg-top': L(hex(65, 93), hex(50, 13)),
    '--color-bg-dot': L(`hsl(${h} ${S(60)}% 30% / 0.06)`, `hsl(${h} ${S(80)}% 68% / 0.05)`),
    '--color-surface': L('#ffffff', hex(48, 15)),
    '--color-surface-muted': L(toHex(ice), toHex(night700)),
    '--color-surface-tint': L(hex(60, 98), hex(48, 18)),
    '--color-surface-raised': L('#ffffff', toHex(night700)),
    '--color-surface-hover': L(hex(65, 95), hex(46, 18)),
    '--color-segment-track': L(toHex(ice), toHex(night900)),

    '--color-sidebar': L(hex(68, 20), hex(50, 7)),
    '--color-sidebar-text': L(hex(60, 88), hex(26, nightMutedL)),
    '--color-sidebar-active': `hsl(${h} ${S(75)}% ${accentL}% / 0.22)`,
    '--color-sidebar-border': L('transparent', hex(44, 22)),

    '--color-hero-a': L(hex(66, 24), hex(54, 22)),
    '--color-hero-b': L(hex(68, heroBL), hex(58, Math.min(33, fitLightness(h, S(58), 33, -1, heroText2, 4.7)))),
    '--color-hero-text-2': toHex(heroText2),

    '--color-text': L(hex(30, textL), hex(40, 95)),
    '--color-text-muted': L(hex(22, mutedL), hex(26, nightMutedL)),
    '--color-text-brand': L(hex(66, brandL), hex(80, 82)),
    '--color-text-on-primary': L('#ffffff', toHex(night900)),
    '--color-text-on-accent': hex(60, 13),

    '--color-primary': L(hex(68, primaryL), hex(80, nightSkyL)),
    '--color-primary-hover': L(hex(68, primaryL - 5), hex(80, nightSkyL + 6)),
    '--color-primary-active': L(hex(68, primaryL - 9), hex(80, nightSkyL + 11)),
    '--color-accent': L(hex(75, accentL), hex(80, nightSkyL)),
    '--color-accent-soft': L(toHex(ice), hex(50, 20)),
    '--color-accent-strong': L(hex(68, primaryL), hex(80, nightSkyL)),

    '--color-border': L(hex(45, 90), hex(46, 24)),
    '--color-border-strong': L(hex(18, borderStrongL), hex(22, nightBorderL)),
    '--color-focus': L(hex(68, primaryL), hex(80, nightSkyL)),
    '--color-focus-halo': `hsl(${h} ${S(75)}% 60% / 0.33)`,
    '--color-overlay': L(`hsl(${h} ${S(60)}% 18% / 0.4)`, 'rgb(4 10 16 / 0.7)'),

    '--color-info': L(hex(66, brandL), hex(80, 82)),
    '--color-info-soft': L(toHex(ice), hex(50, 20)),
    '--color-neutral': L(hex(22, mutedL), hex(26, nightMutedL)),
    '--color-neutral-soft': L(hex(40, 94), hex(40, 19)),

    '--color-track': L(toHex(ice), toHex(night700)),
    '--color-chart-1': L(hex(68, primaryL), hex(80, nightSkyL)),
    '--color-chart-2': L(hex(75, accentL), hex(80, 82)),
    '--color-chart-3': L(hex(75, 85), hex(40, 38)),
  }
}

/** Texto CSS com a marca aplicada (vazio = paleta padrão). */
export function brandCss(settings: BrandSettings) {
  if (settings.hue === null) return ''
  const vars = brandTokens(settings.hue, settings.saturation)
  // :root:root tem prioridade sobre os tokens padrão, qualquer que seja a ordem de carregamento
  return `:root:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';')}}`
}

/* ---------- Guardar e aplicar ---------- */

const BRAND_KEY = 'exemplo:marca'
/** CSS pronto, lido pelo index.html antes da página aparecer (evita "piscar"). */
export const BRAND_CSS_KEY = 'marca-css'

export function readBrand(): BrandSettings {
  try {
    const raw = localStorage.getItem(BRAND_KEY)
    return raw ? { ...DEFAULT_BRAND, ...(JSON.parse(raw) as Partial<BrandSettings>) } : DEFAULT_BRAND
  } catch {
    return DEFAULT_BRAND
  }
}

export function applyBrand(settings: BrandSettings) {
  let el = document.getElementById('marca') as HTMLStyleElement | null
  if (!el) {
    el = document.createElement('style')
    el.id = 'marca'
    document.head.appendChild(el)
  }
  el.textContent = brandCss(settings)
  document.title = settings.name.trim() || PLATFORM_NAME
}

export function saveBrand(settings: BrandSettings) {
  applyBrand(settings)
  try {
    localStorage.setItem(BRAND_KEY, JSON.stringify(settings))
    localStorage.setItem(BRAND_CSS_KEY, brandCss(settings))
  } catch {
    throw new Error('Não foi possível salvar a marca neste navegador.')
  }
}

/** Nome exibido: o da mentoria ou, se vazio, o da plataforma. */
export const displayName = (s: BrandSettings) => s.name.trim() || PLATFORM_NAME

/** Iniciais para o símbolo (ex.: "Mentoria Carlos Andrade" → "MC"). */
export function brandInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2 || /^[A-ZÁÉÍÓÚ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}
