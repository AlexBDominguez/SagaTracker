import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { coverObjectUrl } from '../lib/coverUrls'

/** Image src for a cover: an uploaded blob (by id) takes precedence over a remote URL. */
export function useCoverSrc(coverUrl?: string, coverBlobId?: string): string | undefined {
  const blob = useLiveQuery(
    async () => (coverBlobId ? (await db.covers.get(coverBlobId))?.blob : undefined),
    [coverBlobId],
  )
  return coverBlobId && blob ? coverObjectUrl(coverBlobId, blob) : coverUrl
}
