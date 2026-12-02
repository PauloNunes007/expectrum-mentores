/** Dados do mentor: alunos, fase, semanas, biblioteca de materiais e mural. */
import { supabase } from '../../lib/supabase'
import { addDays, startOfWeek, todayISO, weekdayIndex } from '../goals'
import { PDF_BUCKET, fail, isUuid, me } from './base'
import { GOAL_COLS, MATERIAL_COLS, signedUrls, toCheckin, toGoal, toLog, toMaterial, toStored } from './rows'
import type { CheckinRow, GoalRow, LogRow, MaterialRow, NoticeRow, TrackRow } from './rows'
import type { GoalLog, LibraryMaterial, MaterialStatus, MentorStudent, MentorWeek, Phase, StoredAnnouncement, WeekPlan, WeeklyGoal } from '../types'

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
    subject_id: g.subjectId ?? null,
    topic_id: g.kind === 'fechada' ? (g.topicId ?? null) : null,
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
