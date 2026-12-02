'use client'

import { useState, useTransition, useRef } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Trash2, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { updateTaskTitle } from '@/lib/actions/tasks'
import { useOverflowing } from '@/lib/hooks/useOverflowing'
import type { Task } from '@/lib/types'
import { SourceBadge } from '@/components/tasks/TaskSource'
import { LinkifiedText } from '@/components/ui/LinkifiedText'

const DBLCLICK_DELAY = 220 // ms

interface InboxItemProps {
  task: Task
  onDelete: () => void
  onProcess?: () => void
  onTitleClick?: () => void
  isNew?: boolean
}

export function InboxItem({ task, onDelete, onProcess, onTitleClick, isNew }: InboxItemProps) {
  const timeAgo = formatDistanceToNow(new Date(task.created_at), { addSuffix: true })
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [isPending, startTransition] = useTransition()
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { ref: titleRef, isOverflowing } = useOverflowing<HTMLSpanElement>()

  function startEdit() {
    setEditTitle(task.title)
    setIsEditing(true)
  }

  // Delay single-click so a double-click can cancel it and start editing instead
  function handleTitleClick() {
    if (clickTimer.current) {
      clearTimeout(clickTimer.current)
      clickTimer.current = null
      startEdit()
    } else {
      clickTimer.current = setTimeout(() => {
        clickTimer.current = null
        onTitleClick?.()
      }, DBLCLICK_DELAY)
    }
  }

  function cancelEdit() {
    setEditTitle(task.title)
    setIsEditing(false)
  }

  function commitEdit() {
    const trimmed = editTitle.trim()
    if (!trimmed || trimmed === task.title) {
      cancelEdit()
      return
    }
    setIsEditing(false)
    startTransition(() => updateTaskTitle(task.id, trimmed))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      commitEdit()
    } else if (e.key === 'Escape') {
      cancelEdit()
    }
  }

  return (
    <li className={cn(
      'group flex items-center gap-3 px-4 py-4 rounded-xl border transition-colors duration-150',
      isNew && 'animate-slide-down-in'
    )} style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
      {/* Content */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            autoFocus
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={commitEdit}
            aria-label="Edit task title"
            className={cn(
              'bg-transparent border-b border-zinc-500 focus:border-[#3ECF8E] outline-none w-full',
              'text-base leading-snug transition-colors duration-150',
              isPending && 'opacity-50'
            )}
            style={{ color: 'var(--text-primary)' }}
          />
        ) : (
          // Not a <button>: the title can contain links, and links can't sit inside a button
          <div
            role="button"
            tabIndex={0}
            onClick={handleTitleClick}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTitleClick?.() } }}
            className="text-base leading-snug text-left hover:text-indigo-300 transition-colors duration-150 cursor-pointer w-full"
            style={{ color: 'var(--text-primary)' }}
            title={isOverflowing ? task.title : undefined}
          >
            <span ref={titleRef} className="block line-clamp-3 break-words"><LinkifiedText text={task.title} /></span>
          </div>
        )}
        <p className="text-sm mt-0.5 flex items-center gap-2 flex-wrap" style={{ color: 'var(--text-secondary)' }}>
          <span>{timeAgo}</span>
          <SourceBadge task={task} />
        </p>
      </div>

      {/* Actions — always visible on touch; on hover/focus where a pointer can hover */}
      {!isEditing && (
        <div className="reveal-on-hover flex items-center gap-1 transition-opacity duration-150 flex-shrink-0">
          <button
            onClick={onDelete}
            className="p-2 rounded-lg hover:text-[var(--danger-text)] hover:bg-red-500/10 transition-colors duration-150"
            style={{ color: 'var(--text-muted)' }}
            aria-label={`Delete "${task.title}"`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onProcess}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-300 hover:text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors duration-150"
            aria-label={`Process "${task.title}"`}
          >
            Process
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </li>
  )
}
