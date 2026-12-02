/** Conversões das linhas do banco para os tipos usados nas telas. */
import { supabase } from '../../lib/supabase'
import { PDF_BUCKET } from './base'
import type { Checkin, GoalLog, GoalUnit, Material, Phase, StoredAnnouncement, StudentTrack, WeeklyGoal } from '../types'

export interface GoalRow {
  id: string
  student_id: string
  week_start: string
  subject: string
  subject_id: string | null
  topic_id: string | null
  kind: 'fechada' | 'flexivel'
  topic: string | null
  quantity: number
  unit: GoalUnit
  day: number | null
  estimated_minutes: number
  position: number
}
export const GOAL_COLS = 'id, student_id, week_start, subject, subject_id, topic_id, kind, topic, quantity, unit, day, estimated_minutes, position'
export const toGoal = (r: GoalRow): WeeklyGoal => ({
  id: r.id,
  weekStart: r.week_start,
  subject: r.subject,
  subjectId: r.subject_id,
  topicId: r.topic_id,
  kind: r.kind,
  topic: r.topic ?? undefined,
  quantity: r.quantity,
  unit: r.unit,
  day: r.day,
  estimatedMinutes: r.estimated_minutes,
})

export interface LogRow {
  goal_id: string
  student_id: string
  done_on: string
  minutes: number | null
  questions: number | null
  correct: number | null
  topic: string | null
}
export const toLog = (r: LogRow): GoalLog => ({
  goalId: r.goal_id,
  doneOn: r.done_on,
  minutes: r.minutes ?? undefined,
  questions: r.questions ?? undefined,
  correct: r.correct ?? undefined,
  topic: r.topic ?? undefined,
})

export interface CheckinRow {
  student_id: string
  week_start: string
  week_rating: number
  energy: number
  difficulty: string
  message_to_mentor: string
  sent_at: string
}
export const toCheckin = (r: CheckinRow): Checkin => ({
  weekStart: r.week_start,
  weekRating: r.week_rating,
  energy: r.energy,
  difficulty: r.difficulty,
  messageToMentor: r.message_to_mentor,
  sentAt: r.sent_at,
})

export interface MaterialRow {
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
export const MATERIAL_COLS = 'id, title, subject, kind, url, storage_path, size_kb, note, created_at'

/** Endereços temporários (1 hora) para abrir PDFs privados. */
export async function signedUrls(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {}
  const { data } = await supabase.storage.from(PDF_BUCKET).createSignedUrls(paths, 3600)
  return Object.fromEntries((data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path as string, d.signedUrl as string]))
}

export function toMaterial(r: MaterialRow, urls: Record<string, string>): Material {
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

export interface TrackRow {
  student_id: string
  exam_ids: string[]
  focus_exam_id: string
  course: string
  hours_per_day: number
  phase: Phase
}
export const toTrack = (r: TrackRow): StudentTrack => ({
  examIds: r.exam_ids,
  focusExamId: r.focus_exam_id,
  course: r.course,
  hoursPerDay: r.hours_per_day,
})

export interface NoticeRow {
  id: string
  student_id: string | null
  kind: 'aviso' | 'planejamento'
  title: string
  body: string
  published_at: string
}

export const toStored = (a: NoticeRow): StoredAnnouncement => ({
  id: a.id,
  kind: a.kind,
  audience: a.student_id ? 'voce' : 'todos',
  studentId: a.student_id,
  title: a.title,
  body: a.body,
  publishedOn: a.published_at.slice(0, 10),
  read: false,
})
