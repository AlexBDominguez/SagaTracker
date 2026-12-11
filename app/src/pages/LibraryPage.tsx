import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState, PageHeader } from '../components/PageHeader'
import { SagaRow } from '../components/SagaRow'
import { buttonPrimary } from '../components/ui'
import { compareSagas, progress } from '../domain/rules'
import { useSagaList } from '../hooks/useSagas'
import { coverEntries } from '../lib/sagaView'
import { relativeTime } from '../lib/time'

// Basic version (step 4). Filters come in step 5.
export function LibraryPage() {
  const sagas = useSagaList()

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <PageHeader title="Biblioteca" subtitle="Todas tus sagas." />
        <Link to="/nueva" className={buttonPrimary}>
          <Plus size={16} />
          <span className="hidden sm:inline">Nueva saga</span>
        </Link>
      </div>

      {sagas === undefined ? null : sagas.length === 0 ? (
        <EmptyState title="Aún no tienes sagas">
          <Link to="/nueva" className="text-accent hover:underline">
            Crea una a mano
          </Link>{' '}
          o busca una para empezar.
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          {[...sagas]
            .sort((a, b) => compareSagas('activity', a, b))
            .map(({ saga, items }) => {
              const { resolved, total } = progress(items)
              return (
                <SagaRow
                  key={saga.id}
                  to={`/saga/${saga.id}`}
                  name={saga.name}
                  mediaType={saga.mediaType}
                  items={coverEntries(saga, items).map(({ item, visual }) => ({
                    id: item.id,
                    title: item.title,
                    coverUrl: item.coverUrl,
                    coverBlobId: item.coverBlobId,
                    visual,
                  }))}
                  resolved={resolved}
                  total={total}
                  lastActivityLabel={relativeTime(saga.lastActivityAt)}
                />
              )
            })}
        </div>
      )}
    </>
  )
}
