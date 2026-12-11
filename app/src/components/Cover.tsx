import { Check, Clock, SkipForward } from 'lucide-react'
import type { CoverVisual, MediaType } from '../domain/types'

type Size = 'sm' | 'md' | 'lg'

interface CoverProps {
  title: string
  coverUrl?: string
  mediaType: MediaType
  visual: CoverVisual
  size?: Size
  onClick?: () => void
}

const widths: Record<Size, string> = {
  sm: 'w-20 sm:w-24',
  md: 'w-28 sm:w-32',
  lg: 'w-40 sm:w-48',
}

// Frame (ring/glow) and artwork (filters) are styled separately:
// a filter on the frame would also grey out the accent ring.
const frameClasses: Record<CoverVisual, string> = {
  done: '',
  in_progress: 'ring-2 ring-accent/50',
  next: 'ring-2 ring-accent shadow-[0_0_24px_-2px] shadow-accent/60',
  pending: '',
  skipped: '',
}

const artworkClasses: Record<CoverVisual, string> = {
  done: '',
  in_progress: '',
  next: 'grayscale opacity-75', // not read yet, but stands out from the rest of pending
  pending: 'grayscale opacity-35',
  skipped: 'grayscale opacity-50',
}

/** Deterministic hue from a string, for placeholder covers. */
function hueFrom(text: string): number {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 360
  return h
}

export function Cover({ title, coverUrl, mediaType, visual, size = 'md', onClick }: CoverProps) {
  const aspect = mediaType === 'book' ? 'aspect-[2/3]' : 'aspect-[3/4]'
  const hue = hueFrom(title)
  const Tag = onClick ? 'button' : 'div'

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      title={title}
      className={`group relative shrink-0 snap-start ${widths[size]} text-left focus-visible:outline-none`}
    >
      <div
        className={`relative ${aspect} overflow-hidden rounded-lg bg-surface-2 shadow-lg shadow-black/40 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/60 group-focus-visible:ring-2 group-focus-visible:ring-accent ${frameClasses[visual]}`}
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={title}
            loading="lazy"
            className={`h-full w-full object-cover transition-[filter,opacity] duration-300 ${artworkClasses[visual]}`}
          />
        ) : (
          <div
            className={`flex h-full w-full items-end p-2 transition-[filter,opacity] duration-300 ${artworkClasses[visual]}`}
            style={{
              background: `linear-gradient(160deg, hsl(${hue} 45% 32%), hsl(${(hue + 40) % 360} 50% 14%))`,
            }}
          >
            <span className="line-clamp-4 text-xs font-semibold leading-tight text-white/90">{title}</span>
          </div>
        )}

        {visual === 'done' && (
          <Badge className="bg-black/60 text-accent">
            <Check size={12} strokeWidth={3} />
          </Badge>
        )}
        {visual === 'in_progress' && (
          <Badge className="bg-accent text-bg">
            <Clock size={12} strokeWidth={3} />
          </Badge>
        )}
        {visual === 'skipped' && (
          <Badge className="bg-black/60 text-muted">
            <SkipForward size={12} strokeWidth={3} />
          </Badge>
        )}
      </div>

      {visual === 'next' && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-bg shadow-md">
          Siguiente
        </span>
      )}
    </Tag>
  )
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full backdrop-blur ${className}`}>
      {children}
    </span>
  )
}
