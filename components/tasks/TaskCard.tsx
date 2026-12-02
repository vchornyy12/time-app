'use client'

import { useState, useTransition } from 'react'
import { Repeat, Tag, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { DoneCheckbox } from './DoneCheckbox'
import { ContextPicker } from '@/components/ui/ContextPicker'
import { DelegatePopover } from '@/components/tasks/DelegatePopover'
import { updateTaskContexts } from '@/lib/actions/tasks'
import { useOverflowing } from '@/lib/hooks/useOverflowing'
import type { Task } from '@/lib/types'
import { LinkifiedText } from '@/components/ui/LinkifiedText'

interface TaskCardProps {
  task: Task
  projectTitle?: string | null
  userContexts?: string[]
  onComplete: () => void
  /** Ticked: shown as done while the undo window is open. */
  isChecked?: boolean
  /** Playing the leave animation. */
  isCompleting?: boolean
  onAnimationEnd?: () => void
  onTitleClick?: () => void
}

export function TaskCard({ task, projectTitle, userContexts = [], onComplete, isChecked = false, isCompleting, onAnimationEnd, onTitleClick }: TaskCardProps) {
  const overdue = isOverdue(task.due_date)
  const [isEditingContexts, setIsEditingContexts] = useState(false)
  const [isDelegating, setIsDelegating] = useState(false)
  const [editContexts, setEditContexts] = useState<string[]>(task.contexts)
  const [, startTransition] = useTransition()
  const { ref: titleRef, isOverflowing } = useOverflowing<HTMLSpanElement>()

  function handleSaveContexts() {
    startTransition(async () => {
      await updateTaskContexts(task.id, editContexts)
      setIsEditingContexts(false)
    })
  }

  function handleCancelContextEdit() {
    setEditContexts([...task.contexts])
    setIsEditingContexts(false)
  }

  return (
    <li
      className={cn(
        'group flex items-start gap-3 px-4 py-4 rounded-xl transition-colors duration-150',
        isChecked && 'pointer-events-none',
        isCompleting && 'animate-task-complete-out'
      )}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--glass-panel-border)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'var(--bg-surface-hover)'
        e.currentTarget.style.borderColor = 'var(--glass-border)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'var(--bg-surface)'
        e.currentTarget.style.borderColor = 'var(--glass-panel-border)'
      }}
      onAnimationEnd={isCompleting ? onAnimationEnd : undefined}
    >
      {/* Complete button */}
      <DoneCheckbox title={task.title} checked={isChecked} onClick={onComplete} className="mt-0.5" />

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Not a <button>: the title can contain links, and links can't sit inside a button */}
        <div
          role="button"
          tabIndex={0}
          onClick={onTitleClick}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTitleClick?.() } }}
          className={cn(
            'text-base leading-snug text-left hover:text-[var(--accent)] transition-colors duration-150 cursor-pointer w-full',
            isChecked && 'line-through'
          )}
          style={{ color: isChecked ? 'var(--text-muted)' : 'var(--text-primary)' }}
          title={isOverflowing ? task.title : undefined}
        >
          <span ref={titleRef} className="block line-clamp-3 break-words"><LinkifiedText text={task.title} /></span>
        </div>

        {/* Metadata chips */}
        {!isEditingContexts && (projectTitle || task.contexts.length > 0 || task.recurrence_rule) && (
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {projectTitle && (
              <span className="inline-flex items-center gap-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <span aria-hidden="true">📁</span>
                {projectTitle}
              </span>
            )}
            {task.recurrence_rule && (
              <span
                className="inline-flex items-center text-sm"
                style={{ color: 'var(--text-secondary)' }}
                aria-label={`Repeats ${task.recurrence_rule}`}
                title={`Repeats ${task.recurrence_rule}`}
              >
                <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
            {task.contexts.map((ctx) => (
              <span
                key={ctx}
                className="text-sm px-2 py-0.5 rounded-full"
                style={{
                  color: 'var(--text-secondary)',
                  background: 'var(--chip-bg)',
                  border: '1px solid var(--chip-border)',
                }}
              >
                {ctx}
              </span>
            ))}
          </div>
        )}

        {/* Inline context editor */}
        {isEditingContexts && (
          <div className="mt-3">
            <ContextPicker value={editContexts} onChange={setEditContexts} userContexts={userContexts} />
            <div className="flex items-center gap-3 mt-3">
              <button
                onClick={handleSaveContexts}
                className="btn-primary py-1.5 text-xs"
              >
                Save
              </button>
              <button
                onClick={handleCancelContextEdit}
                className="text-xs transition-colors"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Due date badge */}
      {task.due_date && !isEditingContexts && (
        <span
          className={cn(
            'flex-shrink-0 text-sm px-2 py-0.5 rounded-full mt-0.5',
            overdue
              ? 'bg-red-500/15 text-red-400 dark:text-red-300 border border-red-500/20'
              : ''
          )}
          style={!overdue ? {
            background: 'var(--chip-bg)',
            color: 'var(--text-secondary)',
          } : undefined}
        >
          {formatDueDate(task.due_date)}
        </span>
      )}

      {/* Hover / focus-within actions */}
      {!isEditingContexts && (
        <div className="relative flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 flex-shrink-0">
          <button
            onClick={() => setIsDelegating(true)}
            className="p-1.5 rounded-lg transition-all duration-150"
            style={{ color: 'var(--text-muted)' }}
            aria-label={`Delegate "${task.title}"`}
            title="Delegate task"
          >
            <UserPlus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              setEditContexts([...task.contexts])
              setIsEditingContexts(true)
            }}
            className="p-1.5 rounded-lg transition-all duration-150"
            style={{ color: 'var(--text-muted)' }}
            aria-label={`Edit contexts for "${task.title}"`}
            title="Edit context tags"
          >
            <Tag className="w-3.5 h-3.5" />
          </button>
          {isDelegating && (
            <DelegatePopover
              taskId={task.id}
              taskTitle={task.title}
              onClose={() => setIsDelegating(false)}
            />
          )}
        </div>
      )}
    </li>
  )
}

// ── helpers ───────────────────────────────────────────────────

function isOverdue(dateStr: string | null): boolean {
  if (!dateStr) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(dateStr + 'T00:00:00') < today
}

function formatDueDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const diffDays = Math.round((date.getTime() - today.getTime()) / 86_400_000)

  if (diffDays < 0)  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays < 7)   return date.toLocaleDateString('en-US', { weekday: 'short' })

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
