// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
vi.mock('server-only', () => ({}))
const m = vi.hoisted(() => ({
  user: vi.fn(), single: vi.fn(), from: vi.fn(), createClient: vi.fn(), done: vi.fn(), decide: vi.fn(), sync: vi.fn(),
  trash: vi.fn(), toInbox: vi.fn(), toNext: vi.fn(), delegate: vi.fn(), communicated: vi.fn(), wfDue: vi.fn(), review: vi.fn(),
  calTrash: vi.fn(), calInbox: vi.fn(), reschedule: vi.fn(), cleanup: vi.fn(),
  addStep: vi.fn(), promote: vi.fn(), completeProject: vi.fn(), deleteAccount: vi.fn(),
}))
vi.mock('@supabase/supabase-js', () => ({ createClient: m.createClient }))
vi.mock('@/lib/actions/tasks', () => ({
  markTaskDone: m.done, deleteTask: m.trash, moveToInbox: m.toInbox, moveToNextActions: m.toNext, delegateTask: m.delegate,
  toggleDelegationCommunicated: m.communicated, updateWaitingForDueDate: m.wfDue, updateSomedayReviewDate: m.review,
}))
vi.mock('@/lib/actions/assistant', () => ({ decideSuggestion: m.decide }))
vi.mock('@/lib/actions/calendar', () => ({
  syncPendingCalendarTasks: m.sync, removeCalendarTaskToTrash: m.calTrash, moveCalendarTaskToInbox: m.calInbox,
  rescheduleCalendarTask: m.reschedule, cleanupWFReminderIfNeeded: m.cleanup,
}))
vi.mock('@/lib/actions/projects', () => ({ addRoughPlanStep: m.addStep, promoteRoughPlanItem: m.promote, completeProject: m.completeProject }))
vi.mock('@/lib/actions/account', () => ({ deleteAccount: m.deleteAccount }))
import { POST } from './route'
import { actionContext } from '@/lib/actions/action-context'
const taskId = '00000000-0000-4000-8000-000000000001'
let query: { select: ReturnType<typeof vi.fn>; eq: ReturnType<typeof vi.fn>; single: typeof m.single }
beforeEach(() => {
  vi.clearAllMocks()
  query = { select: vi.fn(), eq: vi.fn(), single: m.single }
  query.select.mockReturnValue(query); query.eq.mockReturnValue(query)
  m.from.mockReturnValue(query)
  m.createClient.mockReturnValue({ auth: { getUser: m.user }, from: m.from })
  m.user.mockResolvedValue({ data: { user: { id: 'verified-owner' } }, error: null })
  m.single.mockResolvedValue({ data: { status: 'waiting_for' }, error: null })
})
function request(body: unknown, token = 'synthetic-token') {
  return new NextRequest('https://app.test/api/mobile/task-action', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) })
}
describe('mobile task actions run web actions under the verified user', () => {
  it('rejects requests without a valid token', async () => {
    expect((await POST(request({ action: 'sync_calendar' }, ''))).status).toBe(401)
    expect(m.sync).not.toHaveBeenCalled()
  })
  it('marks a Waiting For item done as the token owner', async () => {
    m.done.mockImplementationOnce(async () => { expect(actionContext.getStore()?.user.id).toBe('verified-owner') })
    expect((await POST(request({ action: 'complete_waiting_for', taskId }))).status).toBe(200)
    expect(query.eq).toHaveBeenCalledWith('user_id', 'verified-owner')
    expect(m.done).toHaveBeenCalledWith(taskId)
  })
  it('refuses to complete an item that is no longer in Waiting For', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'inbox' }, error: null })
    expect((await POST(request({ action: 'complete_waiting_for', taskId }))).status).toBe(409)
    expect(m.done).not.toHaveBeenCalled()
  })
  it('records a suggestion decision', async () => {
    m.decide.mockResolvedValueOnce({ status: 'dismissed' })
    const response = await POST(request({ action: 'decide_suggestion', suggestionId: taskId, decision: 'dismiss' }))
    expect(await response.json()).toEqual({ ok: true, result: { status: 'dismissed' } })
    expect(m.decide).toHaveBeenCalledWith(taskId, 'dismiss')
  })
  it('returns the calendar sync result', async () => {
    m.sync.mockResolvedValueOnce({ synced: 2, failed: 0, remaining: 0, status: 'synced' })
    const response = await POST(request({ action: 'sync_calendar' }))
    expect((await response.json()).result.synced).toBe(2)
  })
  it('validates input before any action', async () => {
    expect((await POST(request({ action: 'complete_waiting_for', taskId: 'nope' }))).status).toBe(400)
    expect((await POST(request({ action: 'delete_everything' }))).status).toBe(400)
    expect(m.done).not.toHaveBeenCalled()
  })
})

describe('task actions from the mobile task screen', () => {
  const projectId = '00000000-0000-4000-8000-000000000002'
  beforeEach(() => { m.cleanup.mockResolvedValue(undefined) })

  it('trashes a calendar item through the calendar action, so the Google event goes too', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'calendar' }, error: null })
    expect((await POST(request({ action: 'move_task', taskId, from: 'calendar', to: 'trash' }))).status).toBe(200)
    expect(m.calTrash).toHaveBeenCalledWith(taskId)
    expect(m.trash).not.toHaveBeenCalled()
  })

  it('removes the Google reminder before trashing a Waiting For item', async () => {
    expect((await POST(request({ action: 'move_task', taskId, from: 'waiting_for', to: 'trash' }))).status).toBe(200)
    expect(m.cleanup).toHaveBeenCalledWith(taskId)
    expect(m.trash).toHaveBeenCalledWith(taskId)
  })

  it('moves a calendar item back to Inbox through the calendar action', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'calendar' }, error: null })
    expect((await POST(request({ action: 'move_task', taskId, from: 'calendar', to: 'inbox' }))).status).toBe(200)
    expect(m.calInbox).toHaveBeenCalledWith(taskId)
  })

  it('activates a Someday item as a next action', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'someday_maybe' }, error: null })
    expect((await POST(request({ action: 'move_task', taskId, from: 'someday_maybe', to: 'next_actions' }))).status).toBe(200)
    expect(m.toNext).toHaveBeenCalledWith(taskId)
  })

  it('refuses a move the web lists do not offer', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'calendar' }, error: null })
    expect((await POST(request({ action: 'move_task', taskId, from: 'calendar', to: 'next_actions' }))).status).toBe(400)
    expect(m.toNext).not.toHaveBeenCalled()
  })

  it('refuses to move a task that changed lists since the phone loaded it', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'done' }, error: null })
    expect((await POST(request({ action: 'move_task', taskId, from: 'next_actions', to: 'trash' }))).status).toBe(409)
    expect(m.trash).not.toHaveBeenCalled()
  })

  it('delegates only a next action', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'next_actions' }, error: null })
    const body = { action: 'delegate', taskId, delegatedTo: 'Anna', dueDate: '2026-12-18', isCommunicated: true }
    expect((await POST(request(body))).status).toBe(200)
    expect(m.delegate).toHaveBeenCalledWith(taskId, 'Anna', '2026-12-18', true)
    m.single.mockResolvedValueOnce({ data: { status: 'inbox' }, error: null })
    expect((await POST(request(body))).status).toBe(409)
  })

  it('sets the date that matches the list', async () => {
    await POST(request({ action: 'set_due_date', taskId, from: 'waiting_for', dueDate: '2026-12-20' }))
    expect(m.wfDue).toHaveBeenCalledWith(taskId, '2026-12-20')
    m.single.mockResolvedValueOnce({ data: { status: 'someday_maybe' }, error: null })
    await POST(request({ action: 'set_due_date', taskId, from: 'someday_maybe', dueDate: null }))
    expect(m.review).toHaveBeenCalledWith(taskId, null)
  })

  it('reschedules a calendar item', async () => {
    m.single.mockResolvedValueOnce({ data: { status: 'calendar' }, error: null })
    const scheduledAt = '2026-12-17T15:00:00.000Z'
    expect((await POST(request({ action: 'reschedule', taskId, scheduledAt }))).status).toBe(200)
    expect(m.reschedule).toHaveBeenCalledWith(taskId, scheduledAt)
  })

  it('adds a new next step to a project and makes it the next action', async () => {
    m.addStep.mockResolvedValueOnce({ id: taskId, text: 'Call Anna', order: 0 })
    m.promote.mockResolvedValueOnce({ id: taskId })
    expect((await POST(request({ action: 'add_next_step', projectId, requestId: taskId, text: 'Call Anna' }))).status).toBe(200)
    expect(m.addStep).toHaveBeenCalledWith(projectId, 'Call Anna', taskId)
    expect(m.promote).toHaveBeenCalledWith(projectId, taskId)
  })

  it('reports a finished account deletion, which the web action ends with a redirect', async () => {
    m.deleteAccount.mockRejectedValueOnce(Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT;replace;/login;307;' }))
    const response = await POST(request({ action: 'delete_account', confirmedEmail: 'me@example.com' }))
    expect(await response.json()).toEqual({ ok: true, result: { deleted: true } })
  })

  it('passes on why an account could not be deleted', async () => {
    m.deleteAccount.mockResolvedValueOnce({ error: 'For security, sign out and sign in again before deleting your account.' })
    const response = await POST(request({ action: 'delete_account', confirmedEmail: 'me@example.com' }))
    expect((await response.json()).result).toEqual({ deleted: false, error: 'For security, sign out and sign in again before deleting your account.' })
  })
})
