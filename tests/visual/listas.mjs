/** Capturas da etapa 1.2: listas do mentor (página, editor, colar gabarito, questão com fórmula). */
import { createRequire } from 'node:module'
import { mockSupabase, shootAll } from './mock-supabase.mjs'
import { MENTOR, mentorDb, mentorDbWithList } from './fixtures.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')

const outDir = process.argv[2] ?? 'capturas/fase-1'
const browser = await chromium.launch()
const rpc = { recorrect_question: () => 0 }
const report = (shots) => shots.forEach((s) => console.log(s.file, s.errors.length ? `ERROS: ${s.errors.join(' | ')}` : 'sem erros'))

report(await shootAll(browser, { name: 'etapa1-2-listas', path: '/mentor/atividades', outDir, setup: (p) => mockSupabase(p, mentorDbWithList(), { user: MENTOR, rpc }) }))
report(await shootAll(browser, { name: 'etapa1-2-listas-vazio', path: '/mentor/atividades', outDir, devices: ['computador'], themes: ['claro'], setup: (p) => mockSupabase(p, { ...mentorDb(), exercise_lists: [], materials: [] }, { user: MENTOR, rpc }) }))
report(await shootAll(browser, { name: 'etapa1-2-editor', path: '/mentor/atividades/listas/lista-1', outDir, setup: (p) => mockSupabase(p, mentorDbWithList(), { user: MENTOR, rpc }) }))
report(
  await shootAll(browser, {
    name: 'etapa1-2-colar-gabarito', path: '/mentor/atividades/listas/lista-1', outDir, devices: ['computador'], themes: ['claro', 'escuro'],
    setup: (p) => mockSupabase(p, mentorDbWithList(), { user: MENTOR, rpc }),
    before: async (page) => {
      await page.getByRole('button', { name: 'Colar gabarito' }).click()
      await page.getByRole('textbox', { name: 'Gabarito' }).fill('1B 2D 3A 4E 5E 6B 7A 8D 9C 10E 11A 12B 13C')
    },
  }),
)
report(
  await shootAll(browser, {
    name: 'etapa1-2-questao', path: '/mentor/atividades/listas/lista-1', outDir, themes: ['claro'],
    setup: (p) => mockSupabase(p, mentorDbWithList(), { user: MENTOR, rpc }),
    before: async (page) => {
      await page.getByRole('button', { name: 'Editar questão 1', exact: true }).click()
    },
  }),
)
report(
  await shootAll(browser, {
    name: 'etapa1-2-nova-lista', path: '/mentor/atividades', outDir, themes: ['claro'],
    setup: (p) => mockSupabase(p, mentorDbWithList(), { user: MENTOR, rpc }),
    before: async (page) => {
      await page.getByRole('button', { name: 'Nova lista' }).first().click()
    },
  }),
)
await browser.close()
