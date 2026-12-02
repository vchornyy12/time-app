'use client'

import { useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  nextMonday,
  parse,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { cn } from '@/lib/utils/cn'

const DATE_FMT = 'yyyy-MM-dd'
const DEFAULT_TIME = '09:00'
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const TIME_PRESETS = ['09:00', '12:00', '15:00', '18:00']

interface DateTimePickerProps {
  /**
   * Local datetime in `yyyy-MM-ddTHH:mm` format (same as a datetime-local input), or ''.
   * In `date` mode: a `yyyy-MM-dd` date, or ''.
   */
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  /** `date` hides the time row and emits a plain `yyyy-MM-dd` date */
  mode?: 'datetime' | 'date'
  /** Adds a "No date" chip that clears the value, for optional dates */
  clearable?: boolean
}

/**
 * Inline date + time picker. Renders inside its container (no popup), so it can
 * never cover the buttons below it the way the native datetime-local picker does.
 */
export function DateTimePicker({ value, onChange, disabled, mode = 'datetime', clearable = false }: DateTimePickerProps) {
  const dateOnly = mode === 'date'
  const timeId = useId()
  const [datePart, timePartFromValue] = value ? value.split('T') : ['', '']
  const selected = datePart ? parse(datePart, DATE_FMT, new Date()) : null
  const [time, setTime] = useState(timePartFromValue || DEFAULT_TIME)
  const [month, setMonth] = useState(() => startOfMonth(selected ?? new Date()))
  const [focusDay, setFocusDay] = useState<Date>(() => selected ?? startOfDay(new Date()))
  const gridRef = useRef<HTMLDivElement>(null)

  const today = startOfDay(new Date())
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  })

  function emit(date: Date | null, t: string) {
    if (date) onChange(dateOnly ? format(date, DATE_FMT) : `${format(date, DATE_FMT)}T${t}`)
  }

  function selectDate(date: Date) {
    setMonth(startOfMonth(date))
    setFocusDay(date)
    // Picking today with a time that has already passed: move to the next full hour
    let t = time
    const now = new Date()
    if (!dateOnly && isSameDay(date, now) && t <= format(now, 'HH:mm') && now.getHours() < 23) {
      t = `${String(now.getHours() + 1).padStart(2, '0')}:00`
      setTime(t)
    }
    emit(date, t)
  }

  function changeTime(t: string) {
    if (!t) return
    setTime(t)
    emit(selected, t)
  }

  function onGridKeyDown(e: React.KeyboardEvent) {
    const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (!(e.key in delta)) return
    e.preventDefault()
    const next = addDays(focusDay, delta[e.key])
    if (isBefore(next, today)) return
    setFocusDay(next)
    setMonth(startOfMonth(next))
    // Focus after render
    requestAnimationFrame(() => {
      gridRef.current
        ?.querySelector<HTMLButtonElement>(`[data-date="${format(next, DATE_FMT)}"]`)
        ?.focus()
    })
  }

  const quickDates = [
    { label: 'Today', date: today },
    { label: 'Tomorrow', date: addDays(today, 1) },
    { label: 'Next Monday', date: nextMonday(today) },
  ]

  const canGoBack = isBefore(startOfMonth(today), month)
  // Roving tabindex: one day in the grid is tabbable, arrows move between days
  const tabTarget = isSameMonth(focusDay, month)
    ? focusDay
    : isSameMonth(today, month) ? today : startOfMonth(month)

  return (
    <div className="flex flex-col gap-3">
      {/* Quick picks */}
      <div className="flex flex-wrap gap-2">
        {quickDates.map(({ label, date }) => (
          <Chip
            key={label}
            active={!!selected && isSameDay(selected, date)}
            onClick={() => selectDate(date)}
            disabled={disabled}
          >
            {label}
          </Chip>
        ))}
        {clearable && (
          <Chip active={!selected} onClick={() => onChange('')} disabled={disabled}>
            No date
          </Chip>
        )}
      </div>

      {/* Month calendar */}
      <div
        className="rounded-xl border p-3"
        style={{ borderColor: 'var(--input-border)', background: 'var(--input-bg)' }}
      >
        <div className="flex items-center justify-between mb-2">
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, -1))}
            disabled={disabled || !canGoBack}
            className="p-1 rounded-md disabled:opacity-30"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }} aria-live="polite">
            {format(month, 'LLLL yyyy')}
          </span>
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, 1))}
            disabled={disabled}
            className="p-1 rounded-md disabled:opacity-30"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center" role="grid" ref={gridRef} onKeyDown={onGridKeyDown}>
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-[11px] py-1" style={{ color: 'var(--text-muted)' }} role="columnheader">
              {d}
            </div>
          ))}
          {days.map((day) => {
            const isSelected = !!selected && isSameDay(day, selected)
            const isPast = isBefore(day, today)
            const outside = !isSameMonth(day, month)
            const isToday = isSameDay(day, today)
            return (
              <button
                key={day.toISOString()}
                type="button"
                data-date={format(day, DATE_FMT)}
                onClick={() => selectDate(day)}
                disabled={disabled || isPast}
                tabIndex={isSameDay(day, tabTarget) ? 0 : -1}
                aria-label={format(day, 'EEEE, d MMMM yyyy')}
                aria-pressed={isSelected}
                className={cn(
                  'h-8 rounded-lg text-sm transition-colors duration-100 disabled:cursor-not-allowed',
                  isSelected ? 'font-semibold' : 'hover:bg-[var(--nav-hover-bg)]',
                  isPast && 'opacity-30',
                )}
                style={{
                  background: isSelected ? 'var(--accent)' : undefined,
                  // Days of the next month stay pickable, so only dim their colour, not the control
                  color: isSelected ? '#000' : outside && !isPast ? 'var(--text-muted)' : 'var(--text-primary)',
                  boxShadow: isToday && !isSelected ? 'inset 0 0 0 1px var(--accent-border)' : undefined,
                }}
              >
                {format(day, 'd')}
              </button>
            )
          })}
        </div>
      </div>

      {/* Time */}
      {!dateOnly && (
        <div className="flex flex-col gap-1">
          <label htmlFor={timeId} className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Time
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              id={timeId}
              type="time"
              value={time}
              onChange={(e) => changeTime(e.target.value)}
              className="glass-input text-sm no-picker-indicator w-28"
              disabled={disabled}
            />
            {TIME_PRESETS.map((t) => (
              <Chip key={t} active={time === t} onClick={() => changeTime(t)} disabled={disabled}>
                {t}
              </Chip>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Chip({
  active,
  onClick,
  disabled,
  children,
}: {
  active: boolean
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors duration-100"
      style={{
        background: active ? 'var(--accent-muted)' : 'var(--btn-glass-bg)',
        borderColor: active ? 'var(--accent-border)' : 'var(--btn-glass-border)',
        color: active ? 'var(--accent-text)' : 'var(--btn-glass-text)',
      }}
    >
      {children}
    </button>
  )
}
