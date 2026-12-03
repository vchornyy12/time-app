import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Notifications from 'expo-notifications'
import { supabase } from './supabase'

// Local reminders, scheduled on the phone (no push server). Off until the user turns them on in Settings.
const ENABLED_KEY = 'time24.reminders.enabled'
const CHANNEL = 'reminders'
const DAYS_AHEAD = 14
const MAX_SCHEDULED = 40
const CALENDAR_LEAD_MS = 10 * 60 * 1000
const WAITING_FOR_HOUR = 9

export type ReminderSource =
  | { kind: 'calendar'; id: string; title: string; scheduledAt: string }
  | { kind: 'waiting_for'; id: string; title: string; dueDate: string; delegatedTo: string | null }

export type PlannedReminder = { id: string; at: Date; title: string; body: string }

/**
 * Which reminders to schedule. Pure, so it can be tested.
 * Calendar: 10 minutes before (or at the start if that is sooner). Waiting For: 09:00 on the expected day.
 * Anything already past is skipped, so reopening the app never fires old reminders.
 */
export function planReminders(items: ReminderSource[], now: Date): PlannedReminder[] {
  const soon = now.getTime() + 30 * 1000
  const planned: PlannedReminder[] = []
  for (const item of items) {
    if (item.kind === 'calendar') {
      const start = new Date(item.scheduledAt).getTime()
      if (Number.isNaN(start) || start <= soon) continue
      const early = start - CALENDAR_LEAD_MS
      const at = new Date(early > soon ? early : start)
      const time = new Date(start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      planned.push({ id: `calendar:${item.id}`, at, title: item.title, body: early > soon ? `At ${time}, in 10 minutes` : `Now, at ${time}` })
    } else {
      const [y, m, d] = item.dueDate.split('-').map(Number)
      const at = new Date(y, m - 1, d, WAITING_FOR_HOUR, 0, 0)
      if (Number.isNaN(at.getTime()) || at.getTime() <= soon) continue
      planned.push({ id: `waiting:${item.id}`, at, title: `Follow up: ${item.title}`, body: item.delegatedTo ? `Expected today from ${item.delegatedTo}` : 'Expected today' })
    }
  }
  return planned.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_SCHEDULED)
}

export async function remindersEnabled(): Promise<boolean> {
  try { return (await AsyncStorage.getItem(ENABLED_KEY)) === '1' } catch { return false }
}

/** Asks Android for permission to notify, then schedules. Returns false if the user declined. */
export async function enableReminders(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Reminders', importance: Notifications.AndroidImportance.HIGH })
  const current = await Notifications.getPermissionsAsync()
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted
  if (!granted) return false
  await AsyncStorage.setItem(ENABLED_KEY, '1')
  await refreshReminders()
  return true
}

export async function disableReminders() {
  await AsyncStorage.setItem(ENABLED_KEY, '0').catch(() => {})
  await Notifications.cancelAllScheduledNotificationsAsync()
}

let running: Promise<void> | null = null
/**
 * Rebuilds the schedule from the current Calendar and Waiting For lists.
 * Safe to call often: it is a no-op when reminders are off, and calls never overlap.
 */
export function refreshReminders(): Promise<void> {
  if (!running) running = rebuild().catch(() => {}).finally(() => { running = null })
  return running
}

async function rebuild() {
  if (!(await remindersEnabled())) return
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  // Signed out: turn reminders off, so the next person to sign in on this phone is asked again.
  if (!userId) { await disableReminders(); return }
  const now = new Date()
  const until = new Date(now.getTime() + DAYS_AHEAD * 86400000)
  const today = localDate(now)
  const [calendar, waiting] = await Promise.all([
    supabase.from('tasks').select('id, title, scheduled_at').eq('user_id', userId).eq('status', 'calendar')
      .gte('scheduled_at', now.toISOString()).lt('scheduled_at', until.toISOString()).order('scheduled_at').limit(MAX_SCHEDULED),
    supabase.from('tasks').select('id, title, due_date, delegated_to').eq('user_id', userId).eq('status', 'waiting_for')
      .gte('due_date', today).lte('due_date', localDate(until)).order('due_date').limit(MAX_SCHEDULED),
  ])
  if (calendar.error || waiting.error) return // Keep the current schedule rather than wiping it on a network error.
  const items: ReminderSource[] = [
    ...(calendar.data ?? []).map(t => ({ kind: 'calendar' as const, id: t.id, title: t.title, scheduledAt: t.scheduled_at })),
    ...(waiting.data ?? []).map(t => ({ kind: 'waiting_for' as const, id: t.id, title: t.title, dueDate: t.due_date, delegatedTo: t.delegated_to })),
  ]
  await Notifications.cancelAllScheduledNotificationsAsync()
  for (const reminder of planReminders(items, now)) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminder.id,
      content: { title: reminder.title, body: reminder.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.at, channelId: CHANNEL },
    })
  }
}

function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
