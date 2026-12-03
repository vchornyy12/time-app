import { describe, expect, it, vi } from 'vitest'
const calls: { table: string; ops: [string, unknown[]][] }[] = []
let nextResult: (table: string, ops: [string, unknown[]][]) => unknown = () => ({ data: null, error: null })
function chain(table: string) {
  const entry = { table, ops: [] as [string, unknown[]][] }
  calls.push(entry)
  const proxy: unknown = new Proxy({}, {
    get(_, name: string) {
      if (name === 'then') return (resolve: (v: unknown) => void) => resolve(nextResult(table, entry.ops))
      return (...args: unknown[]) => { entry.ops.push([name, args]); return proxy }
    },
  })
  return proxy
}
vi.mock('./supabase', () => ({ supabase: { from: (table: string) => chain(table) } }))
import { fetchWeekSummary, saveReviewComplete, sweepLines } from './review'

describe('weekly review', () => {
  it('turns a mind sweep into one item per non-empty line', () => {
    expect(sweepLines('  Call Anna \n\n Buy milk\n   \nFix bike')).toEqual(['Call Anna', 'Buy milk', 'Fix bike'])
  })

  it('counts the last 7 days for the signed-in user', async () => {
    calls.length = 0
    let n = 0
    nextResult = () => ({ count: ++n, error: null })
    const summary = await fetchWeekSummary('u1', new Date('2026-12-09T12:00:00Z'))
    expect(summary).toEqual({ completed: 1, captured: 2, projectsCompleted: 3, activeProjects: 4, nextActions: 5, inbox: 6 })
    expect(calls.every(call => call.ops.some(([op, args]) => op === 'eq' && args[0] === 'user_id' && args[1] === 'u1'))).toBe(true)
    const since = calls[0].ops.find(([op]) => op === 'gte')?.[1]
    expect(since).toEqual(['completed_at', new Date('2026-12-02T12:00:00Z').toISOString()])
  })

  it('fails instead of showing zeros when a count fails', async () => {
    nextResult = (table) => table === 'projects' ? { count: null, error: new Error('offline') } : { count: 1, error: null }
    await expect(fetchWeekSummary('u1')).rejects.toThrow('offline')
  })

  it('records the finished review for this user only', async () => {
    calls.length = 0
    nextResult = () => ({ error: null })
    await saveReviewComplete('u1')
    const [op, args] = calls[0].ops[0]
    expect(calls[0].table).toBe('user_preferences')
    expect(op).toBe('upsert')
    expect((args[0] as { user_id: string }).user_id).toBe('u1')
    expect(args[1]).toEqual({ onConflict: 'user_id' })
    await expect(saveReviewComplete('')).rejects.toThrow()
  })
})
