import { LogOut } from 'lucide-react'
import { PoweredBy, UserChip } from '../components/nav'
import { useAuth } from './AuthProvider'

/** Rodapé da barra lateral: quem está conectado, botão Sair e crédito da plataforma. */
export function SidebarAccount() {
  const { profile, signOut } = useAuth()
  if (!profile) return null
  return (
    <>
      <div className="sidebar-account">
        <UserChip name={profile.full_name} role={profile.role === 'mentor' ? 'Mentor' : 'Aluno'} />
        <button type="button" className="sidebar-account__out" onClick={() => signOut()} aria-label="Sair da conta" title="Sair">
          <LogOut aria-hidden="true" />
        </button>
      </div>
      <PoweredBy />
    </>
  )
}
