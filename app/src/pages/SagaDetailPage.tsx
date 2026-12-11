import { Trash2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Cover } from '../components/Cover'
import { MediaIcon } from '../components/MediaIcon'
import { EmptyState } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { StatusMenu } from '../components/StatusMenu'
import { buttonGhost } from '../components/ui'
import { deleteSaga, setItemStatus } from '../db/repo'
import { progress, sagaStatus } from '../domain/rules'
import type { SagaItem } from '../domain/types'
import { useSaga } from '../hooks/useSagas'
import { coverEntries, sagaStatusLabel } from '../lib/sagaView'
import { relativeTime } from '../lib/time'

// Basic version (step 4). Big header, notes and edit button come in steps 5–6.
export function SagaDetailPage() {
  const { id } = useParams()
  const data = useSaga(id)
  const navigate = useNavigate()
  const [menu, setMenu] = useState<{ item: SagaItem; anchor: DOMRect } | null>(null)
  const closeMenu = useCallback(() => setMenu(null), [])

  if (data === undefined) return null
  if (data === null)
    return (
      <EmptyState title="Esta saga no existe">
        <Link to="/biblioteca" className="text-accent hover:underline">
          Volver a la biblioteca
        </Link>
      </EmptyState>
    )

  const { saga, items } = data
  const entries = coverEntries(saga, items)
  const { resolved, total } = progress(items)
  const hiddenCount = items.length - total

  const handleDelete = async () => {
    if (!confirm(`¿Borrar la saga «${saga.name}»? No se puede deshacer.`)) return
    await deleteSaga(saga.id)
    navigate('/biblioteca', { replace: true })
  }

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-sm text-muted">
            <MediaIcon type={saga.mediaType} />
            {sagaStatusLabel[sagaStatus(items)]}
            {!saga.isLinear && <span>· Sin orden</span>}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{saga.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <ProgressBar value={resolved} total={total} />
            <span className="text-xs text-muted">Última vez: {relativeTime(saga.lastActivityAt)}</span>
            {hiddenCount > 0 && <span className="text-xs text-muted">{hiddenCount} ocultas</span>}
          </div>
        </div>
        <button type="button" onClick={handleDelete} className={`${buttonGhost} hover:text-red-400`}>
          <Trash2 size={16} />
          Borrar saga
        </button>
      </header>

      <p className="mb-4 text-sm text-muted">Pulsa una portada para cambiar su estado.</p>

      <ol className="grid grid-cols-3 gap-x-4 gap-y-6 pt-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
        {entries.map(({ item, visual }) => (
          <li key={item.id} className="flex flex-col gap-2">
            <Cover
              title={item.title}
              coverUrl={item.coverUrl}
              coverBlobId={item.coverBlobId}
              mediaType={saga.mediaType}
              visual={visual}
              size="fluid"
              onClick={(e) => setMenu({ item, anchor: e.currentTarget.getBoundingClientRect() })}
            />
            <div className="min-w-0">
              <p className="line-clamp-2 text-xs font-medium leading-snug">{item.title}</p>
              {item.year && <p className="text-xs text-muted">{item.year}</p>}
            </div>
          </li>
        ))}
      </ol>

      {menu && (
        <StatusMenu
          anchor={menu.anchor}
          title={menu.item.title}
          current={menu.item.status}
          onClose={closeMenu}
          onSelect={async (status) => {
            setMenu(null)
            await setItemStatus(menu.item.id, status)
          }}
        />
      )}
    </>
  )
}
