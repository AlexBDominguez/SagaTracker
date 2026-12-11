import { describe, expect, it } from 'vitest'
import {
  compareSagas,
  coverVisual,
  isForgotten,
  nextItem,
  progress,
  sagaStatus,
  visibleItems,
  withStatus,
} from './rules'
import type { ItemStatus, Saga, SagaItem } from './types'

let seq = 0
function item(status: ItemStatus, extra: Partial<SagaItem> = {}): SagaItem {
  seq++
  return { id: `i${seq}`, sagaId: 's', order: seq, title: `Item ${seq}`, status, hidden: false, ...extra }
}

function saga(extra: Partial<Saga> = {}): Saga {
  return {
    id: 's',
    name: 'Saga',
    mediaType: 'book',
    isLinear: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    lastActivityAt: '2026-01-01T00:00:00.000Z',
    archived: false,
    ...extra,
  }
}

describe('visibleItems', () => {
  it('drops hidden items and sorts by order', () => {
    const a = item('pending', { order: 3 })
    const b = item('pending', { order: 1, hidden: true })
    const c = item('pending', { order: 2 })
    expect(visibleItems([a, b, c]).map((i) => i.id)).toEqual([c.id, a.id])
  })
})

describe('nextItem', () => {
  it('is the first visible pending or in-progress item in order', () => {
    const items = [item('done'), item('skipped'), item('pending'), item('pending')]
    expect(nextItem(saga(), items)?.id).toBe(items[2].id)
  })

  it('can be an in-progress item', () => {
    const items = [item('done'), item('in_progress'), item('pending')]
    expect(nextItem(saga(), items)?.id).toBe(items[1].id)
  })

  it('ignores hidden items', () => {
    const items = [item('done'), item('pending', { hidden: true }), item('pending')]
    expect(nextItem(saga(), items)?.id).toBe(items[2].id)
  })

  it('respects the user order, not insertion order', () => {
    const late = item('pending', { order: 99 })
    const early = item('pending', { order: 0 })
    expect(nextItem(saga(), [late, early])?.id).toBe(early.id)
  })

  it('is undefined when everything is resolved', () => {
    expect(nextItem(saga(), [item('done'), item('skipped')])).toBeUndefined()
  })

  it('is undefined for non-linear sagas', () => {
    expect(nextItem(saga({ isLinear: false }), [item('pending')])).toBeUndefined()
  })
})

describe('progress', () => {
  it('counts done and skipped as resolved, over visible items', () => {
    const items = [item('done'), item('skipped'), item('in_progress'), item('pending'), item('done', { hidden: true })]
    expect(progress(items)).toEqual({ resolved: 2, total: 4 })
  })

  it('handles empty sagas', () => {
    expect(progress([])).toEqual({ resolved: 0, total: 0 })
  })
})

describe('sagaStatus', () => {
  it('is not started with nothing done or in progress', () => {
    expect(sagaStatus([item('pending'), item('pending')])).toBe('not_started')
    expect(sagaStatus([])).toBe('not_started')
  })

  it('is in progress when something is in progress, even with nothing done', () => {
    expect(sagaStatus([item('in_progress'), item('pending')])).toBe('in_progress')
  })

  it('is in progress with some done and some pending', () => {
    expect(sagaStatus([item('done'), item('pending')])).toBe('in_progress')
  })

  it('is completed when every visible item is done or skipped', () => {
    expect(sagaStatus([item('done'), item('skipped'), item('pending', { hidden: true })])).toBe('completed')
  })
})

describe('coverVisual', () => {
  it('highlights only the pending next item', () => {
    const items = [item('done'), item('pending'), item('pending')]
    const next = nextItem(saga(), items)
    expect(items.map((i) => coverVisual(i, next))).toEqual(['done', 'next', 'pending'])
  })

  it('keeps the in-progress look when the next item is in progress', () => {
    const items = [item('in_progress'), item('pending')]
    const next = nextItem(saga(), items)
    expect(items.map((i) => coverVisual(i, next))).toEqual(['in_progress', 'pending'])
  })
})

describe('isForgotten', () => {
  const now = new Date('2026-12-01T00:00:00.000Z')
  const inProgress = [item('done'), item('pending')]

  it('flags in-progress sagas idle for longer than the threshold', () => {
    expect(isForgotten(saga({ lastActivityAt: '2026-05-01T00:00:00.000Z' }), inProgress, 6, now)).toBe(true)
  })

  it('does not flag recent activity', () => {
    expect(isForgotten(saga({ lastActivityAt: '2026-09-01T00:00:00.000Z' }), inProgress, 6, now)).toBe(false)
  })

  it('does not flag sagas that are not in progress or are archived', () => {
    const old = '2020-01-01T00:00:00.000Z'
    expect(isForgotten(saga({ lastActivityAt: old }), [item('pending')], 6, now)).toBe(false)
    expect(isForgotten(saga({ lastActivityAt: old }), [item('done')], 6, now)).toBe(false)
    expect(isForgotten(saga({ lastActivityAt: old, archived: true }), inProgress, 6, now)).toBe(false)
  })
})

describe('withStatus', () => {
  const t1 = new Date('2026-01-01T00:00:00.000Z')
  const t2 = new Date('2026-02-01T00:00:00.000Z')

  it('sets startedAt once and finishedAt when done', () => {
    const started = withStatus(item('pending'), 'in_progress', t1)
    expect(started.startedAt).toBe(t1.toISOString())
    const done = withStatus(started, 'done', t2)
    expect(done.startedAt).toBe(t1.toISOString())
    expect(done.finishedAt).toBe(t2.toISOString())
  })

  it('keeps the original finishedAt if already done', () => {
    const done = withStatus(item('pending'), 'done', t1)
    expect(withStatus(done, 'done', t2).finishedAt).toBe(t1.toISOString())
  })

  it('clears dates when going back to pending', () => {
    const done = withStatus(item('pending'), 'done', t1)
    const reset = withStatus(done, 'pending', t2)
    expect(reset.startedAt).toBeUndefined()
    expect(reset.finishedAt).toBeUndefined()
  })

  it('does not mutate the input', () => {
    const original = item('pending')
    withStatus(original, 'done', t1)
    expect(original.status).toBe('pending')
  })
})

describe('compareSagas', () => {
  const a = { saga: saga({ name: 'Álamo', lastActivityAt: '2026-01-01T00:00:00.000Z' }), items: [item('done'), item('pending')] }
  const b = { saga: saga({ name: 'Zeta', lastActivityAt: '2026-06-01T00:00:00.000Z' }), items: [item('pending'), item('pending')] }

  it('sorts by most recent activity first', () => {
    expect([a, b].sort((x, y) => compareSagas('activity', x, y))[0]).toBe(b)
  })

  it('sorts by name, ignoring accents', () => {
    expect([b, a].sort((x, y) => compareSagas('name', x, y))[0]).toBe(a)
  })

  it('sorts by progress, highest first', () => {
    expect([b, a].sort((x, y) => compareSagas('progress', x, y))[0]).toBe(a)
  })
})
