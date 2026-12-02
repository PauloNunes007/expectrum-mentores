/**
 * Separação de questões a partir do TEXTO de um PDF (sem acesso a dados nem a tela).
 *
 * Regra de ouro: nunca inventar. Tudo o que for encontrado vem marcado como
 * "detectado" para o mentor conferir; o que não for claro vira aviso.
 *
 * Etapas:
 *  1. linesFromItems: junta os pedaços de texto do pdf.js em linhas, lendo
 *     colunas da esquerda para a direita (provas como o ENEM têm 2 colunas).
 *  2. splitQuestions: acha onde cada questão começa ("12.", "Questão 12", "QUESTÃO 12"),
 *     separa enunciado e alternativas ("(A)", "A)", "a)") e o gabarito, se houver.
 */
import { parseAnswerKey, type KeyEntry } from './lists'

/** Pedaço de texto como o pdf.js entrega (posição no ponto inferior esquerdo). */
export interface TextItem {
  str: string
  x: number
  y: number
  width: number
  height: number
}

export interface PdfLine {
  page: number
  text: string
  /** posição vertical na página (0 = topo, 1 = base), para ajudar a recortar figuras */
  top: number
}

/** Junta os pedaços em linhas, respeitando duas colunas quando a página tem. */
export function linesFromItems(items: TextItem[], page: number, pageWidth: number, pageHeight: number): PdfLine[] {
  const text = items.filter((i) => i.str.trim())
  if (!text.length) return []
  const twoColumns = detectTwoColumns(text, pageWidth)
  const columns = twoColumns ? [text.filter((i) => i.x < pageWidth / 2), text.filter((i) => i.x >= pageWidth / 2)] : [text]
  const lines: PdfLine[] = []
  for (const col of columns) {
    // Agrupa por altura (tolerância de meia linha)
    const sorted = [...col].sort((a, b) => b.y - a.y || a.x - b.x)
    let current: TextItem[] = []
    const flush = () => {
      if (!current.length) return
      const row = current.sort((a, b) => a.x - b.x)
      let s = ''
      let lastEnd = -Infinity
      for (const it of row) {
        // espaço entre pedaços quando há distância visível
        if (s && it.x - lastEnd > 1 && !s.endsWith(' ') && !it.str.startsWith(' ')) s += ' '
        s += it.str
        lastEnd = it.x + it.width
      }
      lines.push({ page, text: s.replace(/\s+/g, ' ').trim(), top: 1 - row[0].y / pageHeight })
      current = []
    }
    for (const it of sorted) {
      const ref = current[0]
      if (ref && Math.abs(ref.y - it.y) > Math.max(2, (ref.height || 10) / 2)) flush()
      current.push(it)
    }
    flush()
  }
  return lines.filter((l) => l.text)
}

/** Duas colunas: muitos pedaços começam na metade direita e quase nenhum atravessa o meio. */
function detectTwoColumns(items: TextItem[], width: number) {
  const mid = width / 2
  const right = items.filter((i) => i.x >= mid).length
  const left = items.filter((i) => i.x + i.width <= mid + 2).length
  const crossing = items.filter((i) => i.x < mid - 10 && i.x + i.width > mid + 10).length
  return right > items.length * 0.25 && left > items.length * 0.25 && crossing < items.length * 0.05
}

export interface DetectedQuestion {
  /** número como aparece no PDF */
  label: string
  statement: string
  /** letra → texto (vazio quando não detectado) */
  alternatives: Record<string, string>
  /** quantas alternativas foram detectadas (0 = nenhuma) */
  altCount: number
  page: number
  /** posição vertical onde a questão começa (para recortar figura) */
  top: number
  /** gabarito encontrado no próprio PDF (se houver) */
  answer: string | null
  annulled: boolean
}

export interface SplitResult {
  questions: DetectedQuestion[]
  /** respostas do gabarito encontradas, mesmo para números que não viraram questão */
  key: KeyEntry[]
  warnings: string[]
  /** páginas sem texto (provavelmente escaneadas) */
  imagePages: number[]
}

const START = /^(?:quest[ãa]o\s*)?(\d{1,3})\s*(?:[).:\-–—]|\s(?=[A-ZÀ-Ú(“"]))\s*(.*)$/i
const START_WORD = /^quest[ãa]o\s+(\d{1,3})\b\s*[:.\-–]?\s*(.*)$/i
const ALT = /^\(?([A-Ea-e])\)\s*(.*)$|^([A-E])\s*[.\-–]\s+(.*)$/
const KEY_HEADING = /^(gabarito|respostas?)\b/i

/**
 * Separa as questões. `pageCount` serve para apontar páginas sem texto.
 * A numeração precisa ser crescente: um "3." no meio de um enunciado
 * (ex.: "3. Considere...") só vira questão nova se continuar a sequência.
 */
export function splitQuestions(lines: PdfLine[], pageCount: number): SplitResult {
  const warnings: string[] = []
  const pagesWithText = new Set(lines.map((l) => l.page))
  const imagePages = Array.from({ length: pageCount }, (_, i) => i + 1).filter((p) => !pagesWithText.has(p))

  // Gabarito: tudo depois de uma linha "GABARITO"
  const keyStart = lines.findIndex((l) => KEY_HEADING.test(l.text) && l.text.length < 40)
  const body = keyStart >= 0 ? lines.slice(0, keyStart) : lines
  const keyText = keyStart >= 0 ? lines.slice(keyStart).map((l) => l.text.replace(KEY_HEADING, '')).join(' ') : ''
  const key = keyText ? parseAnswerKey(keyText, 'multipla', 5).entries : []

  const questions: DetectedQuestion[] = []
  let cur: DetectedQuestion | null = null
  let curAlt: string | null = null
  let expected = 1

  const startOf = (text: string) => {
    const m = START_WORD.exec(text) ?? START.exec(text)
    if (!m) return null
    const n = Number(m[1])
    return { n, rest: m[2] ?? '' }
  }

  for (const line of body) {
    const s = startOf(line.text)
    // Nova questão se o número continua a sequência (ou é a primeira, em qualquer número)
    if (s && (questions.length === 0 ? s.n < 200 : s.n === expected)) {
      cur = { label: String(s.n), statement: s.rest, alternatives: {}, altCount: 0, page: line.page, top: line.top, answer: null, annulled: false }
      questions.push(cur)
      curAlt = null
      expected = s.n + 1
      continue
    }
    if (!cur) continue
    const a = ALT.exec(line.text)
    if (a) {
      const letter = (a[1] ?? a[3]).toUpperCase()
      const expectedLetter = String.fromCharCode(65 + Object.keys(cur.alternatives).length)
      if (letter === expectedLetter) {
        cur.alternatives[letter] = (a[2] ?? a[4] ?? '').trim()
        curAlt = letter
        continue
      }
    }
    if (curAlt) cur.alternatives[curAlt] = `${cur.alternatives[curAlt]} ${line.text}`.trim()
    else cur.statement = cur.statement ? `${cur.statement}\n${line.text}` : line.text
  }

  for (const q of questions) {
    q.statement = q.statement.replace(/[ \t]+/g, ' ').trim()
    q.altCount = Object.keys(q.alternatives).length
    if (q.altCount === 1) warnings.push(`Questão ${q.label}: só encontrei uma alternativa. Confira.`)
    if (!q.statement) warnings.push(`Questão ${q.label}: não encontrei o enunciado (pode estar em imagem).`)
    const k = key.find((e) => e.label === q.label)
    if (k) {
      if (k.answer && q.altCount >= 2 && k.answer.charCodeAt(0) - 64 > q.altCount) {
        warnings.push(`Questão ${q.label}: o gabarito diz ${k.answer}, mas só encontrei ${q.altCount} alternativas. Não usei essa resposta.`)
      } else {
        q.answer = k.answer
        q.annulled = k.annulled
      }
    }
  }
  const labels = new Set(questions.map((q) => q.label))
  const orphan = key.filter((e) => !labels.has(e.label)).map((e) => e.label)
  if (orphan.length) warnings.push(`O gabarito tem ${orphan.length === 1 ? 'a questão' : 'as questões'} ${orphan.slice(0, 8).join(', ')}${orphan.length > 8 ? '…' : ''}, que não encontrei no texto.`)
  if (!questions.length && lines.length) warnings.push('Não encontrei questões numeradas. Confira se o PDF usa “1.”, “1)” ou “Questão 1”, ou cadastre à mão.')
  return { questions, key, warnings, imagePages }
}
