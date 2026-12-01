import { Hammer } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '../../components/ui'

/** Telas das próximas etapas. */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <div className="home">
      <PageHeader title={title} />
      <Card>
        <EmptyState icon={<Hammer />} title={`${title} chega na próxima etapa`} description="Essa parte ainda está sendo construída." />
      </Card>
    </div>
  )
}
