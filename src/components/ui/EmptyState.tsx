import type { ReactNode } from 'react'
import { CloudOff, RotateCw } from 'lucide-react'
import { Button } from './Button'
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
  /** danger: usado no estado de erro. */
  tone?: 'default' | 'danger'
}

/** Estado vazio que ensina o próximo passo (regra de qualidade do projeto). */
export function EmptyState({ icon, title, description, action, size = 'default', tone = 'default' }: EmptyStateProps) {
  return (
    <div className={`empty empty--${size} empty--${tone}`} role={tone === 'danger' ? 'alert' : undefined}>
      <div className="empty__icon" aria-hidden="true">
        {icon}
      </div>
      <h3 className="empty__title">{title}</h3>
      <p className="empty__description">{description}</p>
      {action && <div className="empty__action">{action}</div>}
    </div>
  )
}

/** Estado de erro: explica o que houve em linguagem humana e oferece tentar de novo. */
export function ErrorState({
  title = 'Não foi possível carregar',
  description = 'Confira sua conexão com a internet e tente de novo.',
  onRetry,
  size,
}: {
  title?: string
  description?: string
  onRetry?: () => void
  size?: 'default' | 'compact'
}) {
  return (
    <EmptyState
      tone="danger"
      size={size}
      icon={<CloudOff />}
      title={title}
      description={description}
      action={
        onRetry && (
          <Button variant="secondary" iconLeft={<RotateCw />} onClick={onRetry}>
            Tentar de novo
          </Button>
        )
      }
    />
  )
}
