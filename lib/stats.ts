import { unstable_cache } from 'next/cache'
import { createClient } from '@supabase/supabase-js'

export type LandingStats = { userCount: number; taskCount: number }

// No invented fallback numbers: when the real counts are unavailable the landing page hides them.
async function fetchStats(): Promise<LandingStats | null> {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    const { data, error } = await supabase.rpc('get_public_stats')
    if (error || typeof data?.user_count !== 'number' || typeof data?.task_count !== 'number') return null
    return { userCount: data.user_count, taskCount: data.task_count }
  } catch {
    return null
  }
}

// In dev: skip disk cache so restarts always fetch fresh data.
// In prod: cache for 1 hour to avoid hammering Supabase on every page load.
export const getLandingStats =
  process.env.NODE_ENV === 'development'
    ? fetchStats
    : unstable_cache(fetchStats, ['landing-stats'], { revalidate: 3600 })
