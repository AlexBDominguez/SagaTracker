export type MediaType = 'book' | 'game'
export type ItemStatus = 'pending' | 'in_progress' | 'done' | 'skipped'

export interface SagaSource {
  provider: 'hardcover' | 'igdb' | 'manual'
  externalId?: string
}

export interface Saga {
  id: string
  name: string
  originalName?: string
  mediaType: MediaType
  isLinear: boolean
  source?: SagaSource
  notes?: string
  createdAt: string
  lastActivityAt: string
  archived: boolean
}

export interface SagaItem {
  id: string
  sagaId: string
  order: number
  title: string
  originalTitle?: string
  coverUrl?: string
  coverBlobId?: string
  year?: number
  // Profile data ("ficha"), filled from the API on import when available, editable by hand
  creators?: string[] // authors (books) / developers (games)
  pages?: number
  description?: string
  status: ItemStatus
  hidden: boolean
  externalId?: string
  startedAt?: string
  finishedAt?: string
}

/** How a cover is rendered: the item status plus the derived "next" highlight. */
export type CoverVisual = 'done' | 'in_progress' | 'next' | 'pending' | 'skipped'
