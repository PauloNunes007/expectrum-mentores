import { Info } from 'lucide-react'
import { Badge } from '../../components/ui'
import { USING_EXAMPLE_DATA } from '../../data/api'

/** Aviso honesto de que a tela mostra dados de exemplo (some quando o banco for ligado). */
export function ExampleNotice() {
  if (!USING_EXAMPLE_DATA) return null
  return (
    <Badge tone="neutral" icon={<Info aria-hidden="true" />}>
      Dados de exemplo · datas não oficiais
    </Badge>
  )
}
