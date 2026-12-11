import type { NewSagaItem } from '../db/repo'
import type { MediaType } from '../domain/types'

export interface DraftItem {
  key: string
  title: string
  year: string
  coverUrl: string
  coverBlob?: Blob
  previewUrl?: string // object URL for coverBlob
}

export interface SagaDraft {
  name: string
  mediaType: MediaType
  isLinear: boolean
  items: DraftItem[]
}

export const emptyDraftItem = (): DraftItem => ({ key: crypto.randomUUID(), title: '', year: '', coverUrl: '' })

export const emptyDraft = (): SagaDraft => ({ name: '', mediaType: 'book', isLinear: true, items: [emptyDraftItem()] })

/** Turns the filled-in rows into items for the repository (empty rows are dropped). */
export function draftToItems(items: DraftItem[]): NewSagaItem[] {
  return items
    .filter((i) => i.title.trim())
    .map((i) => {
      const year = Number.parseInt(i.year, 10)
      return {
        title: i.title.trim(),
        year: Number.isFinite(year) && year > 0 ? year : undefined,
        coverUrl: i.coverBlob ? undefined : i.coverUrl.trim() || undefined,
        coverBlob: i.coverBlob,
      }
    })
}
