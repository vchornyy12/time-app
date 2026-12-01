'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export const UNDO_WINDOW_MS = 5000
const CHECKED_HOLD_MS = 500
const BEACON_URL = '/api/tasks/complete'

type Item = { id: string; title: string }

/**
 * Marking done with instant feedback and an undo window.
 *
 * The row is ticked at once, leaves after a short hold, and the save runs only
 * when the undo window ends (like "undo send"), so Undo never has to reverse a
 * repeating item's next occurrence. Leaving the page saves at once: in-app
 * navigation through the server action, closing or reloading through a beacon.
 */
export function useDeferredDone(save: (id: string) => Promise<unknown>, onError: () => void) {
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set())
  const [leavingIds, setLeavingIds] = useState<Set<string>>(new Set())
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<Item | null>(null)
  const timers = useRef(new Map<string, { hold: ReturnType<typeof setTimeout>; save: ReturnType<typeof setTimeout> }>())
  const latest = useRef({ save, onError })
  useEffect(() => {
    latest.current = { save, onError }
  })

  const forget = useCallback((id: string) => {
    const drop = (set: Set<string>) => {
      if (!set.has(id)) return set
      const next = new Set(set)
      next.delete(id)
      return next
    }
    setCheckedIds(drop)
    setLeavingIds(drop)
    setHiddenIds(drop)
  }, [])

  const commit = useCallback((id: string) => {
    const t = timers.current.get(id)
    if (!t) return
    clearTimeout(t.hold)
    clearTimeout(t.save)
    timers.current.delete(id)
    latest.current.save(id).catch(() => {
      forget(id)
      latest.current.onError()
    })
  }, [forget])

  useEffect(() => {
    const pending = timers.current
    // Closing or reloading the tab: a server action would be cut off, a beacon is not.
    const beacon = () => {
      const ids = [...pending.keys()]
      if (!ids.length) return
      const sent = navigator.sendBeacon?.(BEACON_URL, JSON.stringify({ ids }))
      if (!sent) return ids.forEach(commit)
      pending.forEach((t) => { clearTimeout(t.hold); clearTimeout(t.save) })
      pending.clear()
    }
    window.addEventListener('pagehide', beacon)
    return () => {
      window.removeEventListener('pagehide', beacon)
      // Moving to another page in the app: save now.
      ;[...pending.keys()].forEach(commit)
    }
  }, [commit])

  function markDone(item: Item) {
    if (timers.current.has(item.id)) return
    setCheckedIds((ids) => new Set(ids).add(item.id))
    setToast(item)
    timers.current.set(item.id, {
      hold: setTimeout(() => setLeavingIds((ids) => new Set(ids).add(item.id)), CHECKED_HOLD_MS),
      save: setTimeout(() => commit(item.id), UNDO_WINDOW_MS),
    })
  }

  function undo() {
    if (!toast) return
    const t = timers.current.get(toast.id)
    if (t) {
      clearTimeout(t.hold)
      clearTimeout(t.save)
      timers.current.delete(toast.id)
    }
    forget(toast.id)
    setToast(null)
  }

  return {
    isChecked: (id: string) => checkedIds.has(id),
    isLeaving: (id: string) => leavingIds.has(id),
    isHidden: (id: string) => hiddenIds.has(id),
    /** Call when the row's leave animation ends. */
    hide: (id: string) => setHiddenIds((ids) => new Set(ids).add(id)),
    markDone,
    undo,
    toast,
    dismissToast: () => setToast(null),
  }
}
