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
