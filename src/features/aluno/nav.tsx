import { BookOpen, ClipboardCheck, Home, Target, UserRound } from 'lucide-react'
import type { NavItem } from '../../components/nav'

/** Itens da navegação do aluno (máximo 5, para caber na barra inferior). */
export const studentNav: NavItem[] = [
  { to: '/aluno', label: 'Início', icon: <Home />, end: true },
  { to: '/aluno/metas', label: 'Metas', icon: <Target /> },
  { to: '/aluno/materiais', label: 'Materiais', icon: <BookOpen /> },
  { to: '/aluno/checkin', label: 'Check-in', icon: <ClipboardCheck /> },
  { to: '/aluno/perfil', label: 'Perfil', icon: <UserRound /> },
]
