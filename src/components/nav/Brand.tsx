import { brandInitials, displayName, PLATFORM_NAME } from '../../theme/brand'
import { useBrand } from '../../theme/BrandProvider'
import './Nav.css'

/**
 * Marca exibida na plataforma.
 * Sem nome personalizado: símbolo e nome do Expectrum.
 * Com nome da mentoria: iniciais no símbolo e o nome escolhido pelo mentor.
 */
export function Brand({ compact }: { compact?: boolean }) {
  const { brand } = useBrand()
  const custom = brand.name.trim() !== ''
  const name = displayName(brand)
  return (
    <span className="brand">
      {custom ? (
        <span className="brand__mark brand__mark--initials" aria-hidden="true">
          {brandInitials(name) || name[0]}
        </span>
      ) : (
        <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="8" className="brand__mark-bg" />
          <path d="M9 21.5 14 11l3.5 7 2-3.5L23 21.5" className="brand__mark-line" />
        </svg>
      )}
      {!compact ? <span className="brand__name">{name}</span> : <span className="sr-only">{name}</span>}
    </span>
  )
}

/** Crédito discreto da plataforma quando o mentor usa a própria marca. */
export function PoweredBy() {
  const { brand } = useBrand()
  if (!brand.name.trim()) return null
  return <p className="powered-by">feito com {PLATFORM_NAME}</p>
}
