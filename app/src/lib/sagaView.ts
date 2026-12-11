import { coverVisual, nextItem, visibleItems, type SagaStatus } from '../domain/rules'
import type { CoverVisual, Saga, SagaItem } from '../domain/types'

export interface CoverEntry {
  item: SagaItem
  visual: CoverVisual
}

/** Visible items of a saga, in order, with how each cover should look. */
export function coverEntries(saga: Saga, items: readonly SagaItem[]): CoverEntry[] {
  const next = nextItem(saga, items)
  return visibleItems(items).map((item) => ({ item, visual: coverVisual(item, next) }))
}

export const sagaStatusLabel: Record<SagaStatus, string> = {
  not_started: 'Sin empezar',
  in_progress: 'En curso',
  completed: 'Completada',
}
