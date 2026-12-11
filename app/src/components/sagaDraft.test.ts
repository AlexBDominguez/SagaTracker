import { describe, expect, it } from 'vitest'
import { draftToItems, emptyDraftItem } from './sagaDraft'

describe('draftToItems', () => {
  it('drops empty rows, trims text and parses the year', () => {
    const items = draftToItems([
      { ...emptyDraftItem(), title: '  Dune ', year: '1965', coverUrl: ' https://x/dune.jpg ' },
      { ...emptyDraftItem(), title: '   ' },
      { ...emptyDraftItem(), title: 'Sin año', year: '' },
    ])
    expect(items).toEqual([
      { title: 'Dune', year: 1965, coverUrl: 'https://x/dune.jpg', coverBlob: undefined },
      { title: 'Sin año', year: undefined, coverUrl: undefined, coverBlob: undefined },
    ])
  })

  it('prefers an uploaded image over the URL', () => {
    const blob = new Blob(['img'])
    const [item] = draftToItems([{ ...emptyDraftItem(), title: 'Dune', coverUrl: 'https://x', coverBlob: blob }])
    expect(item.coverUrl).toBeUndefined()
    expect(item.coverBlob).toBe(blob)
  })
})
