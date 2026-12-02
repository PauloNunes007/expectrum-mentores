/** Vestibulares e datas (as datas são cadastradas pelo painel do Supabase, a partir dos editais). */
import { supabase } from '../../lib/supabase'
import { fail } from './base'
import type { Exam } from '../types'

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
