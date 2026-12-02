import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { LogOut, UserX } from 'lucide-react'
import { Button, EmptyState } from '../components/ui'
import { useAuth } from './AuthProvider'
import './auth.css'

export function Splash() {
  return (
    <div className="splash" aria-busy="true">
      <span>Carregando…</span>
    </div>
  )
}

/** Permite entrar só quem tem o papel certo. Os demais são levados ao lugar certo. */
export function RequireRole({ role, children }: { role: 'mentor' | 'aluno'; children: ReactNode }) {
  const { loading, session, profile, signOut } = useAuth()
  const location = useLocation()
  if (loading) return <Splash />
  if (!session) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />
  if (!profile)
    return (
      <div className="splash">
        <EmptyState
          icon={<UserX />}
          title="Não encontramos seu perfil"
          description="Saia e entre de novo. Se continuar, fale com o suporte."
          action={<Button variant="secondary" iconLeft={<LogOut />} onClick={() => signOut()}>Sair</Button>}
        />
      </div>
    )
  if (profile.role !== role) return <Navigate to={profile.role === 'mentor' ? '/mentor' : '/aluno'} replace />
  if (role === 'aluno' && !profile.mentor_id) return <Navigate to="/vincular" replace />
  return <>{children}</>
}

/** Endereço principal: leva cada pessoa para a sua área. */
export function HomeRedirect() {
  const { loading, session, profile } = useAuth()
  if (loading) return <Splash />
  if (!session || !profile) return <Navigate to="/entrar" replace />
  if (profile.role === 'mentor') return <Navigate to="/mentor" replace />
  return <Navigate to={profile.mentor_id ? '/aluno' : '/vincular'} replace />
}
