import type { CoverVisual, ItemStatus, Saga, SagaItem } from './types'

export type SagaStatus = 'not_started' | 'in_progress' | 'completed'
export type SagaSort = 'activity' | 'name' | 'progress'

/** done and skipped both count as "resolved" for progress and completion. */
export function isResolved(status: ItemStatus): boolean {
  return status === 'done' || status === 'skipped'
}

/** Non-hidden items, in the user's order. */
export function visibleItems(items: readonly SagaItem[]): SagaItem[] {
  return items.filter((i) => !i.hidden).sort((a, b) => a.order - b.order)
}

/**
 * First visible item, in order, that is pending or in progress.
 * Non-linear sagas have no "next".
 */
export function nextItem(saga: Pick<Saga, 'isLinear'>, items: readonly SagaItem[]): SagaItem | undefined {
  if (!saga.isLinear) return undefined
  return visibleItems(items).find((i) => i.status === 'pending' || i.status === 'in_progress')
}

export function progress(items: readonly SagaItem[]): { resolved: number; total: number } {
  const visible = visibleItems(items)
  return { resolved: visible.filter((i) => isResolved(i.status)).length, total: visible.length }
}

export function sagaStatus(items: readonly SagaItem[]): SagaStatus {
  const visible = visibleItems(items)
  if (visible.length > 0 && visible.every((i) => isResolved(i.status))) return 'completed'
  if (visible.some((i) => i.status === 'done' || i.status === 'in_progress')) return 'in_progress'
  return 'not_started'
}

/** How each cover is drawn. Only a pending item can be highlighted as "next". */
export function coverVisual(item: SagaItem, next: SagaItem | undefined): CoverVisual {
  if (item.status === 'pending' && next?.id === item.id) return 'next'
  return item.status
}

const MS_PER_MONTH = 1000 * 60 * 60 * 24 * 30.44

/** An in-progress saga with no activity for more than `months` months. */
export function isForgotten(
  saga: Pick<Saga, 'lastActivityAt' | 'archived'>,
  items: readonly SagaItem[],
  months: number,
  now: Date = new Date(),
): boolean {
  if (saga.archived || sagaStatus(items) !== 'in_progress') return false
  return now.getTime() - new Date(saga.lastActivityAt).getTime() > months * MS_PER_MONTH
}

/**
 * Returns the item with a new status and consistent dates:
 * startedAt is set the first time it moves past pending,
 * finishedAt is set when done and cleared otherwise.
 */
export function withStatus(item: SagaItem, status: ItemStatus, now: Date = new Date()): SagaItem {
  const iso = now.toISOString()
  const next: SagaItem = { ...item, status }
  if ((status === 'in_progress' || status === 'done') && !item.startedAt) next.startedAt = iso
  if (status === 'done') next.finishedAt = item.status === 'done' ? item.finishedAt : iso
  else delete next.finishedAt
  if (status === 'pending') delete next.startedAt
  return next
}

/** Sort comparator for saga lists. */
export function compareSagas(
  sort: SagaSort,
  a: { saga: Saga; items: readonly SagaItem[] },
  b: { saga: Saga; items: readonly SagaItem[] },
): number {
  switch (sort) {
    case 'activity':
      return b.saga.lastActivityAt.localeCompare(a.saga.lastActivityAt)
    case 'name':
      return a.saga.name.localeCompare(b.saga.name, 'es', { sensitivity: 'base' })
    case 'progress': {
      const ratio = (items: readonly SagaItem[]) => {
        const p = progress(items)
        return p.total === 0 ? 0 : p.resolved / p.total
      }
      return ratio(b.items) - ratio(a.items)
    }
  }
}
