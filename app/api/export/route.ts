import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { tasksToCsv, type ExportTask } from '@/lib/export/csv'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PAGE = 1000

/**
 * Every user-owned table, read with the user's own session (RLS scopes each
 * query to auth.uid()). Integration tables list explicit, non-secret columns
 * only: OAuth tokens and webhook URLs live in Vault and are never exported.
 */
const TABLES: { name: string; columns: string; order: string[] }[] = [
  { name: 'tasks', columns: '*', order: ['created_at', 'id'] },
  { name: 'projects', columns: '*', order: ['created_at', 'id'] },
  { name: 'daily_reflections', columns: '*', order: ['date', 'id'] },
  { name: 'clarity_sessions', columns: '*', order: ['created_at', 'id'] },
  { name: 'user_contexts', columns: '*', order: ['created_at', 'id'] },
  { name: 'user_preferences', columns: '*', order: ['id'] },
  { name: 'agent_profiles', columns: '*', order: ['user_id'] },
  { name: 'agent_suggestions', columns: '*', order: ['created_at', 'id'] },
  { name: 'agent_events', columns: '*', order: ['created_at', 'id'] },
  { name: 'agent_processed_items', columns: '*', order: ['processed_at', 'source', 'source_ref'] },
  { name: 'agent_cursors', columns: '*', order: ['source'] },
  { name: 'user_integrations', columns: 'google_connected, calendar_connected, created_at', order: ['created_at'] },
  { name: 'assistant_integrations', columns: 'chat_connected, chat_account_email, notify_connected, updated_at', order: ['updated_at'] },
]

async function readAll(supabase: SupabaseClient, userId: string, table: (typeof TABLES)[number]) {
  const rows: Record<string, unknown>[] = []
  for (let from = 0; ; from += PAGE) {
    let query = supabase.from(table.name).select(table.columns).eq('user_id', userId)
    for (const column of table.order) query = query.order(column, { ascending: true })
    const { data, error } = await query.range(from, from + PAGE - 1)
    if (error) throw new Error(`Could not read ${table.name}`)
    rows.push(...((data ?? []) as unknown as Record<string, unknown>[]))
    if (!data || data.length < PAGE) return rows
  }
}

function download(body: string, type: string, extension: 'json' | 'csv') {
  const date = new Date().toISOString().slice(0, 10)
  return new NextResponse(body, {
    headers: {
      'Content-Type': `${type}; charset=utf-8`,
      'Content-Disposition': `attachment; filename="time24-export-${date}.${extension}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

export async function GET(request: NextRequest) {
  const format = request.nextUrl.searchParams.get('format') ?? 'json'
  if (format !== 'json' && format !== 'csv') {
    return NextResponse.json({ error: 'Unknown format.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
  }

  // The export includes the full account record (created_at), so ask the Auth server.
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  }

  try {
    if (format === 'csv') {
      const tasksTable = TABLES.find((t) => t.name === 'tasks')!
      const projectsTable = TABLES.find((t) => t.name === 'projects')!
      const [tasks, projects] = await Promise.all([
        readAll(supabase, user.id, tasksTable),
        readAll(supabase, user.id, projectsTable),
      ])
      const titles = new Map(projects.map((p) => [String(p.id), String(p.title ?? '')]))
      // A BOM lets Excel detect UTF-8.
      return download('﻿' + tasksToCsv(tasks as unknown as ExportTask[], titles), 'text/csv', 'csv')
    }

    const data: Record<string, unknown> = {}
    for (const table of TABLES) data[table.name] = await readAll(supabase, user.id, table)
    const body = {
      exported_at: new Date().toISOString(),
      format_version: 1,
      account: { id: user.id, email: user.email ?? null, created_at: user.created_at },
      data,
    }
    return download(JSON.stringify(body, null, 2), 'application/json', 'json')
  } catch {
    return NextResponse.json({ error: 'Could not build the export. Please retry.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
}
