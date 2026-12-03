'use client'

import { useState, useOptimistic, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Inbox, Trash2, Check, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { Task } from '@/lib/types'
import {
  moveToInbox,
  deleteTask,
  markTaskDone,
  toggleDelegationCommunicated,
  updateWaitingForDueDate,
} from '@/lib/actions/tasks'
import { EmptyState, ConfirmDeleteModal, Toast } from '@/components/ui'
import { DoneCheckbox } from './DoneCheckbox'
import { useDeferredDone, UNDO_WINDOW_MS } from '@/lib/hooks/useDeferredDone'
import { LinkifiedText } from '@/components/ui/LinkifiedText'
import { DateTimePicker } from '@/components/ui/DateTimePicker'

// ── List ──────────────────────────────────────────────────────

interface WaitingForListProps {
  tasks: Task[]
}

export function WaitingForList({ tasks }: WaitingForListProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null)

  const [optimisticTasks, applyOptimistic] = useOptimistic(
    tasks,
    (state: Task[], taskId: string) => state.filter((t) => t.id !== taskId)
  )

  function handleMoveToInbox(taskId: string) {
    startTransition(async () => {
      applyOptimistic(taskId)
      await moveToInbox(taskId)
      router.refresh()
    })
  }

  // GTD: when the other person delivers, the Waiting For item is complete.
  // Same as Next Actions and Calendar: ticked at once, 5 s to undo, then saved.
  const [saveError, setSaveError] = useState(false)
  const done = useDeferredDone(
    (id) => markTaskDone(id).then(() => router.refresh()),
    () => setSaveError(true)
  )
  const visibleTasks = optimisticTasks.filter((t) => !done.isHidden(t.id))

  function handleConfirmDelete() {
    if (!pendingDelete) return
    const { id } = pendingDelete
    setPendingDelete(null)
    startTransition(async () => {
      applyOptimistic(id)
      await deleteTask(id)
      router.refresh()
    })
  }

  const toast = done.toast ? (
    <Toast
      key={done.toast.id}
      message={`Done: "${done.toast.title.length > 40 ? done.toast.title.slice(0, 40) + '…' : done.toast.title}"`}
      onUndo={done.undo}
      onDismiss={done.dismissToast}
      duration={UNDO_WINDOW_MS}
    />
  ) : saveError ? (
    <Toast message="Could not mark it done. Please retry." onDismiss={() => setSaveError(false)} duration={8000} />
  ) : null

  if (visibleTasks.length === 0) {
    return (
      <>
        <EmptyState
          icon="⏳"
          title="Nothing delegated right now."
          description="Items waiting on others will appear here after you process them."
        />
        {toast}
      </>
    )
  }
  return (
    <>
      <ul className="flex flex-col gap-2" aria-label="Waiting for tasks">
        {visibleTasks.map((task) => (
          <WaitingForCard
            key={task.id}
            task={task}
            isChecked={done.isChecked(task.id)}
            isCompleting={done.isLeaving(task.id)}
            onAnimationEnd={() => done.hide(task.id)}
            onDone={() => done.markDone(task)}
            onMoveToInbox={() => handleMoveToInbox(task.id)}
            onDelete={() => setPendingDelete({ id: task.id, title: task.title })}
          />
        ))}
      </ul>

      {toast}

      <ConfirmDeleteModal
        open={!!pendingDelete}
        taskTitle={pendingDelete?.title ?? ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}

// ── Card ──────────────────────────────────────────────────────

function WaitingForCard({
  task,
  isChecked,
  isCompleting,
  onAnimationEnd,
  onDone,
  onMoveToInbox,
  onDelete,
}: {
  task: Task
  isChecked: boolean
  isCompleting: boolean
  onAnimationEnd: () => void
  onDone: () => void
  onMoveToInbox: () => void
  onDelete: () => void
}) {
  const router = useRouter()
  const [communicated, setCommunicated] = useState(task.is_delegation_communicated)
  const [isEditingDate, setIsEditingDate] = useState(false)
  const [editDate, setEditDate] = useState(task.due_date ?? '')
  const [, startToggle] = useTransition()
  const [, startDateSave] = useTransition()

  const overdue =
    task.due_date && new Date(task.due_date + 'T00:00:00') < startOfToday()

  function handleToggle() {
    const next = !communicated
    setCommunicated(next)
    startToggle(async () => {
      await toggleDelegationCommunicated(task.id, next)
    })
  }

  function handleSaveDueDate(dateValue: string | null) {
    setIsEditingDate(false)
    startDateSave(async () => {
      await updateWaitingForDueDate(task.id, dateValue)
      router.refresh()
    })
  }

  return (
    <li
      className={cn(
        'group flex items-start gap-3 px-4 py-4 rounded-xl border transition-all duration-150',
        isChecked && 'pointer-events-none',
        isCompleting && 'animate-task-complete-out'
      )}
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      onAnimationEnd={isCompleting ? onAnimationEnd : undefined}
    >
      {/* Done: they delivered. Same place as on every other list. */}
      <DoneCheckbox title={task.title} checked={isChecked} onClick={onDone} className="mt-0.5" />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p className="text-base leading-snug" style={{ color: 'var(--text-primary)' }}><LinkifiedText text={task.title} /></p>
          {task.due_date && !isEditingDate && (
            <span
              className={cn(
                'flex-shrink-0 text-sm px-2 py-0.5 rounded-full mt-0.5',
                overdue
                  ? 'bg-red-500/15 text-red-300 border border-red-500/20'
                  : ''
              )}
              style={overdue ? undefined : { background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}
            >
              {formatDueDate(task.due_date)}
            </span>
          )}
        </div>

        {/* Delegated to + toggle */}
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          <span className="text-sm flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <span aria-hidden="true">👤</span>
            {task.delegated_to ?? '—'}
          </span>

          <button
            onClick={handleToggle}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all duration-200',
              communicated
                ? 'bg-green-500/15 border-green-500/25 text-green-300 hover:bg-green-500/20'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-300 hover:bg-amber-500/15'
            )}
            aria-pressed={communicated}
            aria-label={
              communicated ? 'Mark as not yet communicated' : 'Mark as communicated'
            }
          >
            {communicated ? (
              <>
                <Check className="w-3 h-3" />
                Communicated
              </>
            ) : (
              'Not communicated'
            )}
          </button>

          {/* Context badges */}
          {task.contexts.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {task.contexts.map((ctx) => (
                <span
                  key={ctx}
                  className="text-sm px-2 py-0.5 rounded-full"
                  style={{ color: 'var(--text-secondary)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
                >
                  {ctx}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Inline due date editor */}
        {isEditingDate && (
          <div className="mt-3 flex flex-col gap-2">
            <DateTimePicker mode="date" value={editDate} onChange={setEditDate} />
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleSaveDueDate(editDate || null)}
                className="text-xs text-indigo-300 hover:text-indigo-200 transition-colors"
              >
                Save
              </button>
              {task.due_date && (
                <button
                  onClick={() => handleSaveDueDate(null)}
                  className="text-xs transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Clear date
                </button>
              )}
              <button
                onClick={() => { setEditDate(task.due_date ?? ''); setIsEditingDate(false) }}
                className="text-xs transition-colors"
                style={{ color: 'var(--text-muted)' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hover / focus-within actions */}
      {!isEditingDate && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 flex-shrink-0 mt-0.5">
          <button
            onClick={() => { setEditDate(task.due_date ?? ''); setIsEditingDate(true) }}
            className="p-1.5 rounded-lg transition-all duration-150"
            style={{ color: 'var(--text-muted)' }}
            aria-label={`Set due date for "${task.title}"`}
            title="Set due date"
          >
            <Calendar className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onMoveToInbox}
            className="p-1.5 rounded-lg transition-all duration-150"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Move back to Inbox"
            title="Back to Inbox"
          >
            <Inbox className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:text-red-300 hover:bg-red-500/10 transition-all duration-150"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </li>
  )
}

// ── helpers ───────────────────────────────────────────────────

function startOfToday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

function formatDueDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  const today = startOfToday()
  const diffDays = Math.round((date.getTime() - today.getTime()) / 86_400_000)
  if (diffDays < 0) return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · Overdue`
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return 'Due tomorrow'
  return `Due ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
}
