import type { ReactNode } from 'react'
import { cx } from './cx'
import './PageHeader.css'

interface PageHeaderProps {
  /** Linha pequena acima do título (ex.: data de hoje). */
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Botões à direita (no celular, descem para baixo do título). */
  actions?: ReactNode
  /** Informação discreta abaixo (ex.: selo de dados de exemplo). */
  meta?: ReactNode
  className?: string
}

/** Cabeçalho de página: a pergunta principal da tela, com hierarquia clara. */
export function PageHeader({ eyebrow, title, description, actions, meta, className }: PageHeaderProps) {
  return (
    <header className={cx('page-header', className)}>
      <div className="page-header__text">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
        {meta && <div className="page-header__meta">{meta}</div>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  )
}

interface PageSectionProps {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  /** id usado no título para aria-labelledby. */
  id: string
}

/** Seção de página sem caixa em volta: o título organiza, o espaço separa. */
export function PageSection({ title, description, action, children, className, id }: PageSectionProps) {
  return (
    <section className={cx('page-section', className)} aria-labelledby={id}>
      <header className="page-section__header">
        <div className="page-section__text">
          <h2 id={id} className="page-section__title">
            {title}
          </h2>
          {description && <p className="page-section__description">{description}</p>}
        </div>
        {action && <div className="page-section__action">{action}</div>}
      </header>
      {children}
    </section>
  )
}
