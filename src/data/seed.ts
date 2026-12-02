/**
 * ⚠️ DADOS DE EXEMPLO — NÃO SÃO REAIS.
 *
 * Usados só enquanto o banco (Supabase) não está ligado. As datas são
 * calculadas a partir de HOJE (hoje + N dias), justamente para nunca
 * parecerem datas oficiais. As datas reais virão da tabela `exams`,
 * preenchida a partir dos editais.
 */
import type { Announcement, Exam, GoalLog, Material, MaterialStatus, Phase, WeeklyGoal } from './types'
import { addDays, startOfWeek, todayISO, weekdayIndex } from './goals'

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

export const SEED_STUDENT_NAME = 'Ana Souza'

/** Orientação da semana escrita pelo mentor (EXEMPLO). */
export const SEED_ORIENTATION = {
  text: 'Nesta semana o foco é ganhar ritmo em exatas. Faça as listas de Matemática antes da Física e anote as dúvidas para a nossa conversa de sexta.',
  /** Link de vídeo de boas-vindas (YouTube). Vazio = sem vídeo. */
  videoUrl: '',
}

/* ---------- Metas da semana (EXEMPLO) ----------
   Sempre geradas para a semana ATUAL. Metas de dias que já passaram
   aparecem como feitas, exceto uma, para mostrar o estado "atrasada". */

const WEEK = startOfWeek()

type SeedGoal = Omit<WeeklyGoal, 'id' | 'weekStart'>
const SEED_GOAL_LIST: SeedGoal[] = [
  { day: 0, subject: 'Matemática', kind: 'fechada', topic: 'Funções', quantity: 30, unit: 'questoes', estimatedMinutes: 60 },
  { day: 0, subject: 'Redação', kind: 'fechada', topic: 'Proposta da semana', quantity: 1, unit: 'redacoes', estimatedMinutes: 60 },
  { day: 1, subject: 'Física', kind: 'flexivel', quantity: 3, unit: 'blocos', estimatedMinutes: 90 },
  { day: 1, subject: 'Biologia', kind: 'fechada', topic: 'Citologia', quantity: 20, unit: 'questoes', estimatedMinutes: 45 },
  { day: 2, subject: 'Química', kind: 'flexivel', quantity: 40, unit: 'questoes', estimatedMinutes: 60 },
  { day: 2, subject: 'História', kind: 'fechada', topic: 'Brasil Colônia', quantity: 12, unit: 'paginas', estimatedMinutes: 45 },
  { day: 3, subject: 'Matemática', kind: 'fechada', topic: 'Geometria plana', quantity: 25, unit: 'questoes', estimatedMinutes: 60 },
  { day: 3, subject: 'Português', kind: 'flexivel', quantity: 30, unit: 'questoes', estimatedMinutes: 45 },
  { day: 4, subject: 'Geografia', kind: 'fechada', topic: 'Climatologia', quantity: 20, unit: 'questoes', estimatedMinutes: 45 },
  { day: 4, subject: 'Física', kind: 'fechada', topic: 'Cinemática', quantity: 20, unit: 'questoes', estimatedMinutes: 60 },
  { day: 5, subject: 'Revisão', kind: 'flexivel', quantity: 2, unit: 'blocos', estimatedMinutes: 60 },
  { day: null, subject: 'Inglês', kind: 'flexivel', quantity: 20, unit: 'questoes', estimatedMinutes: 30 },
]

export const SEED_GOALS: WeeklyGoal[] = SEED_GOAL_LIST.map((g, i) => ({ ...g, id: `exemplo-meta-${i + 1}`, weekStart: WEEK }))

function seedLogs(): GoalLog[] {
  const t = weekdayIndex(todayISO())
  const past = SEED_GOALS.filter((g) => g.day !== null && g.day < t)
  // Deixa a última meta de dia passado sem registro (vira "atrasada").
  return past.slice(0, -1).map((g, i) => ({
    goalId: g.id,
    doneOn: addDays(WEEK, g.day!),
    minutes: g.estimatedMinutes + (i % 2 === 0 ? 10 : -5),
    ...(g.unit === 'questoes' ? { questions: g.quantity, correct: Math.round(g.quantity * 0.7) } : {}),
  }))
}
export const SEED_LOGS: GoalLog[] = seedLogs()

/* ---------- Materiais (EXEMPLO) ----------
   Os links apontam para example.com, um endereço reservado para exemplos. */
const ago = (days: number) => addDays(todayISO(), -days)

export const SEED_MATERIALS: Array<{ material: Material; sentOn: string; status: MaterialStatus; statusOn?: string }> = [
  {
    material: { id: 'exemplo-mat-1', title: 'Lista de funções: nível ENEM', subject: 'Matemática', kind: 'pdf', url: 'https://example.com/lista-funcoes.pdf', sizeKb: 2400, note: 'Faça antes da meta de quinta.' },
    sentOn: ago(1),
    status: 'nao-aberto',
  },
  {
    material: { id: 'exemplo-mat-2', title: 'Resumo de termologia', subject: 'Física', kind: 'link', url: 'https://example.com/resumo-termologia' },
    sentOn: ago(2),
    status: 'nao-aberto',
  },
  {
    material: { id: 'exemplo-mat-3', title: 'Modelo de redação: estrutura dissertativa', subject: 'Redação', kind: 'pdf', url: 'https://example.com/modelo-redacao.pdf', sizeKb: 860 },
    sentOn: ago(4),
    status: 'aberto',
    statusOn: ago(3),
  },
  {
    material: { id: 'exemplo-mat-4', title: 'Mapa mental de citologia', subject: 'Biologia', kind: 'link', url: 'https://example.com/mapa-citologia', note: 'Use para revisar antes das 20 questões.' },
    sentOn: ago(6),
    status: 'aberto',
    statusOn: ago(5),
  },
  {
    material: { id: 'exemplo-mat-5', title: 'Cronologia do Brasil Colônia', subject: 'História', kind: 'pdf', url: 'https://example.com/brasil-colonia.pdf', sizeKb: 1250 },
    sentOn: ago(9),
    status: 'concluido',
    statusOn: ago(7),
  },
]

/* ---------- Mural (EXEMPLO) ---------- */
export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'exemplo-aviso-1',
    kind: 'planejamento',
    audience: 'voce',
    title: 'Suas metas da semana foram ajustadas',
    body: 'Troquei a meta de Química de quarta para 40 questões com tema livre. O tempo estimado continua o mesmo.',
    publishedOn: ago(1),
    read: false,
  },
  {
    id: 'exemplo-aviso-2',
    kind: 'aviso',
    audience: 'todos',
    title: 'Conversa de dúvidas na sexta',
    body: 'Nesta sexta teremos uma conversa em grupo para tirar dúvidas de exatas. Anote as suas durante a semana.',
    publishedOn: ago(2),
    read: false,
  },
  {
    id: 'exemplo-aviso-3',
    kind: 'aviso',
    audience: 'todos',
    title: 'Boas-vindas à plataforma',
    body: 'Aqui você encontra suas metas, materiais e avisos. Marque o que fizer ao longo do dia: isso me ajuda a ajustar o seu plano.',
    publishedOn: ago(8),
    read: true,
  },
]
