import { Link, Outlet, useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { BottomNav, Brand, PoweredBy, Sidebar, TopBar, UserChip } from '../../components/nav'
import { getCurrentUser } from '../../data/api'
import { sidebarNav, studentNav } from './nav'
import { useUnreadCount } from './useUnreadCount'
import './student.css'

/**
 * Estrutura das telas do aluno.
 * Celular: barra superior + conteúdo + barra inferior.
 * Computador (a partir de 1024px): barra lateral + conteúdo em largura ampla.
 */
export function StudentLayout() {
  const { pathname } = useLocation()
  const unread = useUnreadCount()
  const extraTitles: Record<string, string> = { '/aluno/trilha': 'Sua trilha', '/aluno/mural': 'Mural' }
  const title = studentNav.find((i) => i.to === pathname)?.label ?? extraTitles[pathname] ?? 'Início'
  const user = getCurrentUser()

  return (
    <div className="student-shell">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Sidebar items={sidebarNav(unread)} className="student-shell__sidebar" footer={<><UserChip name={user.name} role={user.role} /><PoweredBy /></>} />
      <div className="student-shell__main">
        <TopBar
          title={title}
          leading={<Brand compact />}
          className="student-shell__topbar"
          actions={
            <Link to="/aluno/mural" className="bell" aria-label={unread ? `Mural de avisos, ${unread} não lidos` : 'Mural de avisos'}>
              <Bell aria-hidden="true" />
              {unread > 0 && <span className="bell__count tabular">{unread}</span>}
            </Link>
          }
        />
        <main id="conteudo" className="student-page">
          <Outlet />
        </main>
      </div>
      <BottomNav items={studentNav} className="student-shell__bottom" />
    </div>
  )
}
