/** Fluxo da etapa 1.2: criar lista só com gabarito, colar o gabarito e conferir o que foi gravado. */
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { mockSupabase } from './mock-supabase.mjs'
import { MENTOR, mentorDb } from './fixtures.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const db = { ...mentorDb(), materials: [], material_assignments: [] }
await mockSupabase(page, db, { user: MENTOR, rpc: { recorrect_question: () => 0 } })
await page.goto('http://localhost:5173/mentor/atividades')
await page.getByRole('button', { name: 'Nova lista' }).first().click()
await page.getByRole('textbox', { name: 'Nome da lista' }).fill('Lista de teste — Kc')
await page.getByRole('combobox', { name: /Matéria/ }).fill('Quím')
await page.getByRole('option', { name: 'Química' }).click()
await page.getByRole('combobox', { name: /Assunto/ }).fill('Equilíbrio q')
await page.getByRole('option', { name: 'Equilíbrio químico' }).click()
// quantidade: 20 → 5 (botão de diminuir)
for (let i = 0; i < 15; i++) await page.getByRole('button', { name: /Diminuir|Menos/i }).first().click()
await page.getByRole('button', { name: 'Criar lista' }).click()
await page.waitForURL(/listas\//)
await page.getByText('Lista criada').waitFor()
assert.equal(db.exercise_lists.length, 1)
assert.equal(db.list_questions.length, 5, 'cria 5 questões')
assert.ok(db.questions.every((q) => q.topic_id && q.origin === 'gabarito'), 'questões herdam o assunto')

await page.getByRole('radio', { name: 'C' }).first().click()
await page.waitForTimeout(300)
assert.equal(db.answer_keys.length, 1, 'marcar a letra grava o gabarito')

await page.getByRole('button', { name: 'Colar gabarito' }).click()
await page.getByRole('textbox', { name: 'Gabarito' }).fill('1A 2B 3C 4D 5X')
await page.getByRole('button', { name: /Gravar 5 respostas/ }).click()
await page.getByText(/Gabarito aplicado em 5/).waitFor()
const byLabel = Object.fromEntries(db.list_questions.map((lq) => [lq.label, db.answer_keys.find((k) => k.question_id === lq.question_id)]))
assert.equal(byLabel['1'].answer, 'A')
assert.equal(byLabel['4'].answer, 'D')
assert.equal(byLabel['5'].annulled, true, 'X = anulada')
assert.equal(byLabel['5'].answer ?? null, null, 'anulada sem letra não inventa resposta')
assert.deepEqual(errors, [])
console.log('FLUXO 1.2: OK')
await browser.close()
