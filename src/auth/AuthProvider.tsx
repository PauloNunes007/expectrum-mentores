/**
 * Login com o Supabase: guarda a sessão e o perfil (papel, nome, mentor).
 * Toda a plataforma lê daqui quem está conectado.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export interface Profile {
  id: string
  role: 'mentor' | 'aluno'
  full_name: string
  mentor_id: string | null
}

interface AuthValue {
  /** true enquanto descobre se há alguém conectado */
  loading: boolean
  session: Session | null
  profile: Profile | null
  /** Recarrega o perfil (ex.: depois de aceitar um convite) */
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('id, role, full_name, mentor_id').eq('id', userId).maybeSingle()
  if (error) throw error
  return data as Profile | null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (s: Session | null) => {
    setSession(s)
    if (!s) {
      setProfile(null)
      setLoading(false)
      return
    }
    try {
      setProfile(await fetchProfile(s.user.id))
    } catch {
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => load(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      // Evita chamar o Supabase de dentro do próprio aviso de mudança
      setTimeout(() => load(s), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [load])

  const refreshProfile = useCallback(async () => {
    if (session) setProfile(await fetchProfile(session.user.id))
  }, [session])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  return <AuthContext.Provider value={{ loading, session, profile, refreshProfile, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return ctx
}

/** Traduz mensagens de erro do Supabase para português simples. */
export function authErrorMessage(message: string) {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'E-mail ou senha incorretos. Confira e tente de novo.'
  if (m.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar. Procure a mensagem na sua caixa de entrada (e no spam).'
  if (m.includes('user already registered')) return 'Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.'
  if (m.includes('password should be at least')) return 'A senha precisa ter pelo menos 8 caracteres.'
  if (m.includes('rate limit') || m.includes('too many')) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.'
  if (m.includes('invalid email') || m.includes('unable to validate email')) return 'Este e-mail parece inválido. Confira se está completo.'
  if (m.includes('fetch')) return 'Sem conexão com o servidor. Confira sua internet e tente de novo.'
  return 'Algo deu errado. Tente de novo em instantes.'
}
