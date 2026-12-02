import { NextRequest } from 'next/server'
import { z } from 'zod'
import { actionContext } from '@/lib/actions/action-context'
import {
  delegateTask,
  deleteTask,
  markTaskDone,
  moveToInbox,
  moveToNextActions,
  toggleDelegationCommunicated,
  updateSomedayReviewDate,
  updateWaitingForDueDate,
} from '@/lib/actions/tasks'
import { decideSuggestion } from '@/lib/actions/assistant'
import {
  cleanupWFReminderIfNeeded,
  moveCalendarTaskToInbox,
  removeCalendarTaskToTrash,
  rescheduleCalendarTask,
  syncPendingCalendarTasks,
} from '@/lib/actions/calendar'
import { addRoughPlanStep, completeProject, promoteRoughPlanItem } from '@/lib/actions/projects'
import { deleteAccount } from '@/lib/actions/account'
import { dateString, datetimeString } from '@/lib/validation/schemas'
import { reply, verifyMobileRequest } from '@/lib/mobile/route-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const taskId = z.string().uuid()
const status = z.enum(['inbox', 'next_actions', 'waiting_for', 'calendar', 'someday_maybe', 'notes', 'trash', 'done'])

const commandSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('complete_waiting_for'), taskId }),
  z.object({ action: z.literal('decide_suggestion'), suggestionId: z.string().uuid(), decision: z.enum(['accept', 'dismiss']) }),
  z.object({ action: z.literal('sync_calendar') }),
  // `from` is the list the phone saw the task in: a task moved elsewhere meanwhile is refused, not moved twice.
  z.object({ action: z.literal('move_task'), taskId, from: status, to: z.enum(['inbox', 'next_actions', 'trash']) }),
  z.object({ action: z.literal('delegate'), taskId, delegatedTo: z.string().trim().min(1).max(200), dueDate: dateString.optional(), isCommunicated: z.boolean() }),
  z.object({ action: z.literal('set_communicated'), taskId, value: z.boolean() }),
  z.object({ action: z.literal('set_due_date'), taskId, from: z.enum(['waiting_for', 'someday_maybe']), dueDate: dateString.nullable() }),
  z.object({ action: z.literal('reschedule'), taskId, scheduledAt: datetimeString }),
  z.object({ action: z.literal('promote_plan_item'), projectId: z.string().uuid(), itemId: z.string().uuid() }),
  // `requestId` makes a retried request reuse the same plan step instead of adding a second one.
  z.object({ action: z.literal('add_next_step'), projectId: z.string().uuid(), requestId: z.string().uuid(), text: z.string().trim().min(1).max(500) }),
  z.object({ action: z.literal('complete_project'), projectId: z.string().uuid() }),
  z.object({ action: z.literal('delete_account'), confirmedEmail: z.string().max(320) }),
])
type Command = z.infer<typeof commandSchema>
type Status = z.infer<typeof status>

/** The list each task action expects the task to be in. */
function requiredStatus(command: Command): Status[] | null {
  switch (command.action) {
    case 'complete_waiting_for': return ['waiting_for']
    case 'move_task': return [command.from]
    case 'delegate': return ['next_actions']
    case 'set_communicated': return ['waiting_for']
    case 'set_due_date': return [command.from]
    case 'reschedule': return ['calendar']
    default: return null
  }
}

/** Which moves are allowed from which list. Mirrors what the web lists offer. */
const MOVES: Record<'inbox' | 'next_actions' | 'trash', Status[]> = {
  inbox: ['next_actions', 'waiting_for', 'calendar', 'someday_maybe', 'notes'],
  next_actions: ['waiting_for', 'someday_maybe', 'notes'],
  trash: ['inbox', 'next_actions', 'waiting_for', 'calendar', 'someday_maybe', 'notes'],
}

async function moveTask(id: string, from: Status, to: 'inbox' | 'next_actions' | 'trash') {
  if (to === 'trash') {
    // Calendar items and Waiting For reminders also live in Google Calendar: remove them there too.
    if (from === 'calendar') return removeCalendarTaskToTrash(id)
    if (from === 'waiting_for') await cleanupWFReminderIfNeeded(id).catch(() => {})
    return deleteTask(id)
  }
  if (to === 'inbox') return from === 'calendar' ? moveCalendarTaskToInbox(id) : moveToInbox(id)
  return moveToNextActions(id)
}

async function run(command: Command) {
  switch (command.action) {
    case 'complete_waiting_for': return markTaskDone(command.taskId)
    case 'decide_suggestion': return decideSuggestion(command.suggestionId, command.decision)
    case 'sync_calendar': return syncPendingCalendarTasks()
    case 'move_task': return moveTask(command.taskId, command.from, command.to)
    case 'delegate': return delegateTask(command.taskId, command.delegatedTo, command.dueDate, command.isCommunicated)
    case 'set_communicated': return toggleDelegationCommunicated(command.taskId, command.value)
    case 'set_due_date':
      return command.from === 'waiting_for'
        ? updateWaitingForDueDate(command.taskId, command.dueDate)
        : updateSomedayReviewDate(command.taskId, command.dueDate)
    case 'reschedule': return rescheduleCalendarTask(command.taskId, command.scheduledAt)
    case 'promote_plan_item': return promoteRoughPlanItem(command.projectId, command.itemId)
    case 'add_next_step': {
      const step = await addRoughPlanStep(command.projectId, command.text, command.requestId)
      return promoteRoughPlanItem(command.projectId, step.id)
    }
    case 'complete_project': return completeProject(command.projectId)
    case 'delete_account': {
      try {
        const result = await deleteAccount(command.confirmedEmail)
        // deleteAccount returns only on failure; success ends in a redirect to /login.
        return { deleted: false, error: result.error }
      } catch (error) {
        if (isRedirect(error)) return { deleted: true }
        throw error
      }
    }
  }
}

/** Next's redirect() throws a marker error; on this API it means the web flow finished. */
function isRedirect(error: unknown) {
  return typeof (error as { digest?: unknown })?.digest === 'string' && (error as { digest: string }).digest.startsWith('NEXT_REDIRECT')
}

/**
 * Mobile actions that run on the server: they reuse the web's actions, which
 * also keep Google Calendar (events, Waiting For reminders) in step.
 */
export async function POST(request: NextRequest) {
  const verified = await verifyMobileRequest(request)
  if (!verified.ok) return verified.response
  const parsed = commandSchema.safeParse(verified.body)
  if (!parsed.success) return reply({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' }, 400)
  const { supabase, user } = verified
  const command = parsed.data
  try {
    const expected = requiredStatus(command)
    if (expected && 'taskId' in command) {
      const { data: task, error } = await supabase.from('tasks').select('status')
        .eq('id', command.taskId).eq('user_id', user.id).single()
      if (error || !task) return reply({ error: 'Task not found.' }, 404)
      if (!expected.includes(task.status)) return reply({ error: 'Task moved to another list. Reload it.' }, 409)
      if (command.action === 'move_task' && !MOVES[command.to].includes(command.from)) {
        return reply({ error: 'This task cannot be moved there.' }, 400)
      }
    }
    const result = await actionContext.run({ supabase, user }, () => run(command))
    return reply({ ok: true, result: result ?? null })
  } catch { return reply({ error: 'Something went wrong. Please retry.' }, 500) }
}
