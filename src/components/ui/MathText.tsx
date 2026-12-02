/**
 * Texto com fórmulas: o que estiver entre $...$ vira fórmula na linha,
 * entre $$...$$ vira fórmula em destaque. O resto é texto comum (quebras de linha mantidas).
 * Ex.: "A constante é $K_c = \frac{[C]^2}{[A][B]}$".
 */
import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { cx } from './cx'
import './MathText.css'

export function MathText({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => splitMath(text), [text])
  return (
    <div className={cx('math-text', className)}>
      {parts.map((p, i) =>
        p.kind === 'text' ? (
          <span key={i}>{p.value}</span>
        ) : (
          <span
            key={i}
            className={p.kind === 'block' ? 'math-text__block' : undefined}
            // katex gera HTML seguro a partir da fórmula (não executa scripts); erros aparecem em vermelho no lugar.
            dangerouslySetInnerHTML={{ __html: katex.renderToString(p.value, { displayMode: p.kind === 'block', throwOnError: false, strict: 'ignore' }) }}
          />
        ),
      )}
    </div>
  )
}

export type MathPart = { kind: 'text' | 'inline' | 'block'; value: string }

/** Separa texto e fórmulas. "\$" vira cifrão comum (ex.: "R\$ 10"). */
export function splitMath(text: string): MathPart[] {
  const parts: MathPart[] = []
  const re = /\$\$([\s\S]+?)\$\$|(?<!\\)\$([^$\n]+?)(?<!\\)\$/g
  let last = 0
  let m: RegExpExecArray | null
  const pushText = (t: string) => t && parts.push({ kind: 'text', value: t.replace(/\\\$/g, '$') })
  while ((m = re.exec(text))) {
    pushText(text.slice(last, m.index))
    parts.push(m[1] !== undefined ? { kind: 'block', value: m[1].trim() } : { kind: 'inline', value: m[2] })
    last = m.index + m[0].length
  }
  pushText(text.slice(last))
  return parts
}
