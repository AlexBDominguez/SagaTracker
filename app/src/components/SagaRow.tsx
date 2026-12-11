import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { CoverVisual, MediaType } from '../domain/types'
import { Cover } from './Cover'
import { MediaIcon } from './MediaIcon'
import { ProgressBar } from './ProgressBar'

export interface SagaRowItem {
  id: string
  title: string
  coverUrl?: string
  coverBlobId?: string
  visual: CoverVisual
}

interface SagaRowProps {
  to: string
  name: string
  mediaType: MediaType
  items: SagaRowItem[]
  resolved: number
  total: number
  lastActivityLabel: string
}

export function SagaRow({ to, name, mediaType, items, resolved, total, lastActivityLabel }: SagaRowProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface/60 p-4 sm:p-5">
      <header className="mb-1 flex items-center justify-between gap-3">
        <Link to={to} className="group flex min-w-0 items-center gap-2">
          <MediaIcon type={mediaType} />
          <h2 className="truncate text-lg font-bold tracking-tight group-hover:text-accent">{name}</h2>
          <ChevronRight size={18} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
        </Link>
        <ProgressBar value={resolved} total={total} />
      </header>

      {/* pt/pb leave room for the "Siguiente" label and the hover lift inside the scroll container */}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 pt-4 sm:-mx-5 sm:px-5">
        {items.map((item) => (
          <Cover
            key={item.id}
            title={item.title}
            coverUrl={item.coverUrl}
            coverBlobId={item.coverBlobId}
            mediaType={mediaType}
            visual={item.visual}
            size="sm"
          />
        ))}
      </div>

      <p className="mt-1 text-xs text-muted">Última vez: {lastActivityLabel}</p>
    </section>
  )
}
