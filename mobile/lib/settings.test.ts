import { describe, expect, it, vi } from 'vitest'
const upsert = vi.fn(async () => ({ error: null }))
vi.mock('./supabase', () => ({ supabase: { from: () => ({ upsert }) } }))
import { addContext, normalizeContext } from './settings'

describe('contexts', () => {
  it('normalises like the web: trimmed, @ prefix, lower case', () => {
    expect(normalizeContext('  Office ')).toBe('@office')
    expect(normalizeContext('@Phone')).toBe('@phone')
  })

  it('refuses empty and too long names', () => {
    expect(() => normalizeContext('   ')).toThrow()
    expect(() => normalizeContext('x'.repeat(51))).toThrow()
  })

  it('saves the normalised name without duplicates', async () => {
    await expect(addContext('u1', 'Errands')).resolves.toBe('@errands')
    expect(upsert).toHaveBeenCalledWith({ user_id: 'u1', name: '@errands' }, { onConflict: 'user_id,name' })
  })
})
