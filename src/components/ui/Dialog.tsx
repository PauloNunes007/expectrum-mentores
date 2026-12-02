import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './Button'
import './Dialog.css'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children?: ReactNode
  /** Botões no rodapé. */
  footer?: ReactNode
  /** lg: formulários longos (ex.: questão com enunciado). */
  size?: 'md' | 'lg'
}

/**
 * Janela sobreposta acessível (usa o <dialog> nativo: prende o foco,
 * fecha com Esc). No celular abre de baixo para cima; no computador, centralizada.
 */
export function Dialog({ open, onClose, title, description, children, footer, size = 'md' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={size === 'lg' ? 'dialog dialog--lg' : 'dialog'}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={description ? `${id}-descricao` : undefined}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // clique fora da caixa (no fundo escurecido) fecha
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="dialog__box">
        <header className="dialog__header">
          <div className="dialog__heading">
            <h2 id={`${id}-titulo`} className="dialog__title">
              {title}
            </h2>
            {description && (
              <p id={`${id}-descricao`} className="dialog__description">
                {description}
              </p>
            )}
          </div>
          <IconButton label="Fechar" icon={<X />} onClick={onClose} size="sm" />
        </header>
        {children && <div className="dialog__body">{children}</div>}
        {footer && <footer className="dialog__footer">{footer}</footer>}
      </div>
    </dialog>
  )
}
