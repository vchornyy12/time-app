import { supabase } from './supabase'

/** When the user last finished a Weekly Review, or null if never. */
export async function fetchLastReview(userId: string): Promise<string | null> {
  if (!userId) return null
  const { data, error } = await supabase.from('user_preferences').select('last_weekly_review')
    .eq('user_id', userId).maybeSingle()
  if (error) throw error
  return data?.last_weekly_review ?? null
}

/** Records a finished Weekly Review, the same as the web summary step. */
export async function saveReviewComplete(userId: string) {
  if (!userId) throw new Error('Sign in again before continuing.')
  const { error } = await supabase.from('user_preferences')
    .upsert({ user_id: userId, last_weekly_review: new Date().toISOString() }, { onConflict: 'user_id' })
  if (error) throw error
}

export async function fetchInboxCount(userId: string): Promise<number> {
  const { count, error } = await supabase.from('tasks').select('id', { count: 'exact', head: true })
    .eq('user_id', userId).eq('status', 'inbox')
  if (error) throw error
  return count ?? 0
}

export type WeekSummary = {
  completed: number
  captured: number
  projectsCompleted: number
  activeProjects: number
  nextActions: number
  inbox: number
}

/** The numbers the web summary step shows, over the last 7 days. */
export async function fetchWeekSummary(userId: string, now = new Date()): Promise<WeekSummary> {
  const since = new Date(now); since.setDate(since.getDate() - 7)
  const iso = since.toISOString()
  const tasks = () => supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('user_id', userId)
  const projects = () => supabase.from('projects').select('id', { count: 'exact', head: true }).eq('user_id', userId)
  const results = await Promise.all([
    tasks().eq('status', 'done').gte('completed_at', iso),
    tasks().gte('created_at', iso),
    projects().eq('status', 'completed').gte('updated_at', iso),
    projects().eq('status', 'active'),
    tasks().eq('status', 'next_actions'),
    tasks().eq('status', 'inbox'),
  ])
  const failed = results.find(result => result.error)
  if (failed?.error) throw failed.error
  const [completed, captured, projectsCompleted, activeProjects, nextActions, inbox] = results.map(result => result.count ?? 0)
  return { completed, captured, projectsCompleted, activeProjects, nextActions, inbox }
}

/** Splits a mind sweep into one Inbox item per non-empty line. */
export function sweepLines(text: string): string[] {
  return text.split('\n').map(line => line.trim()).filter(Boolean)
}
