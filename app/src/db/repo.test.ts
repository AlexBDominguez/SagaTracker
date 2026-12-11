import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { SagaDB } from './db'
import { createSaga, deleteSaga, getSagaItems, getSettings, setItemStatus, updateSettings } from './repo'

let db: SagaDB

beforeEach(() => {
  db = new SagaDB(`test-${crypto.randomUUID()}`)
})

afterEach(async () => {
  await db.delete()
})

const dune = { name: 'Dune', mediaType: 'book' as const, isLinear: true, source: { provider: 'manual' as const } }

describe('createSaga', () => {
  it('stores the saga and its items in order with defaults', async () => {
    const id = await createSaga(dune, [{ title: 'Dune' }, { title: 'El mesías de Dune', hidden: true }], db)

    const saga = await db.sagas.get(id)
    expect(saga?.archived).toBe(false)
    expect(saga?.createdAt).toBe(saga?.lastActivityAt)

    const items = await getSagaItems(id, db)
    expect(items.map((i) => [i.title, i.order, i.status, i.hidden])).toEqual([
      ['Dune', 0, 'pending', false],
      ['El mesías de Dune', 1, 'pending', true],
    ])
  })
})

describe('createSaga with uploaded covers', () => {
  it('stores the blob and links it to the item', async () => {
    const id = await createSaga(dune, [{ title: 'Dune', coverBlob: new Blob(['img']) }, { title: 'Sin portada' }], db)
    const [withCover, without] = await getSagaItems(id, db)

    expect(withCover.coverBlobId).toBeDefined()
    expect(await db.covers.get(withCover.coverBlobId!)).toBeDefined()
    expect(without.coverBlobId).toBeUndefined()
    expect(withCover).not.toHaveProperty('coverBlob')
  })
})

describe('setItemStatus', () => {
  it('updates the item and bumps the saga activity', async () => {
    const id = await createSaga(dune, [{ title: 'Dune' }], db)
    await db.sagas.update(id, { lastActivityAt: '2020-01-01T00:00:00.000Z' })
    const [item] = await getSagaItems(id, db)

    await setItemStatus(item.id, 'done', db)

    const updated = await db.items.get(item.id)
    expect(updated?.status).toBe('done')
    expect(updated?.finishedAt).toBeDefined()
    expect((await db.sagas.get(id))?.lastActivityAt).not.toBe('2020-01-01T00:00:00.000Z')
  })

  it('fails for unknown items', async () => {
    await expect(setItemStatus('nope', 'done', db)).rejects.toThrow()
  })
})

describe('deleteSaga', () => {
  it('removes the saga, its items and its uploaded covers, leaving others alone', async () => {
    const id = await createSaga(dune, [{ title: 'Dune', coverBlob: new Blob(['x']) }], db)
    const [{ coverBlobId }] = await getSagaItems(id, db)
    const otherId = await createSaga({ ...dune, name: 'Otra' }, [{ title: 'Otro' }], db)

    await deleteSaga(id, db)

    expect(await db.sagas.get(id)).toBeUndefined()
    expect(await getSagaItems(id, db)).toEqual([])
    expect(await db.covers.get(coverBlobId!)).toBeUndefined()
    expect(await getSagaItems(otherId, db)).toHaveLength(1)
  })
})

describe('settings', () => {
  it('returns defaults and merges updates', async () => {
    expect((await getSettings(db)).forgottenMonths).toBe(6)
    await updateSettings({ forgottenMonths: 3 }, db)
    expect(await getSettings(db)).toMatchObject({ forgottenMonths: 3, sortBy: 'activity' })
  })
})
