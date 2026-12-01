/** Tipos de dados do produto. Espelham as futuras tabelas do Supabase. */

/** Uma etapa com data (ex.: "1ª fase" da Fuvest). Tabela `exams`. */
export interface ExamStage {
  id: string
  examId: string
  stage: string
  /** Data no formato AAAA-MM-DD. */
  date: string
  /** true enquanto for data de exemplo (não oficial). */
  isExample: boolean
}

export interface Exam {
  id: string
  name: string
  /** Nome por extenso, para leitores de tela e descrições. */
  fullName: string
  stages: ExamStage[]
}

/** Fase da preparação, definida pelo mentor. */
export type Phase = 'base' | 'aprofundamento' | 'reta-final' | 'segunda-fase'

/** Trilha do aluno. Tabela `student_tracks`. */
export interface StudentTrack {
  examIds: string[]
  focusExamId: string
  course: string
  hoursPerDay: number
}

/** O que a tela inicial do aluno precisa. */
export interface StudentHome {
  studentName: string
  mentorName: string
  phase: Phase
  track: StudentTrack | null
}
