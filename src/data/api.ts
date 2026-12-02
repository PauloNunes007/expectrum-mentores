/**
 * Ponto de entrada ÚNICO para os dados das telas.
 *
 * Hoje responde com os dados de exemplo (seed.ts) e guarda a trilha no
 * navegador. Quando o Supabase estiver pronto, só ESTE arquivo muda:
 * as telas continuam iguais.
 */
import { SEED_MENTOR_STUDENTS, SEED_STUDENT_WEEKS } from './seed'
import { DEFAULT_RULES } from './radar'
import { SEED_ANNOUNCEMENTS, SEED_EXAMS, SEED_GOALS, SEED_LOGS, SEED_MATERIALS, SEED_MENTOR_NAME, SEED_ORIENTATION, SEED_PHASE, SEED_STUDENT_NAME } from './seed'
import { todayISO } from './goals'
import type { MentorStudent, RadarRules } from './types'
import type { Announcement, Checkin, Exam, GoalLog, MaterialAssignment, MaterialStatus, StudentHome, StudentTrack, WeekOrientation, WeekPlan } from './types'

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

export async function getWeekPlan(weekStart: string): Promise<WeekPlan> {
  await wait()
  const goals = SEED_GOALS.filter((g) => g.weekStart === weekStart)
  const stored = readStoredLogs()
  const logs: GoalLog[] = []
  for (const g of goals) {
    const log = g.id in stored ? stored[g.id] : SEED_LOGS.find((l) => l.goalId === g.id)
    if (log) logs.push(log)
  }
  return { weekStart, mentorName: SEED_MENTOR_NAME, goals, logs }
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

export async function getWeekOrientation(): Promise<WeekOrientation | null> {
  await wait(150)
  return { mentorName: SEED_MENTOR_NAME, ...SEED_ORIENTATION }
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

export async function listAnnouncements(): Promise<Announcement[]> {
  await wait(200)
  const read = new Set(readJSON<string[]>(READ_KEY, []))
  return SEED_ANNOUNCEMENTS.map((a) => ({ ...a, read: a.read || read.has(a.id) })).sort((a, b) =>
    b.publishedOn.localeCompare(a.publishedOn),
  )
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

export async function listMentorStudents(): Promise<MentorStudent[]> {
  await wait()
  return SEED_MENTOR_STUDENTS
}

export async function getMentorStudent(id: string): Promise<{ student: MentorStudent; week: WeekPlan } | null> {
  await wait()
  const student = SEED_MENTOR_STUDENTS.find((s) => s.id === id)
  if (!student) return null
  const w = SEED_STUDENT_WEEKS[id]
  return { student, week: { weekStart: w.goals[0]?.weekStart ?? '', mentorName: SEED_MENTOR_NAME, goals: w.goals, logs: w.logs } }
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
