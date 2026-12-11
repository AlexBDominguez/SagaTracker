import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { getSagaItems } from '../db/repo'
import type { Saga, SagaItem } from '../domain/types'

export interface SagaWithItems {
  saga: Saga
  items: SagaItem[]
}

/** All sagas with their items (sorted by order). `undefined` while loading. */
export function useSagaList(): SagaWithItems[] | undefined {
  return useLiveQuery(async () => {
    const [sagas, items] = await Promise.all([db.sagas.toArray(), db.items.toArray()])
    const bySaga = new Map<string, SagaItem[]>()
    for (const item of items) {
      const list = bySaga.get(item.sagaId)
      if (list) list.push(item)
      else bySaga.set(item.sagaId, [item])
    }
    return sagas.map((saga) => ({
      saga,
      items: (bySaga.get(saga.id) ?? []).sort((a, b) => a.order - b.order),
    }))
  })
}

/** One saga with its items. `undefined` while loading, `null` if it doesn't exist. */
export function useSaga(id: string | undefined): SagaWithItems | null | undefined {
  return useLiveQuery(async () => {
    if (!id) return null
    const saga = await db.sagas.get(id)
    if (!saga) return null
    return { saga, items: await getSagaItems(id) }
  }, [id])
}
