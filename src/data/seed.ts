/**
 * ⚠️ DADOS DE EXEMPLO — NÃO SÃO REAIS.
 *
 * Usados só enquanto o banco (Supabase) não está ligado. As datas são
 * calculadas a partir de HOJE (hoje + N dias), justamente para nunca
 * parecerem datas oficiais. As datas reais virão da tabela `exams`,
 * preenchida a partir dos editais.
 */
import type { Exam, Phase } from './types'

function daysFromToday(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function stage(examId: string, id: string, label: string, offsetDays: number) {
  return { id: `${examId}-${id}`, examId, stage: label, date: daysFromToday(offsetDays), isExample: true }
}

export const SEED_EXAMS: Exam[] = [
  {
    id: 'enem',
    name: 'ENEM',
    fullName: 'Exame Nacional do Ensino Médio',
    stages: [stage('enem', 'dia1', '1º dia', 40), stage('enem', 'dia2', '2º dia', 47)],
  },
  {
    id: 'fuvest',
    name: 'Fuvest',
    fullName: 'Fuvest (USP)',
    stages: [stage('fuvest', 'f1', '1ª fase', 54), stage('fuvest', 'f2', '2ª fase', 96)],
  },
  {
    id: 'unicamp',
    name: 'Unicamp',
    fullName: 'Vestibular Unicamp',
    stages: [stage('unicamp', 'f1', '1ª fase', 61), stage('unicamp', 'f2', '2ª fase', 110)],
  },
  {
    id: 'unesp',
    name: 'Unesp',
    fullName: 'Vestibular Unesp',
    stages: [stage('unesp', 'f1', '1ª fase', 68), stage('unesp', 'f2', '2ª fase', 118)],
  },
  {
    id: 'uerj',
    name: 'UERJ',
    fullName: 'Vestibular UERJ',
    stages: [stage('uerj', 'eq', 'Exame de Qualificação', 25), stage('uerj', 'ed', 'Exame Discursivo', 75)],
  },
  {
    id: 'ufrj',
    name: 'UFRJ',
    fullName: 'Seleção UFRJ',
    stages: [stage('ufrj', 'sel', 'Seleção', 40)],
  },
]

export const SEED_MENTOR_NAME = 'Mentor de exemplo'
export const SEED_PHASE: Phase = 'aprofundamento'

export const SEED_STUDENT_NAME = 'Aluno de exemplo'
