/**
 * ⚠️ DADOS DE EXEMPLO — NÃO SÃO REAIS.
 *
 * Usados só enquanto o banco (Supabase) não está ligado. As datas são
 * calculadas a partir de HOJE (hoje + N dias), justamente para nunca
 * parecerem datas oficiais. As datas reais virão da tabela `exams`,
 * preenchida a partir dos editais.
 */
import type { Announcement, Checkin, Exam, GoalLog, Material, MaterialStatus, Phase, WeeklyGoal } from './types'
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

export const SEED_MENTOR_NAME = 'Carlos Andrade'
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

/* ---------- Alunos do mentor (EXEMPLO) ----------
   Cada perfil descreve o comportamento do aluno na semana; as metas e os
   registros são gerados a partir do mesmo modelo de metas. A Ana é a
   mesma aluna do lado do aluno (usa SEED_GOALS e SEED_LOGS). */
export interface SeedStudentProfile {
  id: string
  name: string
  course: string
  focusExamName: string
  phase: Phase
  hoursPerDay: number
  /** Fração das metas vencidas que o aluno fez (0 a 1). */
  doneRatio: number
  /** Dias desde o último registro (null = nunca). */
  lastLogDaysAgo: number | null
  checkin?: Omit<Checkin, 'weekStart' | 'sentAt'>
  materials: Record<MaterialStatus, number>
  history: number[]
}

export const SEED_STUDENT_PROFILES: SeedStudentProfile[] = [
  { id: 'ana', name: 'Ana Souza', course: 'Medicina', focusExamName: 'Fuvest', phase: 'aprofundamento', hoursPerDay: 5, doneRatio: 0.67, lastLogDaysAgo: 0, materials: { 'nao-aberto': 2, aberto: 2, concluido: 1 }, history: [72, 80, 64, 85] },
  { id: 'bruno', name: 'Bruno Lima', course: 'Engenharia', focusExamName: 'Unicamp', phase: 'aprofundamento', hoursPerDay: 4, doneRatio: 1, lastLogDaysAgo: 0, checkin: { weekRating: 4, energy: 4, difficulty: 'Geometria espacial', messageToMentor: '' }, materials: { 'nao-aberto': 0, aberto: 1, concluido: 4 }, history: [90, 95, 88, 100] },
  { id: 'carla', name: 'Carla Mendes', course: 'Direito', focusExamName: 'ENEM', phase: 'base', hoursPerDay: 2, doneRatio: 0.34, lastLogDaysAgo: 1, checkin: { weekRating: 2, energy: 2, difficulty: 'Conciliar com o trabalho', messageToMentor: 'Essa semana está corrida, vou tentar recuperar no sábado.' }, materials: { 'nao-aberto': 3, aberto: 1, concluido: 1 }, history: [70, 55, 48, 40] },
  { id: 'diego', name: 'Diego Rocha', course: 'Arquitetura', focusExamName: 'Fuvest', phase: 'base', hoursPerDay: 3, doneRatio: 0, lastLogDaysAgo: 8, materials: { 'nao-aberto': 4, aberto: 0, concluido: 1 }, history: [60, 45, 20, 0] },
  { id: 'elisa', name: 'Elisa Prado', course: 'Psicologia', focusExamName: 'UERJ', phase: 'reta-final', hoursPerDay: 6, doneRatio: 0.8, lastLogDaysAgo: 4, materials: { 'nao-aberto': 1, aberto: 2, concluido: 2 }, history: [85, 82, 90, 78] },
  { id: 'felipe', name: 'Felipe Nunes', course: 'Medicina', focusExamName: 'Unicamp', phase: 'aprofundamento', hoursPerDay: 6, doneRatio: 0.9, lastLogDaysAgo: 0, checkin: { weekRating: 5, energy: 4, difficulty: '', messageToMentor: '' }, materials: { 'nao-aberto': 0, aberto: 0, concluido: 5 }, history: [88, 92, 95, 93] },
  { id: 'gabriela', name: 'Gabriela Torres', course: 'Ciência da Computação', focusExamName: 'ENEM', phase: 'aprofundamento', hoursPerDay: 4, doneRatio: 1, lastLogDaysAgo: 1, materials: { 'nao-aberto': 1, aberto: 1, concluido: 3 }, history: [75, 80, 86, 90] },
  { id: 'heitor', name: 'Heitor Campos', course: 'Odontologia', focusExamName: 'ENEM', phase: 'base', hoursPerDay: 3, doneRatio: 0, lastLogDaysAgo: null, materials: { 'nao-aberto': 5, aberto: 0, concluido: 0 }, history: [0, 0, 0, 0] },
]

/** Gera a semana atual (metas + registros) de um aluno a partir do perfil. */
function buildWeek(p: SeedStudentProfile): { goals: WeeklyGoal[]; logs: GoalLog[] } {
  if (p.id === 'ana') return { goals: SEED_GOALS, logs: SEED_LOGS }
  const t = weekdayIndex(todayISO())
  const goals = SEED_GOAL_LIST.map((g, i) => ({ ...g, id: `exemplo-${p.id}-meta-${i + 1}`, weekStart: WEEK }))
  const lastLog = p.lastLogDaysAgo === null ? null : ago(p.lastLogDaysAgo)
  const due = goals.filter((g) => g.day !== null && g.day < t)
  const doneCount = lastLog && lastLog >= WEEK ? Math.round(due.length * p.doneRatio) : 0
  const logs: GoalLog[] = due.slice(0, doneCount).map((g, i) => {
    const goalDate = addDays(WEEK, g.day!)
    return {
      goalId: g.id,
      doneOn: lastLog && goalDate > lastLog ? lastLog : goalDate,
      minutes: g.estimatedMinutes + (i % 2 ? -5 : 10),
      ...(g.unit === 'questoes' ? { questions: g.quantity, correct: Math.round(g.quantity * 0.7) } : {}),
    }
  })
  return { goals, logs }
}

export const SEED_STUDENT_WEEKS: Record<string, { goals: WeeklyGoal[]; logs: GoalLog[] }> = Object.fromEntries(
  SEED_STUDENT_PROFILES.map((p) => [p.id, buildWeek(p)]),
)

/**
 * Metas de exemplo de uma semana: a atual vem do perfil; a anterior usa o
 * mesmo modelo (para testar "duplicar semana anterior"); as outras, vazias.
 */
export function seedWeekGoals(studentId: string, weekStart: string): WeeklyGoal[] {
  if (weekStart === WEEK) return SEED_STUDENT_WEEKS[studentId]?.goals ?? []
  if (weekStart === addDays(WEEK, -7))
    return SEED_GOAL_LIST.map((g, i) => ({ ...g, id: `exemplo-${studentId}-anterior-${i + 1}`, weekStart }))
  return []
}

export const SEED_WEEK = WEEK

/* ---------- Biblioteca do mentor (EXEMPLO) ----------
   Os materiais da Ana vêm de SEED_MATERIALS; os outros alunos recebem os
   mesmos materiais com status variados, para o mentor acompanhar. */
const OTHER_STATUSES: MaterialStatus[] = ['concluido', 'aberto', 'nao-aberto']
export function seedLibrary() {
  return SEED_MATERIALS.map((m, i) => {
    const assignments: Record<string, { sentOn: string; status: MaterialStatus }> = {}
    SEED_STUDENT_PROFILES.forEach((p, j) => {
      if (p.id === 'ana') assignments.ana = { sentOn: m.sentOn, status: m.status }
      else if (p.lastLogDaysAgo === null || p.lastLogDaysAgo > 6) assignments[p.id] = { sentOn: m.sentOn, status: 'nao-aberto' }
      else assignments[p.id] = { sentOn: m.sentOn, status: OTHER_STATUSES[(i + j) % 3] }
    })
    return { ...m.material, createdOn: m.sentOn, assignments }
  })
}
