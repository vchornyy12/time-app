import React from 'react'
import { act, create } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const appState = vi.hoisted(() => ({ listener: null as null | ((state: string) => void) }))
vi.mock('react-native', () => ({ AppState: { addEventListener: (_: string, fn: (state: string) => void) => { appState.listener = fn; return { remove: () => { appState.listener = null } } } } }))
import { UNDO_WINDOW_MS, useDeferredDone } from './use-deferred-done'
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

const item = { id: 't1', title: 'Call Anna' }
let hook: ReturnType<typeof useDeferredDone>
const save = vi.fn(async () => {})
const onError = vi.fn()
function Probe() { hook = useDeferredDone(save, onError); return null }
let root: ReturnType<typeof create>

describe('useDeferredDone (mobile)', () => {
  beforeEach(() => { vi.useFakeTimers(); act(() => { root = create(React.createElement(Probe)) }) })
  afterEach(() => { act(() => root.unmount()); vi.useRealTimers() })

  it('ticks at once, hides the row, offers Undo, and saves after the undo window', async () => {
    act(() => hook.markDone(item))
    expect(hook.isChecked('t1')).toBe(true)
    expect(hook.toast).toEqual(item)
    act(() => { vi.advanceTimersByTime(400) })
    expect(hook.isHidden('t1')).toBe(true)
    expect(save).not.toHaveBeenCalled()
    await act(async () => { vi.advanceTimersByTime(UNDO_WINDOW_MS) })
    expect(save).toHaveBeenCalledWith('t1')
    expect(hook.toast).toBeNull()
  })

  it('Undo brings the row back and saves nothing', () => {
    act(() => hook.markDone(item))
    act(() => { vi.advanceTimersByTime(400) })
    act(() => hook.undo())
    act(() => { vi.advanceTimersByTime(UNDO_WINDOW_MS * 2) })
    expect(save).not.toHaveBeenCalled()
    expect(hook.isHidden('t1')).toBe(false)
    expect(hook.isChecked('t1')).toBe(false)
  })

  it('saves at once when the app goes to the background', async () => {
    act(() => hook.markDone(item))
    await act(async () => { appState.listener?.('background') })
    expect(save).toHaveBeenCalledTimes(1)
    await act(async () => { vi.advanceTimersByTime(UNDO_WINDOW_MS) })
    expect(save).toHaveBeenCalledTimes(1)
  })

  it('brings the row back and reports when saving fails', async () => {
    save.mockRejectedValueOnce(new Error('offline'))
    act(() => hook.markDone(item))
    await act(async () => { vi.advanceTimersByTime(UNDO_WINDOW_MS) })
    expect(onError).toHaveBeenCalledWith('offline')
    expect(hook.isHidden('t1')).toBe(false)
  })

  it('ignores a second tap on the same task', () => {
    act(() => { hook.markDone(item); hook.markDone(item) })
    act(() => { vi.advanceTimersByTime(UNDO_WINDOW_MS) })
    expect(save).toHaveBeenCalledTimes(1)
  })
})
