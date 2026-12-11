import Dexie, { type EntityTable } from 'dexie'
import type { SagaSort } from '../domain/rules'
import type { Saga, SagaItem } from '../domain/types'

/** Cover image uploaded by hand (resized before storing). */
export interface CoverBlob {
  id: string
  blob: Blob
}

export interface Settings {
  id: 'app' // single row
  forgottenMonths: number
  sortBy: SagaSort
}

/** Cached API responses, to stay within rate limits. */
export interface ApiCacheEntry {
  key: string
  data: unknown
  fetchedAt: string
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  forgottenMonths: 6,
  sortBy: 'activity',
}

export class SagaDB extends Dexie {
  sagas!: EntityTable<Saga, 'id'>
  items!: EntityTable<SagaItem, 'id'>
  covers!: EntityTable<CoverBlob, 'id'>
  settings!: EntityTable<Settings, 'id'>
  apiCache!: EntityTable<ApiCacheEntry, 'key'>

  constructor(name = 'saga-tracker') {
    super(name)
    // Only indexed fields are listed. Booleans can't be indexed in IndexedDB.
    this.version(1).stores({
      sagas: 'id, mediaType, lastActivityAt',
      items: 'id, sagaId, [sagaId+order]',
      covers: 'id',
      settings: 'id',
      apiCache: 'key, fetchedAt',
    })
  }
}

export const db = new SagaDB()
