import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cx } from './cx'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Ícone à esquerda do texto (componente do Lucide já renderizado). */
  iconLeft?: ReactNode
  iconRight?: ReactNode
  /** Mostra um indicador e bloqueia cliques repetidos. */
  loading?: boolean
  fullWidth?: boolean
}

/**
 * Botão padrão da plataforma.
 * - primary: a ação principal da tela (use só um por área).
 * - secondary: ações de apoio.
 * - ghost: ações discretas (ex.: "Cancelar").
 * - danger: ações que apagam algo.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', iconLeft, iconRight, loading, fullWidth, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx('btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <LoaderCircle className="btn__spinner" aria-hidden="true" /> : iconLeft}
      {children && <span>{children}</span>}
      {!loading && iconRight}
    </button>
  )
})

export interface IconButtonProps extends Omit<ButtonProps, 'iconLeft' | 'iconRight' | 'children'> {
  /** Texto lido por leitores de tela (obrigatório: o botão só tem ícone). */
  label: string
  icon: ReactNode
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, className, variant = 'ghost', ...rest },
  ref,
) {
  return (
    <Button ref={ref} variant={variant} aria-label={label} title={label} className={cx('btn--icon', className)} iconLeft={icon} {...rest} />
  )
})
