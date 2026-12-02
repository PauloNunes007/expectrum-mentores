/** Capturas da etapa 0.3: catálogo de matérias e assuntos e meta usando o catálogo. */
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { mockSupabase, shootAll } from './mock-supabase.mjs'
import { MENTOR, mentorDb } from './fixtures.mjs'

const outDir = process.argv[2] ?? 'capturas'
const browser = await chromium.launch()
const setup = async (page) => {
  const db = mentorDb()
  // Um item próprio e um escondido, para mostrar os dois estados.
  const quimica = db.subjects.find((s) => s.name === 'Química')
  db.topics.push({ id: 'teste-kc', subject_id: quimica.id, mentor_id: MENTOR.id, name: 'Constante de equilíbrio (Kc)', position: 100, archived_at: null })
  const radio = db.topics.find((t) => t.name === 'Radioatividade')
  db.catalog_hidden.push({ mentor_id: MENTOR.id, subject_id: null, topic_id: radio.id })
  await mockSupabase(page, db, { user: MENTOR })
}
const shots = await shootAll(browser, {
  name: 'etapa0-catalogo',
  path: '/mentor/catalogo',
  outDir,
  setup,
  before: async (page) => {
    const wide = (page.viewportSize()?.width ?? 0) >= 900
    if (wide) await page.getByRole('button', { name: /Química/ }).click()
    else {
      await page.getByRole('combobox', { name: 'Matéria' }).click()
      await page.getByRole('option', { name: /Química/ }).click()
    }
  },
})
for (const s of shots) console.log(s.file, s.errors.length ? `ERROS: ${s.errors.join(' | ')}` : 'sem erros')
await browser.close()
