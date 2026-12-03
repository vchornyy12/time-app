// A tiny signal that task data changed on the server, so things like local reminders can catch up
// without every screen knowing about them.
const listeners = new Set<() => void>()

export function onTasksChanged(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function notifyTasksChanged() {
  for (const listener of listeners) {
    try { listener() } catch { /* a listener must never break the action that changed the task */ }
  }
}
