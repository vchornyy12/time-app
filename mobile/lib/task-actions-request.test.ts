import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const m = vi.hoisted(() => ({ session: vi.fn(), fetch: vi.fn() }))
vi.mock('./supabase', () => ({ supabase: { auth: { getSession: m.session } } }))
import { addNextStep, deleteAccount, delegateTask, moveTask, rescheduleTask, setDueDate } from './tasks'

const taskId = '00000000-0000-4000-8000-000000000001'
const projectId = '00000000-0000-4000-8000-000000000002'
const sent = () => JSON.parse(m.fetch.mock.calls[0][1].body as string)

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('fetch', m.fetch)
  m.session.mockResolvedValue({ data: { session: { access_token: 'synthetic-token' } }, error: null })
  m.fetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true, result: null }) })
})
afterEach(() => vi.unstubAllGlobals())

describe('task screen actions call the server as the signed-in user', () => {
  it('sends a move with the list the task was opened in', async () => {
    await moveTask(taskId, 'waiting_for', 'trash')
    expect(m.fetch).toHaveBeenCalledWith('https://time24.pro/api/mobile/task-action', expect.objectContaining({
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer synthetic-token' },
    }))
    expect(sent()).toEqual({ action: 'move_task', taskId, from: 'waiting_for', to: 'trash' })
  })

  it('sends a delegation', async () => {
    await delegateTask(taskId, { delegatedTo: 'Anna', dueDate: '2026-12-18', isCommunicated: false })
    expect(sent()).toEqual({ action: 'delegate', taskId, delegatedTo: 'Anna', dueDate: '2026-12-18', isCommunicated: false })
  })

  it('clears a date with null', async () => {
    await setDueDate(taskId, 'someday_maybe', null)
    expect(sent()).toEqual({ action: 'set_due_date', taskId, from: 'someday_maybe', dueDate: null })
  })

  it('reschedules to an exact instant', async () => {
    await rescheduleTask(taskId, '2026-12-17T13:00:00.000Z')
    expect(sent()).toEqual({ action: 'reschedule', taskId, scheduledAt: '2026-12-17T13:00:00.000Z' })
  })

  it('sends the same request id on retry, so a step is not added twice', async () => {
    await addNextStep(projectId, 'Call Anna', taskId)
    await addNextStep(projectId, 'Call Anna', taskId)
    expect(JSON.parse(m.fetch.mock.calls[1][1].body).requestId).toBe(taskId)
  })

  it('returns why an account could not be deleted', async () => {
    m.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, result: { deleted: false, error: 'Sign in again first.' } }) })
    await expect(deleteAccount('me@example.com')).resolves.toEqual({ deleted: false, error: 'Sign in again first.' })
  })

  it('shows the server error when a task moved meanwhile', async () => {
    m.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Task moved to another list. Reload it.' }) })
    await expect(moveTask(taskId, 'next_actions', 'inbox')).rejects.toThrow('Task moved to another list')
  })

  it('rejects a malformed task id before calling the server', async () => {
    await expect(moveTask('nope', 'inbox', 'trash')).rejects.toThrow()
    expect(m.fetch).not.toHaveBeenCalled()
  })
})
