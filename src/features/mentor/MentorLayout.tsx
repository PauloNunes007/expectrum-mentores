import { Suspense } from 'react'
import { PageFallback } from '../../components/ui/PageFallback'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav, Brand, Sidebar, TopBar } from '../../components/nav'
import { SidebarAccount } from '../../auth/SidebarAccount'
import { getRadarRules, listMentorStudents } from '../../data/api'
import { radarStatus } from '../../data/radar'
import { mentorNav } from './nav'
import '../aluno/student.css'
import '../aluno/home.css'
import '../aluno/goals.css'
import '../aluno/materials.css'
import './mentor.css'

/** Evento disparado quando as regras do radar mudam (o selo da navegação recalcula). */
export const RADAR_EVENT = 'radar-atualizado'

/**
 * Estrutura das telas do mentor (pensadas primeiro para o computador).
 * Mesma base do aluno: barra lateral no computador, barras superior e inferior no celular.
 */
/** Títulos da barra do celular para telas que não estão no menu. */
const PAGE_TITLES: Record<string, string> = {
  '/mentor/atividades/materiais': 'Materiais',
  '/mentor/atividades/catalogo': 'Matérias e assuntos',
}

export function MentorLayout() {
  const { pathname } = useLocation()
  const [attention, setAttention] = useState(0)

  // Quantos alunos precisam de atenção (atenção + sumidos): selo no item Painel.
  useEffect(() => {
    let active = true
    const load = () =>
      Promise.all([listMentorStudents(), getRadarRules()]).then(([students, rules]) => {
        if (active) setAttention(students.filter((s) => radarStatus(s, rules).status !== 'em-dia').length)
      })
    void load()
    window.addEventListener(RADAR_EVENT, load)
    return () => {
      active = false
      window.removeEventListener(RADAR_EVENT, load)
    }
  }, [])

  const items = mentorNav(attention)
  const title = pathname.startsWith('/mentor/alunos/')
    ? 'Aluno'
    : pathname.startsWith('/mentor/atividades/listas/')
      ? 'Lista'
      : (items.find((i) => i.to === pathname)?.label ?? PAGE_TITLES[pathname] ?? 'Painel')

  return (
    <div className="student-shell">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Sidebar items={items} className="student-shell__sidebar" footer={<SidebarAccount />} />
      <div className="student-shell__main">
        <TopBar title={title} leading={<Brand compact />} className="student-shell__topbar" />
        <main id="conteudo" className="student-page">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <BottomNav items={items} className="student-shell__bottom" />
    </div>
  )
}
