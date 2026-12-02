import { BookOpen, LayoutDashboard, Megaphone, Settings, Target } from 'lucide-react'
import type { NavItem } from '../../components/nav'

/** Navegação do mentor (5 itens cabem também na barra inferior do celular). */
export function mentorNav(attention: number): NavItem[] {
  return [
    { to: '/mentor', label: 'Painel', icon: <LayoutDashboard />, end: true, badge: attention || undefined },
    { to: '/mentor/metas', label: 'Metas', icon: <Target /> },
    { to: '/mentor/materiais', label: 'Materiais', icon: <BookOpen /> },
    { to: '/mentor/mural', label: 'Mural', icon: <Megaphone /> },
    { to: '/mentor/configuracoes', label: 'Ajustes', icon: <Settings /> },
  ]
}
