/**
 * Ponto de entrada ÚNICO para os dados das telas — agora 100% no Supabase.
 *
 * Tudo é separado por conta: as regras de segurança do banco (RLS) garantem
 * que o mentor só acessa os próprios alunos e o aluno só os próprios dados.
 * As telas não sabem de onde os dados vêm; só este arquivo fala com o banco.
 */
import { supabase } from '../lib/supabase'
import { addDays, startOfWeek, todayISO, weekdayIndex } from './goals'
import { DEFAULT_RULES } from './radar'
import type {
  Announcement,
  Checkin,
  Exam,
  GoalLog,
  GoalUnit,
  LibraryMaterial,
  Material,
  MaterialAssignment,
  MaterialStatus,
  MentorStudent,
  MentorWeek,
  Phase,
  RadarRules,
  StoredAnnouncement,
  StudentHome,
  StudentTrack,
  WeekOrientation,
  WeekPlan,
  WeeklyGoal,
} from './types'

/** As telas mostram o aviso de "dados de exemplo" só se isto for true. */
export const USING_EXAMPLE_DATA = false

/** Limite de PDF para caber no armazenamento gratuito (o mentor é incentivado a usar links). */
export const PDF_LIMIT_MB = 10

/** Avisa outras partes da tela (ex.: o sino) que a contagem de não lidos mudou. */
export const MURAL_EVENT = 'mural-atualizado'

/* =========================================================
   Apoio
   ========================================================= */

/** Transforma erros do banco em mensagens humanas. */
function fail(error: { message: string } | null): void {
  if (!error) return
  const m = error.message.toLowerCase()
  if (m.includes('fetch') || m.includes('network')) throw new Error('Sem conexão com o servidor. Confira sua internet e tente de novo.')
  if (m.includes('row-level security') || m.includes('permission denied')) throw new Error('Você não tem permissão para fazer isso.')
  throw new Error(error.message)
}

async function me(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Sua sessão expirou. Entre de novo.')
  return id
}

const PDF_BUCKET = 'materiais'
const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)

/* ---------- Conversões banco → telas ---------- */

interface GoalRow {
  id: string
  student_id: string
  week_start: string
  subject: string
  kind: 'fechada' | 'flexivel'
  topic: string | null
  quantity: number
  unit: GoalUnit
  day: number | null
  estimated_minutes: number
  position: number
}
const GOAL_COLS = 'id, student_id, week_start, subject, kind, topic, quantity, unit, day, estimated_minutes, position'
const toGoal = (r: GoalRow): WeeklyGoal => ({
  id: r.id,
  weekStart: r.week_start,
  subject: r.subject,
  kind: r.kind,
  topic: r.topic ?? undefined,
  quantity: r.quantity,
  unit: r.unit,
  day: r.day,
  estimatedMinutes: r.estimated_minutes,
})

interface LogRow {
  goal_id: string
  student_id: string
  done_on: string
  minutes: number | null
  questions: number | null
  correct: number | null
  topic: string | null
}
const toLog = (r: LogRow): GoalLog => ({
  goalId: r.goal_id,
  doneOn: r.done_on,
  minutes: r.minutes ?? undefined,
  questions: r.questions ?? undefined,
  correct: r.correct ?? undefined,
  topic: r.topic ?? undefined,
})

interface CheckinRow {
  student_id: string
  week_start: string
  week_rating: number
  energy: number
  difficulty: string
  message_to_mentor: string
  sent_at: string
}
const toCheckin = (r: CheckinRow): Checkin => ({
  weekStart: r.week_start,
  weekRating: r.week_rating,
  energy: r.energy,
  difficulty: r.difficulty,
  messageToMentor: r.message_to_mentor,
  sentAt: r.sent_at,
})

interface MaterialRow {
  id: string
  title: string
  subject: string
  kind: 'pdf' | 'link'
  url: string | null
  storage_path: string | null
  size_kb: number | null
  note: string | null
  created_at: string
}
const MATERIAL_COLS = 'id, title, subject, kind, url, storage_path, size_kb, note, created_at'

/** Endereços temporários (1 hora) para abrir PDFs privados. */
async function signedUrls(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {}
  const { data } = await supabase.storage.from(PDF_BUCKET).createSignedUrls(paths, 3600)
  return Object.fromEntries((data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path as string, d.signedUrl as string]))
}

function toMaterial(r: MaterialRow, urls: Record<string, string>): Material {
  return {
    id: r.id,
    title: r.title,
    subject: r.subject,
    kind: r.kind,
    url: r.kind === 'link' ? (r.url ?? '') : r.storage_path ? (urls[r.storage_path] ?? '') : '',
    sizeKb: r.size_kb ?? undefined,
    note: r.note ?? undefined,
  }
}

/* =========================================================
   Vestibulares (datas cadastradas pelo painel do Supabase)
   ========================================================= */

export async function listExams(): Promise<Exam[]> {
  const { data, error } = await supabase.from('exams').select('id, name, full_name, exam_stages (id, stage, exam_date)').order('name')
  fail(error)
  return (data ?? []).map((e) => ({
    id: e.id,
    name: e.name,
    fullName: e.full_name,
    stages: ((e.exam_stages ?? []) as Array<{ id: string; stage: string; exam_date: string }>)
      .map((s) => ({ id: s.id, examId: e.id, stage: s.stage, date: s.exam_date, isExample: false }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  }))
}

/* =========================================================
   Aluno
   ========================================================= */

interface TrackRow {
  student_id: string
  exam_ids: string[]
  focus_exam_id: string
  course: string
  hours_per_day: number
  phase: Phase
}
const toTrack = (r: TrackRow): StudentTrack => ({
  examIds: r.exam_ids,
  focusExamId: r.focus_exam_id,
  course: r.course,
  hoursPerDay: r.hours_per_day,
})

export async function getStudentTrack(): Promise<StudentTrack | null> {
  const uid = await me()
  const { data, error } = await supabase.from('student_tracks').select('*').eq('student_id', uid).maybeSingle()
  fail(error)
  return data ? toTrack(data as TrackRow) : null
}

export async function saveStudentTrack(track: StudentTrack): Promise<void> {
  const uid = await me()
  const { error } = await supabase.from('student_tracks').upsert({
    student_id: uid,
    exam_ids: track.examIds,
    focus_exam_id: track.focusExamId,
    course: track.course,
    hours_per_day: track.hoursPerDay,
  })
  fail(error)
}

export async function getStudentHome(): Promise<StudentHome> {
  const uid = await me()
  const [{ data: prof, error: e1 }, { data: track, error: e2 }] = await Promise.all([
    supabase.from('profiles').select('full_name, mentor_id').eq('id', uid).single(),
    supabase.from('student_tracks').select('*').eq('student_id', uid).maybeSingle(),
  ])
  fail(e1)
  fail(e2)
  let mentorName = 'seu mentor'
  if (prof?.mentor_id) {
    const { data: m } = await supabase.from('profiles').select('full_name').eq('id', prof.mentor_id).maybeSingle()
    if (m) mentorName = m.full_name
  }
  return {
    studentName: prof?.full_name ?? '',
    mentorName,
    phase: (track as TrackRow | null)?.phase ?? 'base',
    track: track ? toTrack(track as TrackRow) : null,
  }
}

/* ---------- Metas da semana (aluno) ---------- */

/** Semana publicada do aluno conectado (as regras do banco escondem as não publicadas). */
export async function getWeekPlan(weekStart: string): Promise<WeekPlan> {
  const uid = await me()
  const [{ data: goals, error: e1 }, home] = await Promise.all([
    supabase.from('weekly_goals').select(GOAL_COLS).eq('student_id', uid).eq('week_start', weekStart).order('position'),
    getStudentHome(),
  ])
  fail(e1)
  const ids = (goals ?? []).map((g) => g.id)
  let logs: GoalLog[] = []
  if (ids.length) {
    const { data, error } = await supabase.from('goal_logs').select('*').in('goal_id', ids)
    fail(error)
    logs = ((data ?? []) as LogRow[]).map(toLog)
  }
  return { weekStart, mentorName: home.mentorName, goals: ((goals ?? []) as GoalRow[]).map(toGoal), logs }
}

/** Marca como feita ou atualiza o registro (tempo, questões, acertos, tema). */
export async function saveGoalLog(log: GoalLog): Promise<GoalLog> {
  const uid = await me()
  const { error } = await supabase.from('goal_logs').upsert({
    goal_id: log.goalId,
    student_id: uid,
    done_on: log.doneOn,
    minutes: log.minutes ?? null,
    questions: log.questions ?? null,
    correct: log.correct ?? null,
    topic: log.topic ?? null,
  })
  fail(error)
  return log
}

export async function undoGoal(goalId: string): Promise<void> {
  const { error } = await supabase.from('goal_logs').delete().eq('goal_id', goalId)
  fail(error)
}

export async function getWeekOrientation(weekStart = startOfWeek()): Promise<WeekOrientation | null> {
  const uid = await me()
  const { data, error } = await supabase.from('week_plans').select('orientation').eq('student_id', uid).eq('week_start', weekStart).maybeSingle()
  fail(error)
  if (!data?.orientation?.trim()) return null
  const home = await getStudentHome()
  return { mentorName: home.mentorName, text: data.orientation, videoUrl: '' }
}

/* ---------- Check-in ---------- */

export async function getCheckin(weekStart: string): Promise<Checkin | null> {
  const uid = await me()
  const { data, error } = await supabase.from('checkins').select('*').eq('student_id', uid).eq('week_start', weekStart).maybeSingle()
  fail(error)
  return data ? toCheckin(data as CheckinRow) : null
}

export async function saveCheckin(c: Checkin): Promise<void> {
  const uid = await me()
  const { error } = await supabase.from('checkins').upsert({
    student_id: uid,
    week_start: c.weekStart,
    week_rating: c.weekRating,
    energy: c.energy,
    difficulty: c.difficulty,
    message_to_mentor: c.messageToMentor,
    sent_at: new Date().toISOString(),
  })
  fail(error)
}

/* ---------- Materiais (aluno) ---------- */

export async function listMaterials(): Promise<MaterialAssignment[]> {
  const uid = await me()
  const { data, error } = await supabase
    .from('material_assignments')
    .select(`sent_on, status, status_on, material:materials (${MATERIAL_COLS})`)
    .eq('student_id', uid)
  fail(error)
  const rows = (data ?? []) as unknown as Array<{ sent_on: string; status: MaterialStatus; status_on: string | null; material: MaterialRow | null }>
  const urls = await signedUrls(rows.flatMap((r) => (r.material?.storage_path ? [r.material.storage_path] : [])))
  return rows
    .filter((r) => r.material)
    .map((r) => ({ material: toMaterial(r.material!, urls), sentOn: r.sent_on, status: r.status, statusOn: r.status_on ?? undefined }))
}

export async function setMaterialStatus(materialId: string, status: MaterialStatus): Promise<void> {
  const uid = await me()
  const { error } = await supabase.from('material_assignments').update({ status }).eq('material_id', materialId).eq('student_id', uid)
  fail(error)
}

/* ---------- Mural (aluno) ---------- */

interface NoticeRow {
  id: string
  student_id: string | null
  kind: 'aviso' | 'planejamento'
  title: string
  body: string
  published_at: string
}

export async function listAnnouncements(): Promise<Announcement[]> {
  const uid = await me()
  const [{ data, error }, { data: reads, error: e2 }] = await Promise.all([
    supabase.from('announcements').select('id, student_id, kind, title, body, published_at').order('published_at', { ascending: false }),
    supabase.from('announcement_reads').select('announcement_id').eq('student_id', uid),
  ])
  fail(error)
  fail(e2)
  const read = new Set((reads ?? []).map((r) => r.announcement_id))
  return ((data ?? []) as NoticeRow[]).map((a) => ({
    id: a.id,
    kind: a.kind,
    audience: a.student_id ? 'voce' : 'todos',
    title: a.title,
    body: a.body,
    publishedOn: a.published_at.slice(0, 10),
    read: read.has(a.id),
  }))
}

export async function markAnnouncementsRead(ids: string[]): Promise<void> {
  const uid = await me()
  const { error } = await supabase
    .from('announcement_reads')
    .upsert(ids.map((id) => ({ announcement_id: id, student_id: uid })), { ignoreDuplicates: true })
  fail(error)
  window.dispatchEvent(new Event(MURAL_EVENT))
}

/* =========================================================
   Marca do mentor (o aluno lê a do mentor dele)
   ========================================================= */

export interface StoredBrand {
  name: string
  hue: number | null
  saturation: number
}

/** Mentor: a própria marca. Aluno: a marca do seu mentor (as regras do banco escolhem a linha). */
export async function getBrand(): Promise<StoredBrand | null> {
  const { data, error } = await supabase.from('mentor_settings').select('brand_name, brand_hue, brand_saturation').limit(1).maybeSingle()
  if (error || !data) return null
  return { name: data.brand_name ?? '', hue: data.brand_hue, saturation: Number(data.brand_saturation ?? 1) }
}

export async function saveBrandSettings(b: StoredBrand): Promise<void> {
  const uid = await me()
  const { error } = await supabase
    .from('mentor_settings')
    .upsert({ mentor_id: uid, brand_name: b.name, brand_hue: b.hue, brand_saturation: b.saturation, updated_at: new Date().toISOString() })
  fail(error)
}

/* =========================================================
   Mentor
   ========================================================= */

export async function getRadarRules(): Promise<RadarRules> {
  const uid = await me()
  const { data, error } = await supabase
    .from('mentor_settings')
    .select('attention_below_percent, attention_after_days, missing_after_days')
    .eq('mentor_id', uid)
    .maybeSingle()
  fail(error)
  if (!data) return DEFAULT_RULES
  return {
    attentionBelowPercent: data.attention_below_percent,
    attentionAfterDays: data.attention_after_days,
    missingAfterDays: data.missing_after_days,
  }
}

export async function saveRadarRules(r: RadarRules): Promise<void> {
  const uid = await me()
  const { error } = await supabase.from('mentor_settings').upsert({
    mentor_id: uid,
    attention_below_percent: r.attentionBelowPercent,
    attention_after_days: r.attentionAfterDays,
    missing_after_days: r.missingAfterDays,
    updated_at: new Date().toISOString(),
  })
  fail(error)
}

/* ---------- Alunos do mentor ---------- */

interface MentorData {
  students: MentorStudent[]
  /** Semana atual de cada aluno (só metas publicadas) */
  weeks: Record<string, { goals: WeeklyGoal[]; logs: GoalLog[] }>
}

/**
 * Junta tudo o que o painel precisa: perfis, trilhas, metas e registros das
 * últimas 5 semanas, check-ins da semana e materiais. As regras do banco já
 * limitam tudo aos alunos deste mentor.
 */
async function loadMentorData(onlyStudent?: string): Promise<MentorData> {
  const week = startOfWeek()
  const from = addDays(week, -28)
  const only = (q: any) => (onlyStudent ? q.eq('student_id', onlyStudent) : q)

  let profQ = supabase.from('profiles').select('id, full_name').eq('role', 'aluno')
  if (onlyStudent) profQ = profQ.eq('id', onlyStudent)
  const [profiles, tracks, plans, goals, logs, checkins, assigns, exams] = await Promise.all([
    profQ.order('full_name'),
    only(supabase.from('student_tracks').select('*')),
    only(supabase.from('week_plans').select('student_id, week_start, published_at').gte('week_start', from)),
    only(supabase.from('weekly_goals').select(GOAL_COLS).gte('week_start', from).order('position')),
    only(supabase.from('goal_logs').select('*').order('done_on', { ascending: false })),
    only(supabase.from('checkins').select('*').eq('week_start', week)),
    only(supabase.from('material_assignments').select('student_id, status')),
    supabase.from('exams').select('id, name'),
  ])
  for (const r of [profiles, tracks, plans, goals, logs, checkins, assigns, exams]) fail(r.error)

  const examName: Record<string, string> = Object.fromEntries(((exams.data ?? []) as Array<{ id: string; name: string }>).map((e) => [e.id, e.name]))
  const planRows = (plans.data ?? []) as Array<{ student_id: string; week_start: string; published_at: string | null }>
  const published = new Set(planRows.filter((p) => p.published_at).map((p) => `${p.student_id}|${p.week_start}`))
  const allGoals = ((goals.data ?? []) as GoalRow[]).filter((g) => published.has(`${g.student_id}|${g.week_start}`))
  const allLogs = (logs.data ?? []) as LogRow[]
  const trackRows = (tracks.data ?? []) as TrackRow[]
  const checkinRows = (checkins.data ?? []) as CheckinRow[]
  const assignRows = (assigns.data ?? []) as Array<{ student_id: string; status: MaterialStatus }>
  const t = weekdayIndex(todayISO())

  const students: MentorStudent[] = []
  const weeks: MentorData['weeks'] = {}
  for (const p of (profiles.data ?? []) as Array<{ id: string; full_name: string }>) {
    const track = trackRows.find((x) => x.student_id === p.id)
    const myGoals = allGoals.filter((g) => g.student_id === p.id)
    const myLogs = allLogs.filter((l) => l.student_id === p.id)
    const logByGoal = new Map(myLogs.map((l) => [l.goal_id, l]))
    const current = myGoals.filter((g) => g.week_start === week)
    const currentLogs = current.flatMap((g) => (logByGoal.has(g.id) ? [logByGoal.get(g.id)!] : []))
    const dueIds = new Set(current.filter((g) => g.day !== null && g.day < t).map((g) => g.id))
    const counts: Record<MaterialStatus, number> = { 'nao-aberto': 0, aberto: 0, concluido: 0 }
    assignRows.filter((a) => a.student_id === p.id).forEach((a) => counts[a.status]++)
    const checkin = checkinRows.find((c) => c.student_id === p.id)

    // Histórico: as 4 semanas anteriores que tiveram metas publicadas
    const history = [4, 3, 2, 1]
      .map((n) => addDays(week, -7 * n))
      .flatMap((ws) => {
        const g = myGoals.filter((x) => x.week_start === ws)
        if (!g.length) return []
        const done = g.filter((x) => logByGoal.has(x.id)).length
        return [{ weekStart: ws, percent: Math.round((done / g.length) * 100) }]
      })

    students.push({
      id: p.id,
      name: p.full_name,
      course: track?.course ?? 'Trilha ainda não montada',
      focusExamName: track ? (examName[track.focus_exam_id] ?? track.focus_exam_id) : '—',
      phase: track?.phase ?? 'base',
      hoursPerDay: track?.hours_per_day ?? 4,
      goalsTotal: current.length,
      goalsDue: dueIds.size,
      goalsDone: currentLogs.length,
      goalsDueDone: currentLogs.filter((l) => dueIds.has(l.goal_id)).length,
      minutesStudied: currentLogs.reduce((s, l) => s + (l.minutes ?? 0), 0),
      minutesPlanned: current.reduce((s, g) => s + g.estimated_minutes, 0),
      lastLogOn: myLogs[0]?.done_on ?? null,
      checkin: checkin ? toCheckin(checkin) : null,
      materials: counts,
      history,
    })
    weeks[p.id] = { goals: current.map(toGoal), logs: currentLogs.map(toLog) }
  }
  return { students, weeks }
}

export async function listMentorStudents(): Promise<MentorStudent[]> {
  return (await loadMentorData()).students
}

export async function getMentorStudent(id: string): Promise<{ student: MentorStudent; week: WeekPlan; hasTrack: boolean } | null> {
  if (!isUuid(id)) return null
  const data = await loadMentorData(id)
  const student = data.students[0]
  if (!student) return null
  const { data: track } = await supabase.from('student_tracks').select('student_id').eq('student_id', id).maybeSingle()
  return {
    student,
    hasTrack: !!track,
    week: { weekStart: startOfWeek(), mentorName: '', goals: data.weeks[id].goals, logs: data.weeks[id].logs },
  }
}

/** O mentor define a fase da preparação do aluno. */
export async function setStudentPhase(studentId: string, phase: Phase): Promise<void> {
  const { error } = await supabase.from('student_tracks').update({ phase }).eq('student_id', studentId)
  fail(error)
}

/* ---------- Semanas montadas pelo mentor ---------- */

export async function getMentorWeek(studentId: string, weekStart: string): Promise<MentorWeek> {
  const [{ data: plan, error: e1 }, { data: goals, error: e2 }] = await Promise.all([
    supabase.from('week_plans').select('orientation, published_at').eq('student_id', studentId).eq('week_start', weekStart).maybeSingle(),
    supabase.from('weekly_goals').select(GOAL_COLS).eq('student_id', studentId).eq('week_start', weekStart).order('position'),
  ])
  fail(e1)
  fail(e2)
  return {
    studentId,
    weekStart,
    goals: ((goals ?? []) as GoalRow[]).map(toGoal),
    orientation: plan?.orientation ?? '',
    published: !!plan?.published_at,
  }
}

/**
 * Publica a semana do aluno. Metas mantidas são atualizadas (os registros
 * do aluno nelas continuam), removidas são apagadas e novas são criadas.
 * Se a semana já estava publicada, avisa o aluno no mural.
 */
export async function saveMentorWeek(studentId: string, weekStart: string, goals: WeeklyGoal[], orientation: string) {
  const uid = await me()
  const before = await getMentorWeek(studentId, weekStart)

  fail(
    (await supabase.from('week_plans').upsert({ student_id: studentId, week_start: weekStart, orientation, published_at: new Date().toISOString() }))
      .error,
  )

  const existing = new Set(before.goals.map((g) => g.id))
  const removed = before.goals.filter((g) => !goals.some((x) => x.id === g.id)).map((g) => g.id)
  const row = (g: WeeklyGoal, i: number) => ({
    student_id: studentId,
    week_start: weekStart,
    subject: g.subject,
    kind: g.kind,
    topic: g.kind === 'fechada' ? (g.topic ?? null) : null,
    quantity: g.quantity,
    unit: g.unit,
    day: g.day,
    estimated_minutes: g.estimatedMinutes,
    position: i,
  })

  if (removed.length) fail((await supabase.from('weekly_goals').delete().in('id', removed)).error)
  for (const [i, g] of goals.entries()) {
    if (existing.has(g.id)) fail((await supabase.from('weekly_goals').update(row(g, i)).eq('id', g.id)).error)
  }
  const added = goals.flatMap((g, i) => (existing.has(g.id) ? [] : [row(g, i)]))
  if (added.length) fail((await supabase.from('weekly_goals').insert(added)).error)

  const noticeSent = before.published && before.goals.length > 0
  if (noticeSent) {
    fail(
      (
        await supabase.from('announcements').insert({
          mentor_id: uid,
          student_id: studentId,
          kind: 'planejamento',
          title: 'Suas metas da semana foram ajustadas',
          body: `Seu mentor atualizou o planejamento da semana. Agora são ${goals.length} metas. Confira na tela de Metas.`,
        })
      ).error,
    )
  }
  return { noticeSent }
}

/* ---------- Biblioteca de materiais ---------- */

export async function listLibrary(): Promise<LibraryMaterial[]> {
  const uid = await me()
  const [{ data: mats, error: e1 }, { data: assigns, error: e2 }] = await Promise.all([
    supabase.from('materials').select(MATERIAL_COLS).eq('mentor_id', uid).order('created_at', { ascending: false }),
    supabase.from('material_assignments').select('material_id, student_id, sent_on, status'),
  ])
  fail(e1)
  fail(e2)
  const rows = (mats ?? []) as MaterialRow[]
  const sends = (assigns ?? []) as Array<{ material_id: string; student_id: string; sent_on: string; status: MaterialStatus }>
  const urls = await signedUrls(rows.flatMap((r) => (r.storage_path ? [r.storage_path] : [])))
  return rows.map((r) => ({
    ...toMaterial(r, urls),
    createdOn: r.created_at.slice(0, 10),
    assignments: Object.fromEntries(sends.filter((a) => a.material_id === r.id).map((a) => [a.student_id, { sentOn: a.sent_on, status: a.status }])),
  }))
}

/** Cria um material (link ou PDF) e já envia para os alunos escolhidos. */
export async function createMaterial(input: Omit<LibraryMaterial, 'id' | 'createdOn' | 'assignments'>, studentIds: string[], file?: File): Promise<void> {
  const uid = await me()
  let storagePath: string | null = null
  if (input.kind === 'pdf') {
    if (!file) throw new Error('Escolha o arquivo PDF.')
    storagePath = `${uid}/${crypto.randomUUID()}.pdf`
    const { error } = await supabase.storage.from(PDF_BUCKET).upload(storagePath, file, { contentType: 'application/pdf' })
    if (error) throw new Error('Não foi possível enviar o PDF. Confira o tamanho (até 10 MB) e tente de novo.')
  }
  const { data, error } = await supabase
    .from('materials')
    .insert({
      mentor_id: uid,
      title: input.title,
      subject: input.subject,
      kind: input.kind,
      url: input.kind === 'link' ? input.url : null,
      storage_path: storagePath,
      size_kb: input.sizeKb ?? null,
      note: input.note ?? null,
    })
    .select('id')
    .single()
  if (error && storagePath) await supabase.storage.from(PDF_BUCKET).remove([storagePath])
  fail(error)
  if (data && studentIds.length) await sendMaterial(data.id, studentIds)
}

/** Envia um material existente para mais alunos. */
export async function sendMaterial(materialId: string, studentIds: string[]): Promise<void> {
  const { error } = await supabase
    .from('material_assignments')
    .upsert(studentIds.map((id) => ({ material_id: materialId, student_id: id })), { ignoreDuplicates: true })
  fail(error)
}

/* ---------- Mural do mentor ---------- */

const toStored = (a: NoticeRow): StoredAnnouncement => ({
  id: a.id,
  kind: a.kind,
  audience: a.student_id ? 'voce' : 'todos',
  studentId: a.student_id,
  title: a.title,
  body: a.body,
  publishedOn: a.published_at.slice(0, 10),
  read: false,
})

export async function listMentorNotices(): Promise<StoredAnnouncement[]> {
  const uid = await me()
  const { data, error } = await supabase
    .from('announcements')
    .select('id, student_id, kind, title, body, published_at')
    .eq('mentor_id', uid)
    .order('published_at', { ascending: false })
  fail(error)
  return ((data ?? []) as NoticeRow[]).map(toStored)
}

export async function publishNotice(studentId: string | null, title: string, body: string): Promise<StoredAnnouncement> {
  const uid = await me()
  const { data, error } = await supabase
    .from('announcements')
    .insert({ mentor_id: uid, student_id: studentId, title, body })
    .select('id, student_id, kind, title, body, published_at')
    .single()
  fail(error)
  return toStored(data as NoticeRow)
}

export async function deleteNotice(id: string): Promise<void> {
  const { error } = await supabase.from('announcements').delete().eq('id', id)
  fail(error)
}
