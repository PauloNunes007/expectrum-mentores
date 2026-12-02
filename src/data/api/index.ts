/**
 * Ponto de entrada ÚNICO para os dados das telas (Supabase).
 *
 * Tudo é separado por conta: as regras de segurança do banco (RLS) garantem
 * que o mentor só acessa os próprios alunos e o aluno só os próprios dados.
 * As telas importam daqui; só os arquivos desta pasta falam com o banco.
 */
export { USING_EXAMPLE_DATA, PDF_LIMIT_MB, MURAL_EVENT } from './base'
export * from './exams'
export * from './aluno'
export * from './ajustes'
export * from './mentor'
export * from './catalogo'
export * from './listas'
