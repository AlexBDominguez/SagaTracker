import { Cover } from '../components/Cover'
import { PageHeader } from '../components/PageHeader'
import { SagaRow } from '../components/SagaRow'
import { demoSagas } from '../dev/demoData'
import type { CoverVisual } from '../domain/types'

const visualLegend: { visual: CoverVisual; label: string }[] = [
  { visual: 'done', label: 'Terminada' },
  { visual: 'in_progress', label: 'En curso' },
  { visual: 'next', label: 'Siguiente' },
  { visual: 'pending', label: 'Pendiente' },
  { visual: 'skipped', label: 'Saltada' },
]

export function HomePage() {
  return (
    <>
      <PageHeader title="Sagas en curso" subtitle="Datos de ejemplo mientras construimos la base de datos." />

      <div className="flex flex-col gap-4">
        {demoSagas.map((saga) => {
          const resolved = saga.items.filter((i) => i.visual === 'done' || i.visual === 'skipped').length
          return (
            <SagaRow
              key={saga.id}
              to={`/saga/${saga.id}`}
              name={saga.name}
              mediaType={saga.mediaType}
              items={saga.items}
              resolved={resolved}
              total={saga.items.length}
              lastActivityLabel={saga.lastActivityLabel}
            />
          )
        })}
      </div>

      {/* TEMPORARY: visual legend for reviewing cover states */}
      <section className="mt-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Estados de portada</h2>
        <div className="flex flex-wrap gap-5 pt-3">
          {visualLegend.map(({ visual, label }) => (
            <div key={visual} className="flex flex-col items-center gap-2">
              <Cover title="Hijos de Dune" mediaType="book" visual={visual} size="md" />
              <span className="text-xs text-muted">{label}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
