import { createClient } from '@supabase/supabase-js'

/**
 * Cliente único do Supabase usado em todo o site.
 * Os valores vêm do arquivo .env (públicos por natureza).
 * A chave secreta NUNCA entra no front end.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

if (!url || !key) {
  throw new Error('Configuração do Supabase ausente. Confira o arquivo .env na raiz do projeto.')
}

export const supabase = createClient(url, key)
