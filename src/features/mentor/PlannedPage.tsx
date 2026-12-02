import { Hammer } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '../../components/ui'

/** Telas do mentor que chegam nas próximas etapas. */
export function PlannedPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="home">
      <PageHeader title={title} />
      <Card>
        <EmptyState icon={<Hammer />} title="Chega na próxima etapa" description={description} />
      </Card>
    </div>
  )
}
