import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav, Brand, Sidebar, TopBar, UserChip } from '../../components/nav'
import { getCurrentUser } from '../../data/api'
import { studentNav } from './nav'
import './student.css'

/**
 * Estrutura das telas do aluno.
 * Celular: barra superior + conteúdo + barra inferior.
 * Computador (a partir de 1024px): barra lateral + conteúdo em largura ampla.
 */
export function StudentLayout() {
  const { pathname } = useLocation()
  const extraTitles: Record<string, string> = { '/aluno/trilha': 'Sua trilha' }
  const title = studentNav.find((i) => i.to === pathname)?.label ?? extraTitles[pathname] ?? 'Início'
  const user = getCurrentUser()

  return (
    <div className="student-shell">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Sidebar items={studentNav} className="student-shell__sidebar" footer={<UserChip name={user.name} role={user.role} />} />
      <div className="student-shell__main">
        <TopBar title={title} leading={<Brand compact />} className="student-shell__topbar" />
        <main id="conteudo" className="student-page">
          <Outlet />
        </main>
      </div>
      <BottomNav items={studentNav} className="student-shell__bottom" />
    </div>
  )
}
