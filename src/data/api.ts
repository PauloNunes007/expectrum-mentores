/**
 * Ponto de entrada ÚNICO para os dados das telas.
 *
 * Hoje responde com os dados de exemplo (seed.ts) e guarda a trilha no
 * navegador. Quando o Supabase estiver pronto, só ESTE arquivo muda:
 * as telas continuam iguais.
 */
import { DEFAULT_RULES } from './radar'
import {
  SEED_ANNOUNCEMENTS,
  SEED_EXAMS,
  SEED_LOGS,
  SEED_MATERIALS,
  SEED_MENTOR_NAME,
  SEED_ORIENTATION,
  SEED_PHASE,
  SEED_STUDENT_NAME,
  SEED_STUDENT_PROFILES,
  SEED_STUDENT_WEEKS,
  SEED_WEEK,
  seedWeekGoals,
} from './seed'
import { todayISO, weekdayIndex } from './goals'
import type {
  Announcement,
  Checkin,
  Exam,
  GoalLog,
  MaterialAssignment,
  MaterialStatus,
  MentorStudent,
  MentorWeek,
  RadarRules,
  StoredAnnouncement,
  StudentHome,
  StudentTrack,
  WeekOrientation,
  WeekPlan,
  WeeklyGoal,
} from './types'

/** Aluno de exemplo que está "conectado" do lado do aluno. */
const CURRENT_STUDENT_ID = 'ana'

/** Indica para as telas que os dados ainda são de exemplo. */
export const USING_EXAMPLE_DATA = true

const TRACK_KEY = 'exemplo:trilha'

/** Pequena espera para simular a rede e exercitar os estados de carregamento. */
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms))

export async function listExams(): Promise<Exam[]> {
  await wait()
  return SEED_EXAMS
}

export async function getStudentTrack(): Promise<StudentTrack | null> {
  await wait(150)
  try {
    const raw = localStorage.getItem(TRACK_KEY)
    return raw ? (JSON.parse(raw) as StudentTrack) : null
  } catch {
    return null
  }
}

export async function saveStudentTrack(track: StudentTrack): Promise<void> {
  await wait()
  try {
    localStorage.setItem(TRACK_KEY, JSON.stringify(track))
  } catch {
    throw new Error('Não foi possível salvar sua trilha neste navegador.')
  }
}

export async function getStudentHome(): Promise<StudentHome> {
  const track = await getStudentTrack()
  await wait()
  return { studentName: SEED_STUDENT_NAME, mentorName: SEED_MENTOR_NAME, phase: SEED_PHASE, track }
}

/** Pessoa conectada (por enquanto, de exemplo). */
export function getCurrentUser() {
  return { name: SEED_STUDENT_NAME, role: 'Aluna' }
}

/* ---------- Metas da semana ---------- */

/** Registros feitos neste navegador. `null` = desmarcado (anula o exemplo). */
const LOGS_KEY = 'exemplo:registros'

function readStoredLogs(): Record<string, GoalLog | null> {
  try {
    return JSON.parse(localStorage.getItem(LOGS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function writeStoredLogs(logs: Record<string, GoalLog | null>) {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs))
  } catch {
    throw new Error('Não foi possível salvar neste navegador.')
  }
}

/** Registros do aluno conectado (exemplo + o que foi marcado neste navegador). */
function currentStudentLogs(goals: WeeklyGoal[]): GoalLog[] {
  const stored = readStoredLogs()
  const logs: GoalLog[] = []
  for (const g of goals) {
    const log = g.id in stored ? stored[g.id] : SEED_LOGS.find((l) => l.goalId === g.id)
    if (log) logs.push(log)
  }
  return logs
}

export async function getWeekPlan(weekStart: string): Promise<WeekPlan> {
  await wait()
  // Só aparece para o aluno o que o mentor publicou.
  const week = readWeek(CURRENT_STUDENT_ID, weekStart)
  const goals = week.published ? week.goals : []
  return { weekStart, mentorName: SEED_MENTOR_NAME, goals, logs: currentStudentLogs(goals) }
}

/** Marca como feita ou atualiza o registro (tempo, questões, acertos, tema). */
export async function saveGoalLog(log: GoalLog): Promise<GoalLog> {
  await wait(200)
  const stored = readStoredLogs()
  stored[log.goalId] = log
  writeStoredLogs(stored)
  return log
}

export async function undoGoal(goalId: string): Promise<void> {
  await wait(200)
  const stored = readStoredLogs()
  stored[goalId] = null
  writeStoredLogs(stored)
}

/* ---------- Orientação do mentor ---------- */

export async function getWeekOrientation(weekStart = SEED_WEEK): Promise<WeekOrientation | null> {
  await wait(150)
  const week = readWeek(CURRENT_STUDENT_ID, weekStart)
  if (!week.published || !week.orientation.trim()) return null
  return { mentorName: SEED_MENTOR_NAME, text: week.orientation, videoUrl: SEED_ORIENTATION.videoUrl }
}

/* ---------- Check-in semanal ---------- */

const CHECKIN_KEY = 'exemplo:checkins'

function readCheckins(): Record<string, Checkin> {
  try {
    return JSON.parse(localStorage.getItem(CHECKIN_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export async function getCheckin(weekStart: string): Promise<Checkin | null> {
  await wait(150)
  return readCheckins()[weekStart] ?? null
}

export async function saveCheckin(checkin: Checkin): Promise<void> {
  await wait()
  const all = readCheckins()
  all[checkin.weekStart] = checkin
  try {
    localStorage.setItem(CHECKIN_KEY, JSON.stringify(all))
  } catch {
    throw new Error('Não foi possível salvar o check-in neste navegador.')
  }
}

/* ---------- Materiais ---------- */

const MATERIALS_KEY = 'exemplo:materiais'

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error('Não foi possível salvar neste navegador.')
  }
}

export async function listMaterials(): Promise<MaterialAssignment[]> {
  await wait()
  const stored = readJSON<Record<string, { status: MaterialStatus; statusOn?: string }>>(MATERIALS_KEY, {})
  return SEED_MATERIALS.map((m) => ({ ...m, ...(stored[m.material.id] ?? {}) }))
}

export async function setMaterialStatus(materialId: string, status: MaterialStatus): Promise<void> {
  await wait(150)
  const stored = readJSON<Record<string, { status: MaterialStatus; statusOn?: string }>>(MATERIALS_KEY, {})
  stored[materialId] = { status, statusOn: todayISO() }
  writeJSON(MATERIALS_KEY, stored)
}

/* ---------- Mural ---------- */

const READ_KEY = 'exemplo:avisos-lidos'
/** Avisa outras partes da tela (ex.: o sino) que a contagem de não lidos mudou. */
export const MURAL_EVENT = 'mural-atualizado'

const EXTRA_NOTICES_KEY = 'exemplo:avisos-novos'

function readExtraNotices(): StoredAnnouncement[] {
  return readJSON<StoredAnnouncement[]>(EXTRA_NOTICES_KEY, [])
}

/** Avisos do aluno conectado: os de exemplo + os novos (para ele ou para todos). */
export async function listAnnouncements(): Promise<Announcement[]> {
  await wait(200)
  const read = new Set(readJSON<string[]>(READ_KEY, []))
  const extra = readExtraNotices().filter((a) => a.studentId === null || a.studentId === CURRENT_STUDENT_ID)
  return [...extra, ...SEED_ANNOUNCEMENTS]
    .map((a) => ({ ...a, read: a.read || read.has(a.id) }))
    .sort((a, b) => b.publishedOn.localeCompare(a.publishedOn))
}

export async function markAnnouncementsRead(ids: string[]): Promise<void> {
  const read = new Set(readJSON<string[]>(READ_KEY, []))
  ids.forEach((id) => read.add(id))
  writeJSON(READ_KEY, [...read])
  window.dispatchEvent(new Event(MURAL_EVENT))
}

/* =========================================================
   Lado do mentor
   ========================================================= */

export function getCurrentMentor() {
  return { name: SEED_MENTOR_NAME, role: 'Mentor' }
}

/* ---------- Semanas montadas pelo mentor ---------- */

const WEEKS_KEY = 'exemplo:semanas'
type StoredWeeks = Record<string, { goals: WeeklyGoal[]; orientation: string }>
const weekKey = (studentId: string, weekStart: string) => `${studentId}|${weekStart}`

/** Semana de um aluno: a publicada neste navegador ou, se não houver, a de exemplo. */
function readWeek(studentId: string, weekStart: string): MentorWeek {
  const stored = readJSON<StoredWeeks>(WEEKS_KEY, {})[weekKey(studentId, weekStart)]
  if (stored) return { studentId, weekStart, ...stored, published: true }
  const goals = seedWeekGoals(studentId, weekStart)
  const orientation = studentId === CURRENT_STUDENT_ID && weekStart === SEED_WEEK ? SEED_ORIENTATION.text : ''
  return { studentId, weekStart, goals, orientation, published: goals.length > 0 }
}

/** Registros de um aluno numa semana (a Ana usa os registros reais do lado do aluno). */
function studentLogs(studentId: string, goals: WeeklyGoal[]): GoalLog[] {
  if (studentId === CURRENT_STUDENT_ID) return currentStudentLogs(goals)
  const ids = new Set(goals.map((g) => g.id))
  return (SEED_STUDENT_WEEKS[studentId]?.logs ?? []).filter((l) => ids.has(l.goalId))
}

export async function getMentorWeek(studentId: string, weekStart: string): Promise<MentorWeek> {
  await wait()
  return readWeek(studentId, weekStart)
}

/**
 * Publica a semana do aluno. Se ela já estava publicada, gera um aviso
 * automático de "planejamento alterado" no mural do aluno.
 */
export async function saveMentorWeek(studentId: string, weekStart: string, goals: WeeklyGoal[], orientation: string) {
  await wait()
  const before = readWeek(studentId, weekStart)
  const all = readJSON<StoredWeeks>(WEEKS_KEY, {})
  all[weekKey(studentId, weekStart)] = { goals, orientation }
  writeJSON(WEEKS_KEY, all)

  const noticeSent = before.published && before.goals.length > 0
  if (noticeSent) {
    const notice: StoredAnnouncement = {
      id: `aviso-${Date.now()}`,
      kind: 'planejamento',
      audience: 'voce',
      studentId,
      title: 'Suas metas da semana foram ajustadas',
      body: `Seu mentor atualizou o planejamento da semana. Agora são ${goals.length} metas. Confira na tela de Metas.`,
      publishedOn: todayISO(),
      read: false,
    }
    writeJSON(EXTRA_NOTICES_KEY, [notice, ...readExtraNotices()])
    window.dispatchEvent(new Event(MURAL_EVENT))
  }
  return { noticeSent }
}

/* ---------- Alunos do mentor ---------- */

/** Monta o resumo do aluno a partir das metas e registros da semana atual. */
function summarize(studentId: string): MentorStudent | null {
  const p = SEED_STUDENT_PROFILES.find((x) => x.id === studentId)
  if (!p) return null
  const week = readWeek(studentId, SEED_WEEK)
  const goals = week.published ? week.goals : []
  const logs = studentLogs(studentId, goals)
  const t = weekdayIndex(todayISO())
  const dueIds = new Set(goals.filter((g) => g.day !== null && g.day < t).map((g) => g.id))
  const lastThisWeek = logs.map((l) => l.doneOn).sort().pop()
  const seedLast = p.lastLogDaysAgo === null ? null : addDaysISO(todayISO(), -p.lastLogDaysAgo)
  return {
    id: p.id,
    name: p.name,
    course: p.course,
    focusExamName: p.focusExamName,
    phase: p.phase,
    hoursPerDay: p.hoursPerDay,
    goalsTotal: goals.length,
    goalsDue: dueIds.size,
    goalsDone: logs.length,
    goalsDueDone: logs.filter((l) => dueIds.has(l.goalId)).length,
    minutesStudied: logs.reduce((s, l) => s + (l.minutes ?? 0), 0),
    minutesPlanned: goals.reduce((s, g) => s + g.estimatedMinutes, 0),
    lastLogOn: lastThisWeek ?? seedLast,
    checkin: p.checkin ? { ...p.checkin, weekStart: SEED_WEEK, sentAt: todayISO() } : null,
    materials: p.materials,
    history: p.history.map((percent, i) => ({ weekStart: addDaysISO(SEED_WEEK, -7 * (p.history.length - i)), percent })),
  }
}

function addDaysISO(iso: string, days: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export async function listMentorStudents(): Promise<MentorStudent[]> {
  await wait()
  return SEED_STUDENT_PROFILES.map((p) => summarize(p.id)!)
}

export async function getMentorStudent(id: string): Promise<{ student: MentorStudent; week: WeekPlan } | null> {
  await wait()
  const student = summarize(id)
  if (!student) return null
  const week = readWeek(id, SEED_WEEK)
  const goals = week.published ? week.goals : []
  return { student, week: { weekStart: SEED_WEEK, mentorName: SEED_MENTOR_NAME, goals, logs: studentLogs(id, goals) } }
}

const RULES_KEY = 'exemplo:regras-radar'

export async function getRadarRules(): Promise<RadarRules> {
  await wait(100)
  return { ...DEFAULT_RULES, ...readJSON<Partial<RadarRules>>(RULES_KEY, {}) }
}

export async function saveRadarRules(rules: RadarRules): Promise<void> {
  await wait()
  writeJSON(RULES_KEY, rules)
}
