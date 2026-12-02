/**
 * SOMENTE PARA TESTE VISUAL (Playwright). Nunca é usado pelo site.
 *
 * Imita o Supabase dentro do navegador de teste: intercepta as chamadas
 * ao banco e responde a partir de um "banco" em memória com dados de
 * TESTE (claramente fictícios). Serve para conferir telas novas antes de
 * a migração ser rodada no Supabase real. As regras de segurança NÃO são
 * simuladas aqui: elas são testadas de verdade em supabase/test.
 *
 * Suporta o subconjunto do PostgREST que o projeto usa: filtros eq, neq,
 * in, gt, gte, lt, lte, is; order; limit; insert/upsert/update/delete;
 * resposta de objeto único; RPC via handlers.
 */
import { readFileSync } from 'node:fs'

const env = Object.fromEntries(
  readFileSync(new URL('../../.env', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)
export const SUPABASE_URL = env.VITE_SUPABASE_URL
const REF = new URL(SUPABASE_URL).hostname.split('.')[0]

/** Chaves primárias (o PostgREST usa no upsert quando on_conflict não é informado). */
const PRIMARY_KEYS = {
  answer_keys: ['question_id'],
  goal_logs: ['goal_id'],
  mentor_settings: ['mentor_id'],
  student_tracks: ['student_id'],
  checkins: ['student_id', 'week_start'],
  week_plans: ['student_id', 'week_start'],
  announcement_reads: ['announcement_id', 'student_id'],
  material_assignments: ['material_id', 'student_id'],
  list_questions: ['list_id', 'question_id'],
  question_responses: ['attempt_id', 'question_id'],
}

let seq = 0
const uuid = () => `00000000-0000-4000-8000-${String(++seq).padStart(12, '0')}`

function parseValue(v) {
  if (v === 'null') return null
  if (v === 'true') return true
  if (v === 'false') return false
  return v
}

function matches(row, params) {
  for (const [key, raw] of params) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(key)) continue
    const dot = raw.indexOf('.')
    let op = raw.slice(0, dot)
    let val = raw.slice(dot + 1)
    let negate = false
    if (op === 'not') {
      negate = true
      const d2 = val.indexOf('.')
      op = val.slice(0, d2)
      val = val.slice(d2 + 1)
    }
    const cell = row[key]
    let ok
    switch (op) {
      case 'eq': ok = String(cell) === val; break
      case 'neq': ok = String(cell) !== val; break
      case 'gt': ok = cell > val; break
      case 'gte': ok = cell >= val; break
      case 'lt': ok = cell < val; break
      case 'lte': ok = cell <= val; break
      case 'is': ok = cell === parseValue(val) || (val === 'null' && cell === undefined); break
      case 'in': ok = val.replace(/^\(|\)$/g, '').split(',').map((x) => x.replace(/^"|"$/g, '')).includes(String(cell)); break
      default: ok = true
    }
    if (negate ? ok : !ok) return false
  }
  return true
}

function sortRows(rows, order) {
  if (!order) return rows
  const keys = order.split(',').map((k) => {
    const [col, dir, nulls] = k.split('.')
    return { col, desc: dir === 'desc', nullsFirst: nulls === 'nullsfirst' }
  })
  return [...rows].sort((a, b) => {
    for (const { col, desc } of keys) {
      const x = a[col], y = b[col]
      if (x === y) continue
      if (x == null) return 1
      if (y == null) return -1
      return (x < y ? -1 : 1) * (desc ? -1 : 1)
    }
    return 0
  })
}

/**
 * Liga o Supabase simulado à página.
 * @param page página do Playwright
 * @param db objeto { tabela: [linhas] } (é alterado pelas gravações)
 * @param opts { user: {id, email}, rpc: { nome: (args, db) => resultado }, log: bool }
 */
export async function mockSupabase(page, db, opts = {}) {
  const user = opts.user
  if (user) {
    const session = {
      access_token: 'teste.teste.teste',
      refresh_token: 'teste',
      token_type: 'bearer',
      expires_in: 3600 * 24 * 365,
      expires_at: Math.floor(Date.now() / 1000) + 3600 * 24 * 365,
      user: { id: user.id, email: user.email ?? 'teste@example.com', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {} },
    }
    await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [`sb-${REF}-auth-token`, JSON.stringify(session)])
  }

  await page.route(`${SUPABASE_URL}/**`, async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const method = req.method()
    const json = (body, status = 200, headers = {}) =>
      route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', ...headers }, body: JSON.stringify(body) })

    if (method === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } })

    if (url.pathname.startsWith('/auth/v1/')) {
      if (url.pathname.endsWith('/user')) return json(user ?? {})
      if (url.pathname.endsWith('/logout')) return json({})
      return json({})
    }
    if (url.pathname.startsWith('/storage/v1/')) {
      if (url.pathname.includes('/object/sign/')) {
        const body = req.postDataJSON?.() ?? {}
        return json((body.paths ?? []).map((p) => ({ path: p, signedUrl: `/teste/${p}`, error: null })))
      }
      return json({ Key: 'teste' })
    }

    const m = url.pathname.match(/^\/rest\/v1\/(rpc\/)?([a-z_]+)$/)
    if (!m) return json({ message: 'rota não simulada' }, 404)
    const [, isRpc, name] = m
    const params = [...url.searchParams.entries()]
    const single = (req.headers()['accept'] ?? '').includes('vnd.pgrst.object')
    const prefer = req.headers()['prefer'] ?? ''
    if (opts.log) console.log(method, name, url.search)

    if (isRpc) {
      const fn = opts.rpc?.[name]
      if (!fn) return json({ message: `RPC ${name} não simulada` }, 404)
      try {
        return json(await fn(req.postDataJSON() ?? {}, db) ?? null)
      } catch (e) {
        return json({ message: e.message, code: 'P0001' }, 400)
      }
    }

    const table = (db[name] ??= [])
    if (method === 'GET' || method === 'HEAD') {
      let rows = sortRows(table.filter((r) => matches(r, params)), url.searchParams.get('order'))
      const limit = url.searchParams.get('limit')
      if (limit) rows = rows.slice(0, Number(limit))
      if (single) return rows.length ? json(rows[0]) : json(null, rows.length ? 200 : 406)
      return json(rows)
    }
    if (method === 'POST') {
      let body = req.postDataJSON()
      body = Array.isArray(body) ? body : [body]
      const upsert = prefer.includes('resolution=')
      const conflict = url.searchParams.get('on_conflict')?.split(',')
      const out = []
      for (const b of body) {
        const keys = conflict ?? PRIMARY_KEYS[name] ?? (b.id ? ['id'] : null)
        const existing = upsert && keys ? table.find((r) => keys.every((k) => r[k] === b[k])) : null
        if (existing) {
          if (!prefer.includes('ignore-duplicates')) Object.assign(existing, b)
          out.push(existing)
        } else {
          const row = { id: uuid(), created_at: new Date().toISOString(), ...b }
          table.push(row)
          out.push(row)
        }
      }
      if (prefer.includes('return=representation')) return json(single ? out[0] : out, 201)
      return route.fulfill({ status: 201, headers: { 'access-control-allow-origin': '*' } })
    }
    if (method === 'PATCH') {
      const patch = req.postDataJSON()
      const rows = table.filter((r) => matches(r, params))
      rows.forEach((r) => Object.assign(r, patch))
      if (prefer.includes('return=representation')) return json(single ? rows[0] : rows)
      return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } })
    }
    if (method === 'DELETE') {
      const keep = table.filter((r) => !matches(r, params))
      db[name] = keep
      return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } })
    }
    return json({ message: 'método não simulado' }, 405)
  })
}

/** Tira capturas nos dois temas e em computador e celular. */
export async function shootAll(browser, { name, path, setup, outDir, devices = ['computador', 'celular'], themes = ['claro', 'escuro'], before }) {
  const shots = []
  for (const device of devices) {
    for (const theme of themes) {
      const ctx = await browser.newContext({
        viewport: device === 'celular' ? { width: 390, height: 844 } : { width: 1366, height: 900 },
        deviceScaleFactor: 1,
        colorScheme: theme === 'escuro' ? 'dark' : 'light',
      })
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      await setup(page)
      await page.goto(`http://localhost:5173${path}`)
      await page.waitForLoadState('networkidle')
      if (before) await before(page)
      await page.waitForTimeout(300)
      const file = `${outDir}/${name}-${device}-${theme}.png`
      await page.screenshot({ path: file, fullPage: true })
      shots.push({ file, errors })
      await ctx.close()
    }
  }
  return shots
}
