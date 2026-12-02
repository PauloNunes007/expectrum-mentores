/** Apoio comum a todos os arquivos de dados: erros humanos, usuário conectado e constantes. */
import { supabase } from '../../lib/supabase'

/** As telas mostram o aviso de "dados de exemplo" só se isto for true. */
export const USING_EXAMPLE_DATA = false

/** Limite de PDF para caber no armazenamento gratuito (o mentor é incentivado a usar links). */
export const PDF_LIMIT_MB = 10

/** Avisa outras partes da tela (ex.: o sino) que a contagem de não lidos mudou. */
export const MURAL_EVENT = 'mural-atualizado'


/** Transforma erros do banco em mensagens humanas. */
export function fail(error: { message: string } | null): void {
  if (!error) return
  const m = error.message.toLowerCase()
  if (m.includes('fetch') || m.includes('network')) throw new Error('Sem conexão com o servidor. Confira sua internet e tente de novo.')
  if (m.includes('row-level security') || m.includes('permission denied')) throw new Error('Você não tem permissão para fazer isso.')
  throw new Error(error.message)
}

export async function me(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Sua sessão expirou. Entre de novo.')
  return id
}

export const PDF_BUCKET = 'materiais'
export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
