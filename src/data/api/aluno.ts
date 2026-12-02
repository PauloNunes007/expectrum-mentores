/** Dados do aluno conectado: trilha, metas, check-in, materiais e mural. */
import { supabase } from '../../lib/supabase'
import { startOfWeek } from '../goals'
import { MURAL_EVENT, fail, me } from './base'
import { GOAL_COLS, toCheckin, toGoal, toLog, toMaterial, toTrack, signedUrls, MATERIAL_COLS } from './rows'
import type { CheckinRow, GoalRow, LogRow, MaterialRow, NoticeRow, TrackRow } from './rows'
import type { Announcement, Checkin, GoalLog, MaterialAssignment, MaterialStatus, StudentHome, StudentTrack, WeekOrientation, WeekPlan } from '../types'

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
