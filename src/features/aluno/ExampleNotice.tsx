import { Info } from 'lucide-react'
import { USING_EXAMPLE_DATA } from '../../data/api'

/** Aviso honesto de que a tela mostra dados de exemplo (some quando o banco for ligado). */
export function ExampleNotice() {
  if (!USING_EXAMPLE_DATA) return null
  return (
    <p className="example-notice">
      <Info aria-hidden="true" />
      Dados de exemplo · datas não oficiais
    </p>
  )
}
