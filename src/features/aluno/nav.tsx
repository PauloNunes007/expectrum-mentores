import { BookOpen, ClipboardCheck, Home, Megaphone, Target, UserRound } from 'lucide-react'
import type { NavItem } from '../../components/nav'

/** Itens da navegação do aluno (máximo 5, para caber na barra inferior). */
export const studentNav: NavItem[] = [
  { to: '/aluno', label: 'Início', icon: <Home />, end: true },
  { to: '/aluno/metas', label: 'Metas', icon: <Target /> },
  { to: '/aluno/materiais', label: 'Materiais', icon: <BookOpen /> },
  { to: '/aluno/checkin', label: 'Check-in', icon: <ClipboardCheck /> },
  { to: '/aluno/perfil', label: 'Perfil', icon: <UserRound /> },
]

/** Barra lateral (computador): os mesmos itens + Mural. No celular, o Mural fica no sino. */
export function sidebarNav(unread: number): NavItem[] {
  const items = [...studentNav]
  items.splice(4, 0, { to: '/aluno/mural', label: 'Mural', icon: <Megaphone />, badge: unread || undefined })
  return items
}
