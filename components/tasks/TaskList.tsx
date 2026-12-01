'use client'

import { useState, useCallback } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import type { Task } from '@/lib/types'
import { markTaskDone } from '@/lib/actions/tasks'
import { TaskCard } from './TaskCard'
import { TaskDetailOverlay } from './TaskDetailOverlay'
import { EmptyState, Toast } from '@/components/ui'
import { useDeferredDone, UNDO_WINDOW_MS } from '@/lib/hooks/useDeferredDone'

export type TaskWithProject = Task & {
  projects: { title: string } | null
}

interface TaskListProps {
  tasks: TaskWithProject[]
  userContexts?: string[]
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: string
}

export function TaskList({
  tasks,
  userContexts = [],
  emptyTitle = "You're all caught up.",
  emptyDescription = 'Enjoy the calm — nothing left to do right now.',
  emptyIcon = '⚡',
}: TaskListProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeContext = searchParams.get('context')

  const setContextFilter = useCallback(
    (ctx: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (ctx) {
        params.set('context', ctx)
      } else {
        params.delete('context')
      }
      const qs = params.toString()
      window.history.pushState(null, '', `${qs ? `${pathname}?${qs}` : pathname}${window.location.hash}`)
    },
    [pathname, searchParams]
  )

  const [saveError, setSaveError] = useState(false)
  // Ticked at once, 5 s to undo, then saved (see useDeferredDone)
  const done = useDeferredDone(
    (id) => markTaskDone(id).then(() => router.refresh()),
    () => setSaveError(true)
  )
  const optimisticTasks = tasks.filter((t) => !done.isHidden(t.id))
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null)

  // Derive unique contexts from the full (non-optimistic) list so chips don't flicker
  const allContexts = [...new Set(tasks.flatMap((t) => t.contexts))].sort()

  // Apply context filter
  const filtered =
    activeContext !== null
      ? optimisticTasks.filter((t) => t.contexts.includes(activeContext))
      : optimisticTasks

  return (
    <div className="flex flex-col gap-4">
      {/* Context filter chips */}
      {allContexts.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Filter by context">
          <ContextChip
            label="All"
            active={activeContext === null}
            onClick={() => setContextFilter(null)}
          />
          {allContexts.map((ctx) => (
            <ContextChip
              key={ctx}
              label={ctx}
              active={activeContext === ctx}
              onClick={() => setContextFilter(activeContext === ctx ? null : ctx)}
            />
          ))}
        </div>
      )}

      {/* Task list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={activeContext ? `All caught up in ${activeContext}!` : emptyTitle}
          description={
            activeContext ? 'Time to change your context or take a break!' : emptyDescription
          }
        />
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Tasks">
          {filtered.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              projectTitle={task.projects?.title ?? null}
              userContexts={userContexts}
              onComplete={() => done.markDone(task)}
              isChecked={done.isChecked(task.id)}
              isCompleting={done.isLeaving(task.id)}
              onAnimationEnd={() => done.hide(task.id)}
              onTitleClick={() => setDetailTaskId(task.id)}
            />
          ))}
        </ul>
      )}

      {done.toast ? (
        <Toast
          key={done.toast.id}
          message={`Done: "${done.toast.title.length > 40 ? done.toast.title.slice(0, 40) + '…' : done.toast.title}"`}
          onUndo={done.undo}
          onDismiss={done.dismissToast}
          duration={UNDO_WINDOW_MS}
        />
      ) : saveError && (
        <Toast message="Could not mark it done. Please retry." onDismiss={() => setSaveError(false)} duration={8000} />
      )}

      {/* Task detail slide-over */}
      <TaskDetailOverlay
        taskId={detailTaskId}
        onClose={() => setDetailTaskId(null)}
      />
    </div>
  )
}

// ── Context chip ──────────────────────────────────────────────

function ContextChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150',
        active
          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
          : ''
      )}
      style={active ? undefined : { background: 'var(--bg-surface)', color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)' }}
    >
      {label}
    </button>
  )
}
