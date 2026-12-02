/**
 * SOMENTE PARA TESTE VISUAL. Pessoas e dados de TESTE, claramente fictícios.
 * O catálogo-base é lido do banco local de teste (rode antes
 * ./supabase/test/rodar_teste.sh), então é o mesmo da migração 0006.
 */
import { execSync } from 'node:child_process'

export const MENTOR = { id: '00000000-0000-4000-a000-0000000000a0', email: 'mentor.teste@example.com' }
export const ALUNO = { id: '00000000-0000-4000-a000-0000000000a1', email: 'aluno.teste@example.com' }

function sql(query) {
  const cmd = `psql -At -d teste_rls -c ${JSON.stringify(query)}`
  const out = execSync(process.getuid() === 0 ? `su postgres -c '${cmd.replace(/'/g, `'\\''`)}'` : cmd).toString().trim()
  return JSON.parse(out || '[]')
}

/** Catálogo-base como está no banco de teste (sem os itens criados pelos testes de segurança). */
export function baseCatalog() {
  return {
    subjects: sql(`select coalesce(json_agg(s), '[]') from (select id, mentor_id, name, area, position, archived_at from public.subjects where mentor_id is null) s`),
    topics: sql(`select coalesce(json_agg(t), '[]') from (select id, subject_id, mentor_id, name, position, archived_at from public.topics where mentor_id is null) t`),
  }
}

export function mentorDb() {
  const { subjects, topics } = baseCatalog()
  return {
    profiles: [
      { id: MENTOR.id, role: 'mentor', full_name: 'Mentor de Teste', mentor_id: null },
      { id: ALUNO.id, role: 'aluno', full_name: 'Aluna de Teste', mentor_id: MENTOR.id },
    ],
    mentor_settings: [{ mentor_id: MENTOR.id, brand_name: '', brand_hue: null, brand_saturation: 1, attention_below_percent: 50, attention_after_days: 3, missing_after_days: 7 }],
    subjects,
    topics,
    catalog_hidden: [],
  }
}

/** Banco do mentor com uma lista "só gabarito" de 12 questões (dados de TESTE). */
export function mentorDbWithList({ withKeys = true } = {}) {
  const db = mentorDb()
  const quimica = db.subjects.find((s) => s.name === 'Química')
  const t = (name) => db.topics.find((x) => x.name === name && x.subject_id === quimica.id).id
  const eq = t('Equilíbrio químico')
  const ion = t('Equilíbrio iônico (pH e pOH)')
  db.materials = [{ id: 'mat-1', mentor_id: MENTOR.id, title: 'Apostila de Química — Volume 2', subject: 'Química', kind: 'link', url: 'https://example.com/apostila', storage_path: null, size_kb: null, note: null, created_at: '2026-11-20T10:00:00Z' }]
  db.material_assignments = []
  db.exercise_lists = [
    { id: 'lista-1', mentor_id: MENTOR.id, title: 'Lista 04 — Equilíbrio químico', subject_id: quimica.id, topic_id: eq, instructions: 'Revise a teoria de Kc antes. Faça sem consulta e marque o tempo.', source_material_id: 'mat-1', source_note: 'Págs. 120 a 124', created_at: '2026-11-28T10:00:00Z', archived_at: null },
    { id: 'lista-2', mentor_id: MENTOR.id, title: 'Revisão — Estequiometria', subject_id: quimica.id, topic_id: t('Estequiometria'), instructions: '', source_material_id: null, source_note: null, created_at: '2026-11-21T10:00:00Z', archived_at: null },
  ]
  db.questions = []
  db.list_questions = []
  db.answer_keys = []
  const key = 'BDACEBADCE'
  for (let i = 1; i <= 12; i++) {
    const id = `q-${i}`
    db.questions.push({ id, mentor_id: MENTOR.id, kind: 'multipla', alt_count: 5, statement: null, alternatives: null, image_paths: [], subject_id: quimica.id, topic_id: i > 8 ? ion : eq, difficulty: null, source: null, notes: null, origin: 'gabarito', review_status: 'conferida' })
    db.list_questions.push({ list_id: 'lista-1', question_id: id, position: i, label: String(i) })
    if (withKeys && i <= 10) db.answer_keys.push({ question_id: id, mentor_id: MENTOR.id, answer: key[i - 1], annulled: false })
  }
  // Uma questão com enunciado e fórmula
  db.questions[0].statement = 'Para a reação $N_2 + 3H_2 \\rightleftharpoons 2NH_3$, a expressão correta da constante de equilíbrio é:'
  db.questions[0].origin = 'manual'
  for (let i = 1; i <= 5; i++) {
    db.questions.push({ id: `r-${i}`, mentor_id: MENTOR.id, kind: 'multipla', alt_count: 5, statement: null, alternatives: null, image_paths: [], subject_id: quimica.id, topic_id: null, difficulty: null, source: null, notes: null, origin: 'gabarito', review_status: 'conferida' })
    db.list_questions.push({ list_id: 'lista-2', question_id: `r-${i}`, position: i, label: String(i) })
  }
  db.list_assignments = [{ id: 'atrib-1', list_id: 'lista-2', student_id: ALUNO.id, mentor_id: MENTOR.id, canceled_at: null }]
  db.attempts = []
  return db
}
