import type { ReactNode } from 'react'
import './EmptyState.css'

interface EmptyStateProps {
  /** Ícone do Lucide que representa o conteúdo que falta. */
  icon: ReactNode
  title: string
  /** Explica o que fazer para sair do estado vazio. */
  description: string
  /** Botão com a próxima ação. */
  action?: ReactNode
  /** compact: dentro de cartões; default: área principal da tela. */
  size?: 'default' | 'compact'
}

/** Estado vazio que ensina o próximo passo (regra de qualidade do projeto). */
export function EmptyState({ icon, title, description, action, size = 'default' }: EmptyStateProps) {
  return (
    <div className={`empty empty--${size}`}>
      <div className="empty__icon" aria-hidden="true">
        {icon}
      </div>
      <h3 className="empty__title">{title}</h3>
      <p className="empty__description">{description}</p>
      {action && <div className="empty__action">{action}</div>}
    </div>
  )
}
