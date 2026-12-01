import { APP_NAME } from '../../config/app'
import './Nav.css'

/** Marca da plataforma (símbolo + nome). */
export function Brand({ compact }: { compact?: boolean }) {
  return (
    <span className="brand">
      <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="brand__mark-bg" />
        <path d="M9 21.5 14 11l3.5 7 2-3.5L23 21.5" className="brand__mark-line" />
      </svg>
      {!compact && <span className="brand__name">{APP_NAME}</span>}
    </span>
  )
}
