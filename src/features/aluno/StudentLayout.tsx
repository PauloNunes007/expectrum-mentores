import { Suspense } from 'react'
import { PageFallback } from '../../components/ui/PageFallback'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { BottomNav, Brand, Sidebar, TopBar } from '../../components/nav'
import { SidebarAccount } from '../../auth/SidebarAccount'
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

  return (
    <div className="student-shell">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Sidebar items={sidebarNav(unread)} className="student-shell__sidebar" footer={<SidebarAccount />} />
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
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <BottomNav items={studentNav} className="student-shell__bottom" />
    </div>
  )
}
