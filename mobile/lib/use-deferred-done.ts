import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'

export const UNDO_WINDOW_MS = 5000
const CHECKED_HOLD_MS = 350

type Item = { id: string; title: string }

/**
 * Mark done the same way on every list, as on the web: the circle fills at once,
 * the row leaves a moment later, and the save runs only when the 5-second undo
 * window ends, so Undo never has to reverse anything on the server.
 * Leaving the screen or sending the app to the background saves at once.
 */
export function useDeferredDone(save: (id: string) => Promise<void>, onError: (message: string) => void) {
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set())
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [toast, setToast] = useState<Item | null>(null)
  const timers = useRef(new Map<string, { hold: ReturnType<typeof setTimeout>; save: ReturnType<typeof setTimeout> }>())
  const latest = useRef({ save, onError })
  useEffect(() => { latest.current = { save, onError } })

  const forget = useCallback((id: string) => {
    const drop = (set: ReadonlySet<string>) => {
      if (!set.has(id)) return set
      const next = new Set(set); next.delete(id); return next
    }
    setChecked(drop); setHidden(drop)
  }, [])

  const commit = useCallback((id: string) => {
    const pending = timers.current.get(id)
    if (!pending) return
    clearTimeout(pending.hold); clearTimeout(pending.save)
    timers.current.delete(id)
    setToast(current => current?.id === id ? null : current)
    latest.current.save(id).then(() => forget(id), failure => {
      forget(id)
      latest.current.onError(failure instanceof Error ? failure.message : 'Unable to mark it done. Please try again.')
    })
  }, [forget])

  useEffect(() => {
    const pending = timers.current
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') [...pending.keys()].forEach(commit) })
    return () => { sub.remove(); [...pending.keys()].forEach(commit) }
  }, [commit])

  function markDone(item: Item) {
    if (timers.current.has(item.id)) return
    setChecked(ids => new Set(ids).add(item.id))
    setToast(item)
    timers.current.set(item.id, {
      hold: setTimeout(() => setHidden(ids => new Set(ids).add(item.id)), CHECKED_HOLD_MS),
      save: setTimeout(() => commit(item.id), UNDO_WINDOW_MS),
    })
  }

  function undo() {
    if (!toast) return
    const pending = timers.current.get(toast.id)
    if (pending) { clearTimeout(pending.hold); clearTimeout(pending.save); timers.current.delete(toast.id) }
    forget(toast.id)
    setToast(null)
  }

  return {
    isChecked: (id: string) => checked.has(id),
    isHidden: (id: string) => hidden.has(id),
    markDone,
    undo,
    toast,
  }
}
