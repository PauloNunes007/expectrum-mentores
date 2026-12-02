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

/* ---------- Metas semanais (cronograma) ---------- */

export type GoalUnit = 'questoes' | 'blocos' | 'redacoes' | 'paginas' | 'simulados'

/**
 * Meta da semana, criada pelo mentor. Tabela `weekly_goals`.
 * - fechada: o mentor define o tema.
 * - flexivel: só matéria e quantidade; o aluno escolhe o tema.
 */
export interface WeeklyGoal {
  id: string
  /** Segunda-feira da semana, AAAA-MM-DD. */
  weekStart: string
  subject: string
  /** Matéria e assunto do catálogo (opcionais: metas antigas só têm o texto). */
  subjectId?: string | null
  topicId?: string | null
  kind: 'fechada' | 'flexivel'
  topic?: string
  quantity: number
  unit: GoalUnit
  /** 0 = segunda … 6 = domingo. null = qualquer dia da semana. */
  day: number | null
  estimatedMinutes: number
}

/** Registro do aluno ao concluir uma meta. Tabela `goal_logs`. */
export interface GoalLog {
  goalId: string
  /** Dia em que marcou como feita, AAAA-MM-DD. */
  doneOn: string
  minutes?: number
  questions?: number
  correct?: number
  /** Tema escolhido (metas flexíveis). */
  topic?: string
}

export type GoalStatus = 'feita' | 'atrasada' | 'pendente'

export interface WeekPlan {
  weekStart: string
  mentorName: string
  goals: WeeklyGoal[]
  logs: GoalLog[]
}

/* ---------- Comunicação e check-in ---------- */

/** Orientação da semana publicada pelo mentor. */
export interface WeekOrientation {
  mentorName: string
  text: string
  videoUrl: string
}

/** Check-in semanal do aluno. Tabela `checkins`. */
export interface Checkin {
  weekStart: string
  /** 1 (muito difícil) a 5 (ótima). */
  weekRating: number
  /** 1 (muito baixa) a 5 (muito alta). */
  energy: number
  difficulty: string
  messageToMentor: string
  sentAt: string
}

/* ---------- Materiais ---------- */

export type MaterialStatus = 'nao-aberto' | 'aberto' | 'concluido'

/** Material da biblioteca do mentor. Tabela `materials`. */
export interface Material {
  id: string
  title: string
  subject: string
  kind: 'pdf' | 'link'
  url: string
  /** Tamanho do PDF em KB (só para PDFs). */
  sizeKb?: number
  /** Recado curto do mentor sobre o material. */
  note?: string
}

/** Envio de um material para o aluno. Tabela `material_assignments`. */
export interface MaterialAssignment {
  material: Material
  sentOn: string
  status: MaterialStatus
  /** Data em que mudou para o status atual. */
  statusOn?: string
}

/* ---------- Mural ---------- */

/** Aviso do mural. Tabela `announcements`. */
export interface Announcement {
  id: string
  /** aviso: escrito pelo mentor. planejamento: gerado quando o mentor altera metas. */
  kind: 'aviso' | 'planejamento'
  /** todos: para todos os alunos do mentor. voce: só para este aluno. */
  audience: 'todos' | 'voce'
  title: string
  body: string
  publishedOn: string
  read: boolean
}

/* ---------- Lado do mentor ---------- */

export type StudentStatus = 'em-dia' | 'atencao' | 'sumido'

/** Regras do radar de abandono (configuráveis em um lugar só). */
export interface RadarRules {
  /** Atenção quando o cumprimento das metas vencidas fica abaixo deste % */
  attentionBelowPercent: number
  /** Atenção quando está sem registro há este número de dias */
  attentionAfterDays: number
  /** Sumido quando está sem registro há este número de dias */
  missingAfterDays: number
}

/** Resumo de um aluno para o painel do mentor. */
export interface MentorStudent {
  id: string
  name: string
  course: string
  focusExamName: string
  phase: Phase
  hoursPerDay: number
  goalsTotal: number
  /** Metas cujo dia já passou (as que "venceram"). */
  goalsDue: number
  /** Metas feitas (inclui adiantadas). */
  goalsDone: number
  /** Metas vencidas que foram feitas. */
  goalsDueDone: number
  minutesStudied: number
  minutesPlanned: number
  lastLogOn: string | null
  checkin: Checkin | null
  materials: Record<MaterialStatus, number>
  /** Cumprimento das últimas semanas (mais antiga primeiro). */
  history: Array<{ weekStart: string; percent: number }>
}

/** Semana montada pelo mentor para um aluno. */
export interface MentorWeek {
  studentId: string
  weekStart: string
  goals: WeeklyGoal[]
  orientation: string
  /** true se a semana já foi publicada (ou veio pronta do exemplo). */
  published: boolean
}

/** Aviso do mural com destinatário (para guardar avisos novos). */
export interface StoredAnnouncement extends Announcement {
  /** null = todos os alunos do mentor */
  studentId: string | null
}

/** Material da biblioteca do mentor, com os envios por aluno. */
export interface LibraryMaterial extends Material {
  createdOn: string
  /** studentId -> envio */
  assignments: Record<string, { sentOn: string; status: MaterialStatus }>
}

/* ---------- Catálogo de matérias e assuntos ---------- */

export type SubjectArea = 'linguagens' | 'matematica' | 'natureza' | 'humanas' | 'redacao' | 'outra'

/** Assunto de uma matéria. Tabela `topics`. */
export interface CatalogTopic {
  id: string
  subjectId: string
  name: string
  /** true = criado pelo mentor; false = catálogo-base. */
  own: boolean
  /** Catálogo-base escondido pelo mentor. */
  hidden: boolean
  /** Item próprio arquivado (não aparece para novas metas e listas). */
  archived: boolean
}

/** Matéria. Tabela `subjects`. */
export interface CatalogSubject {
  id: string
  name: string
  area: SubjectArea
  own: boolean
  hidden: boolean
  archived: boolean
  topics: CatalogTopic[]
}

/* ---------- Listas de questões ---------- */

export type QuestionKind = 'multipla' | 'certo_errado'

export interface Alternative {
  letter: string
  text: string
}

/** Questão do banco do mentor. Tabela `questions` (o gabarito fica à parte). */
export interface Question {
  id: string
  kind: QuestionKind
  altCount: number
  /** Enunciado (aceita fórmulas entre $...$). null = questão só com gabarito. */
  statement: string | null
  alternatives: Alternative[] | null
  /** Caminhos no Storage; `imageUrls` traz os endereços temporários para mostrar. */
  imagePaths: string[]
  imageUrls: string[]
  subjectId: string | null
  topicId: string | null
  difficulty: 1 | 2 | 3 | null
  source: string | null
  /** Observação mostrada também ao aluno. */
  notes: string | null
  origin: 'manual' | 'importada' | 'gabarito'
  reviewStatus: 'a_conferir' | 'conferida'
}

/** Questão dentro de uma lista, com o gabarito (só o mentor recebe). */
export interface ListQuestion extends Question {
  label: string
  position: number
  answer: string | null
  annulled: boolean
}

export interface ExerciseList {
  id: string
  title: string
  subjectId: string | null
  topicId: string | null
  instructions: string
  sourceMaterialId: string | null
  sourceNote: string | null
  createdAt: string
  archived: boolean
}

/** Linha da página de listas do mentor. */
export interface ListSummary extends ExerciseList {
  questionCount: number
  keyCount: number
  assignedCount: number
}

export interface ListEditorData {
  list: ExerciseList
  questions: ListQuestion[]
  /** Já foi respondida por algum aluno: as questões não podem mudar. */
  locked: boolean
  materials: Array<{ id: string; title: string; kind: 'pdf' | 'link'; url: string }>
}
