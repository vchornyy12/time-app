import { cn } from '@/lib/utils/cn'

/**
 * The one "mark done" control. Every task that can be completed shows it in the
 * same place: first in the row, on the left, always visible (not only on hover).
 * Used by Next Actions, Calendar, Waiting For, a project's next step and the
 * Weekly Review. The hit area reaches past the circle so it is easy to tap.
 */
export function DoneCheckbox({
  title,
  checked,
  onClick,
  disabled = false,
  className,
}: {
  title: string
  checked: boolean
  onClick: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'relative flex-shrink-0 w-[18px] h-[18px] rounded-full border-2 transition-all duration-150',
        "flex items-center justify-center group/check before:absolute before:-inset-2.5 before:content-['']",
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        checked
          ? 'border-[#3ECF8E] bg-[#3ECF8E]'
          : 'border-[var(--text-muted)] hover:border-[#3ECF8E] hover:bg-[#3ECF8E]/15',
        className
      )}
      aria-label={`Mark "${title}" as done`}
      aria-pressed={checked}
      title="Mark as done"
    >
      <svg
        className={cn(
          'w-2.5 h-2.5 transition-opacity duration-150',
          checked ? 'text-[#0b1a12] opacity-100' : 'text-[#3ECF8E] opacity-0 group-hover/check:opacity-100'
        )}
        fill="none"
        viewBox="0 0 10 10"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1.5 5l2.5 2.5 4.5-4.5" />
      </svg>
    </button>
  )
}
