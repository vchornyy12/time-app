import { supabase } from './supabase'
import { contextName } from '../../lib/validation/schemas'

export type CalendarStatus = { googleConnected: boolean; calendarConnected: boolean }

/** Whether Google and Google Calendar are connected. Tokens are never readable here, only the status. */
export async function fetchCalendarStatus(userId: string): Promise<CalendarStatus> {
  const { data, error } = await supabase.from('user_integrations').select('google_connected, calendar_connected')
    .eq('user_id', userId).maybeSingle()
  if (error) throw error
  return { googleConnected: !!data?.google_connected, calendarConnected: !!data?.calendar_connected }
}

/** Same normalisation as the web: trimmed, starts with @, lower case. */
export function normalizeContext(name: string): string {
  const parsed = contextName.parse(name)
  return (parsed.startsWith('@') ? parsed : `@${parsed}`).toLowerCase()
}

export async function addContext(userId: string, name: string): Promise<string> {
  const value = normalizeContext(name)
  const { error } = await supabase.from('user_contexts').upsert({ user_id: userId, name: value }, { onConflict: 'user_id,name' })
  if (error) throw error
  return value
}

/** Removes the context from the list you pick from. Tasks that already use it keep it. */
export async function deleteContext(userId: string, name: string) {
  const value = contextName.parse(name)
  const { error } = await supabase.from('user_contexts').delete().eq('user_id', userId).eq('name', value)
  if (error) throw error
}
