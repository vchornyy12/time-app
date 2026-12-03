import { describe, expect, it, vi } from 'vitest'
vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: vi.fn(), setItem: vi.fn() } }))
vi.mock('expo-notifications', () => ({}))
vi.mock('./supabase', () => ({ supabase: {} }))
import { planReminders } from './reminders'

const now = new Date(2026, 11, 2, 12, 0, 0)

describe('planReminders', () => {
  it('reminds 10 minutes before a calendar item', () => {
    const [r] = planReminders([{ kind: 'calendar', id: 'a', title: 'Call Anna', scheduledAt: new Date(2026, 11, 2, 15, 0).toISOString() }], now)
    expect(r.at).toEqual(new Date(2026, 11, 2, 14, 50))
    expect(r.id).toBe('calendar:a')
    expect(r.title).toBe('Call Anna')
  })

  it('reminds at the start when it begins in under 10 minutes', () => {
    const start = new Date(2026, 11, 2, 12, 5)
    const [r] = planReminders([{ kind: 'calendar', id: 'a', title: 'Standup', scheduledAt: start.toISOString() }], now)
    expect(r.at).toEqual(start)
  })

  it('reminds at 09:00 on the day a Waiting For item is expected', () => {
    const [r] = planReminders([{ kind: 'waiting_for', id: 'w', title: 'Budget', dueDate: '2026-12-04', delegatedTo: 'Anna' }], now)
    expect(r.at).toEqual(new Date(2026, 11, 4, 9, 0))
    expect(r.title).toBe('Follow up: Budget')
    expect(r.body).toBe('Expected today from Anna')
  })

  it('skips anything already past, so old reminders never fire', () => {
    expect(planReminders([
      { kind: 'calendar', id: 'old', title: 'Past', scheduledAt: new Date(2026, 11, 2, 11, 0).toISOString() },
      { kind: 'waiting_for', id: 'today', title: 'Was due this morning', dueDate: '2026-12-02', delegatedTo: null },
    ], now)).toEqual([])
  })

  it('orders by time and caps the count', () => {
    const items = Array.from({ length: 60 }, (_, i) => ({ kind: 'calendar' as const, id: String(i), title: `T${i}`, scheduledAt: new Date(2026, 11, 3, 0, 60 - i).toISOString() }))
    const planned = planReminders(items, now)
    expect(planned).toHaveLength(40)
    expect(planned[0].at.getTime()).toBeLessThan(planned[1].at.getTime())
  })
})
