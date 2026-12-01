import { cn } from '@/lib/utils/cn'

/** Round "mark done" control shared by Next Actions and Calendar rows. */
export function DoneCheckbox({
  title,
  checked,
  onClick,
  className,
}: {
  title: string
  checked: boolean
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex-shrink-0 w-[18px] h-[18px] rounded-full border-2 transition-all duration-150',
        'flex items-center justify-center group/check',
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
