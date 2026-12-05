'use client'

import { Tray } from '@phosphor-icons/react'
import { useOptimistic, useTransition, useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Task } from '@/lib/types'
import { deleteTask, restoreTask } from '@/lib/actions/tasks'
import { InboxItem } from './InboxItem'
import { ProcessingOverlay } from './ProcessingOverlay'
import { TaskDetailOverlay } from './TaskDetailOverlay'
import { EmptyState, Toast, ConfirmDeleteModal } from '@/components/ui'

interface InboxListProps {
  tasks: Task[]
  userContexts?: string[]
}

export function InboxList({ tasks, userContexts = [] }: InboxListProps) {
  const router = useRouter()
  // Pending while any delete, undo or processing call is still on its way to
  // the server. Next.js sends server actions one at a time, so after a burst
  // of clicks the last ones can wait a while in the queue.
  const [isPending, startTransition] = useTransition()

  // Track which task IDs have already been rendered so we can identify new arrivals.
  // seenIds is only mutated inside the effect (never during render) — concurrent-mode safe.
  const seenIds = useRef(new Set(tasks.map((t) => t.id)))
  const [newIds, setNewIds] = useState(new Set<string>())

  useEffect(() => {
    const discovered = new Set<string>()
    for (const task of tasks) {
      if (!seenIds.current.has(task.id)) {
        discovered.add(task.id)
        seenIds.current.add(task.id)
      }
    }
    if (discovered.size > 0) setNewIds(discovered)
  }, [tasks])

  const [optimisticTasks, applyOptimistic] = useOptimistic(
    tasks,
    (state: Task[], taskId: string) => state.filter((t) => t.id !== taskId)
  )

  // undoTaskId set: "moved to Trash" with Undo. Unset: a failure notice.
  const [toast, setToast] = useState<{ message: string; undoTaskId?: string } | null>(null)
  const [processingTask, setProcessingTask] = useState<Task | null>(null)
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null)

  function handleDelete(task: Task) {
    setPendingDelete(task)
  }

  // Leaving the page drops server actions that have not been sent yet, while
  // the rows are already gone from the screen. Ask before leaving.
  useEffect(() => {
    if (!isPending) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isPending])

  /**
   * Removes the task from the list at once and saves in the background. The
   * action revalidates the page, so its response already carries the fresh
   * list: no router.refresh() round trip. On failure the row comes back.
   */
  function removeAndSave(task: Task, action: () => Promise<unknown>, failure: string) {
    startTransition(async () => {
      applyOptimistic(task.id)
      try {
        await action()
      } catch {
        setToast({ message: failure })
        router.refresh()
      }
    })
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return
    const task = pendingDelete
    setPendingDelete(null)
    setToast({ message: `"${shorten(task.title)}" moved to Trash`, undoTaskId: task.id })
    removeAndSave(task, () => deleteTask(task.id), `Could not move "${shorten(task.title)}" to Trash. Try again.`)
  }

  function handleProcess(action: () => Promise<unknown>) {
    if (!processingTask) return
    const task = processingTask
    setProcessingTask(null)
    removeAndSave(task, action, `Could not process "${shorten(task.title)}". It may have been processed already.`)
  }

  function handleUndo() {
    const taskId = toast?.undoTaskId
    if (!taskId) return
    setToast(null)
    startTransition(async () => {
      try {
        await restoreTask(taskId)
      } catch {
        setToast({ message: 'Could not restore the task. Find it in Trash.' })
      }
    })
  }

  const toastNode = toast && (
    <Toast
      message={toast.message}
      onUndo={toast.undoTaskId ? handleUndo : undefined}
      onDismiss={() => setToast(null)}
    />
  )

  if (optimisticTasks.length === 0 && !processingTask) {
    return (
      <>
        <EmptyState
          icon={<Tray size={48} weight="light" aria-hidden="true" />}
          title="Your mind is clear."
          description="Nothing to process. Capture something new or enjoy the calm."
        />
        {toastNode}
      </>
    )
  }

  return (
    <>
      <ul className="flex flex-col gap-2" aria-label="Inbox tasks" aria-busy={isPending}>
        {optimisticTasks.map((task) => (
          <InboxItem
            key={task.id}
            task={task}
            onDelete={() => handleDelete(task)}
            onProcess={() => setProcessingTask(task)}
            onTitleClick={() => setDetailTaskId(task.id)}
            isNew={newIds.has(task.id)}
          />
        ))}
      </ul>

      {toastNode}

      {processingTask && (
        <ProcessingOverlay
          task={processingTask}
          userContexts={userContexts}
          onClose={() => setProcessingTask(null)}
          onSubmit={handleProcess}
        />
      )}

      <TaskDetailOverlay
        taskId={detailTaskId}
        onClose={() => setDetailTaskId(null)}
      />

      <ConfirmDeleteModal
        open={!!pendingDelete}
        taskTitle={pendingDelete?.title ?? ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}

function shorten(title: string) {
  return title.length > 40 ? title.slice(0, 40) + '…' : title
}
