import { describe, expect, it } from 'vitest'
import { relativeTime } from './time'

const now = new Date('2026-12-01T12:00:00.000Z')

describe('relativeTime', () => {
  it('formats past dates in Spanish', () => {
    expect(relativeTime('2026-08-01T12:00:00.000Z', now)).toBe('hace 4 meses')
    expect(relativeTime('2026-11-30T12:00:00.000Z', now)).toBe('ayer')
    expect(relativeTime('2024-12-01T12:00:00.000Z', now)).toBe('hace 2 años')
  })

  it('says "ahora mismo" for the last minute', () => {
    expect(relativeTime('2026-12-01T11:59:30.000Z', now)).toBe('ahora mismo')
  })
})
