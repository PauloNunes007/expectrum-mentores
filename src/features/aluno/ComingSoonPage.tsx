import { Hammer } from 'lucide-react'
import { Card, EmptyState } from '../../components/ui'

/** Telas das próximas etapas. */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <Card>
      <h1 className="sr-only">{title}</h1>
      <EmptyState icon={<Hammer />} title={`${title} chega na próxima etapa`} description="Essa parte ainda está sendo construída." />
    </Card>
  )
}
