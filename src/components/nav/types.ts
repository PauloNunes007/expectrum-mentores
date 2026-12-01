import type { ReactNode } from 'react'

export interface NavItem {
  to: string
  label: string
  icon: ReactNode
  /** Número de pendências (ex.: alunos em atenção). */
  badge?: number
  /** Ativo só no caminho exato (não nas subpáginas). */
  end?: boolean
}

export interface NavProps {
  items: NavItem[]
  /** Caminho ativo. Se omitido, usa a rota atual do navegador. */
  currentPath?: string
  /** Usado em demonstrações: intercepta o clique em vez de navegar. */
  onNavigate?: (to: string) => void
}
