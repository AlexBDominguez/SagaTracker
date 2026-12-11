import { withStatus } from '../domain/rules'
import type { ItemStatus, Saga, SagaItem } from '../domain/types'
import { releaseCoverUrls } from '../lib/coverUrls'
import { db as defaultDb, DEFAULT_SETTINGS, type CoverBlob, type SagaDB, type Settings } from './db'

export const newId = (): string => crypto.randomUUID()

export type NewSaga = Omit<Saga, 'id' | 'createdAt' | 'lastActivityAt' | 'archived'> & { archived?: boolean }
export type NewSagaItem = Omit<SagaItem, 'id' | 'sagaId' | 'order' | 'status' | 'hidden' | 'coverBlobId'> &
  Partial<Pick<SagaItem, 'status' | 'hidden'>> & {
    /** Uploaded cover image (already resized). Stored in the covers table. */
    coverBlob?: Blob
  }

/** Creates a saga with its items (in the given order) and uploaded covers in one transaction. Returns the saga id. */
export async function createSaga(input: NewSaga, items: NewSagaItem[], db: SagaDB = defaultDb): Promise<string> {
  const now = new Date().toISOString()
  const saga: Saga = { ...input, id: newId(), archived: input.archived ?? false, createdAt: now, lastActivityAt: now }
  const covers: CoverBlob[] = []
  const rows: SagaItem[] = items.map(({ coverBlob, ...item }, index) => {
    const row: SagaItem = {
      ...item,
      id: newId(),
      sagaId: saga.id,
      order: index,
      status: item.status ?? 'pending',
      hidden: item.hidden ?? false,
    }
    if (coverBlob) {
      row.coverBlobId = newId()
      covers.push({ id: row.coverBlobId, blob: coverBlob })
    }
    return row
  })
  await db.transaction('rw', db.sagas, db.items, db.covers, async () => {
    await db.covers.bulkAdd(covers)
    await db.sagas.add(saga)
    await db.items.bulkAdd(rows)
  })
  return saga.id
}

/** Changes an item's status and bumps the saga's lastActivityAt. */
export async function setItemStatus(itemId: string, status: ItemStatus, db: SagaDB = defaultDb): Promise<void> {
  const now = new Date()
  await db.transaction('rw', db.sagas, db.items, async () => {
    const item = await db.items.get(itemId)
    if (!item) throw new Error(`Item ${itemId} not found`)
    await db.items.put(withStatus(item, status, now))
    await db.sagas.update(item.sagaId, { lastActivityAt: now.toISOString() })
  })
}

export async function updateSaga(
  id: string,
  changes: Partial<Omit<Saga, 'id' | 'createdAt'>>,
  db: SagaDB = defaultDb,
): Promise<void> {
  await db.sagas.update(id, changes)
}

/** Deletes a saga, its items and any uploaded covers they used. */
export async function deleteSaga(id: string, db: SagaDB = defaultDb): Promise<void> {
  await db.transaction('rw', db.sagas, db.items, db.covers, async () => {
    const items = await db.items.where('sagaId').equals(id).toArray()
    const coverIds = items.map((i) => i.coverBlobId).filter((c): c is string => !!c)
    await db.covers.bulkDelete(coverIds)
    await db.items.where('sagaId').equals(id).delete()
    await db.sagas.delete(id)
    releaseCoverUrls(coverIds)
  })
}

/** Items of a saga, in order. */
export function getSagaItems(sagaId: string, db: SagaDB = defaultDb): Promise<SagaItem[]> {
  return db.items.where('[sagaId+order]').between([sagaId, -Infinity], [sagaId, Infinity]).toArray()
}

export async function getSettings(db: SagaDB = defaultDb): Promise<Settings> {
  return (await db.settings.get('app')) ?? DEFAULT_SETTINGS
}

export async function updateSettings(changes: Partial<Omit<Settings, 'id'>>, db: SagaDB = defaultDb): Promise<void> {
  const current = await getSettings(db)
  await db.settings.put({ ...current, ...changes, id: 'app' })
}
