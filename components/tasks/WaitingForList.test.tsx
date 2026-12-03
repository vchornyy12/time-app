import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { Task } from '@/lib/types'
import { WaitingForList } from './WaitingForList'
import { markTaskDone } from '@/lib/actions/tasks'

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock('@/lib/actions/tasks', () => ({
  markTaskDone: vi.fn(async () => {}),
  moveToInbox: vi.fn(),
  deleteTask: vi.fn(),
  toggleDelegationCommunicated: vi.fn(),
  updateWaitingForDueDate: vi.fn(),
}))
vi.mock('@/components/ui/DateTimePicker', () => ({ DateTimePicker: () => null }))

const task = {
  id: '11111111-1111-4111-8111-111111111111', title: 'Budget from Anna', contexts: [], delegated_to: 'Anna',
  due_date: null, is_delegation_communicated: true,
} as unknown as Task

describe('WaitingForList mark done', () => {
  afterEach(() => { vi.useRealTimers(); vi.clearAllMocks() })

  it('puts the done checkbox first in the row, like every other list', () => {
    render(<WaitingForList tasks={[task]} />)
    const row = screen.getByRole('listitem')
    const first = row.querySelector('button')
    expect(first).toHaveAccessibleName('Mark "Budget from Anna" as done')
    expect(within(row).getAllByRole('button', { name: /as done/ })).toHaveLength(1)
  })

  it('ticks at once, offers Undo, and saves only after the undo window', () => {
    vi.useFakeTimers()
    render(<WaitingForList tasks={[task]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mark "Budget from Anna" as done' }))
    expect(screen.getByRole('button', { name: 'Mark "Budget from Anna" as done' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/Undo/)).toBeInTheDocument()
    expect(markTaskDone).not.toHaveBeenCalled()
    act(() => { vi.advanceTimersByTime(5000) })
    expect(markTaskDone).toHaveBeenCalledWith(task.id)
  })

  it('Undo keeps the item and saves nothing', () => {
    vi.useFakeTimers()
    render(<WaitingForList tasks={[task]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mark "Budget from Anna" as done' }))
    fireEvent.click(screen.getByText(/Undo/))
    act(() => { vi.advanceTimersByTime(6000) })
    expect(markTaskDone).not.toHaveBeenCalled()
    expect(screen.getByText('Budget from Anna')).toBeInTheDocument()
  })
})
