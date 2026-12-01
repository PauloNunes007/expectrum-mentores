/**
 * Ponto de entrada ÚNICO para os dados das telas.
 *
 * Hoje responde com os dados de exemplo (seed.ts) e guarda a trilha no
 * navegador. Quando o Supabase estiver pronto, só ESTE arquivo muda:
 * as telas continuam iguais.
 */
import { SEED_EXAMS, SEED_MENTOR_NAME, SEED_PHASE, SEED_STUDENT_NAME } from './seed'
import type { Exam, StudentHome, StudentTrack } from './types'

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
  return { name: SEED_STUDENT_NAME, role: 'Aluno' }
}
