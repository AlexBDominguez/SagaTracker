import { Check, Clock, SkipForward } from 'lucide-react'
import { useState } from 'react'
import type { CoverVisual, MediaType } from '../domain/types'
import { useCoverSrc } from '../hooks/useCoverSrc'

type Size = 'sm' | 'md' | 'lg' | 'fluid'

interface CoverProps {
  title: string
  coverUrl?: string
  coverBlobId?: string
  mediaType: MediaType
  visual: CoverVisual
  size?: Size
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void
}

const widths: Record<Size, string> = {
  sm: 'w-20 sm:w-24',
  md: 'w-28 sm:w-32',
  lg: 'w-40 sm:w-48',
  fluid: 'w-full',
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

export function Cover({ title, coverUrl, coverBlobId, mediaType, visual, size = 'md', onClick }: CoverProps) {
  const src = useCoverSrc(coverUrl, coverBlobId)
  const [failedSrc, setFailedSrc] = useState<string>()
  const showImage = src && src !== failedSrc
  const aspect = mediaType === 'book' ? 'aspect-[2/3]' : 'aspect-[3/4]'
  const hue = hueFrom(title)
  const artwork = `transition-[filter,opacity] duration-300 ${artworkClasses[visual]}`

  const content = (
    <>
      <div
        className={`relative ${aspect} overflow-hidden rounded-lg bg-surface-2 shadow-lg shadow-black/40 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/60 group-focus-visible:ring-2 group-focus-visible:ring-accent ${frameClasses[visual]}`}
      >
        {showImage ? (
          <img
            src={src}
            alt={title}
            loading="lazy"
            onError={() => setFailedSrc(src)}
            className={`h-full w-full object-cover ${artwork}`}
          />
        ) : (
          <div
            className={`flex h-full w-full items-end p-2 ${artwork}`}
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
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-bg shadow-md">
          Siguiente
        </span>
      )}
    </>
  )

  const base = `group relative shrink-0 snap-start ${widths[size]} text-left`
  return onClick ? (
    <button type="button" onClick={onClick} title={title} className={`${base} cursor-pointer focus-visible:outline-none`}>
      {content}
    </button>
  ) : (
    <div title={title} className={base}>
      {content}
    </div>
  )
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full backdrop-blur ${className}`}>
      {children}
    </span>
  )
}
