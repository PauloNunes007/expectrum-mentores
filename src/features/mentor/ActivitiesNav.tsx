import { BookOpen, ClipboardList, Library } from 'lucide-react'
import { SubNav } from '../../components/nav'

/** Abas da área Atividades do mentor: listas, materiais e o catálogo que organiza tudo. */
export function ActivitiesNav() {
  return (
    <SubNav
      label="Seções de atividades"
      items={[
        { to: '/mentor/atividades', label: 'Listas', icon: <ClipboardList aria-hidden="true" />, end: true },
        { to: '/mentor/atividades/materiais', label: 'Materiais', icon: <BookOpen aria-hidden="true" /> },
        { to: '/mentor/atividades/catalogo', label: 'Matérias e assuntos', icon: <Library aria-hidden="true" /> },
      ]}
    />
  )
}
