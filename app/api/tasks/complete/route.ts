import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { markTaskDone } from '@/lib/actions/tasks'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const bodySchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(50) })

/**
 * Saves "mark done" clicks still inside their undo window when the page is
 * closed or reloaded. The browser sends it with navigator.sendBeacon, which a
 * server action cannot use. Cookie session auth (via markTaskDone).
 */
export async function POST(request: NextRequest) {
  // Beacons are same-origin; refuse anything else so another site cannot post here.
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  let sameOrigin = false
  try { sameOrigin = !!origin && !!host && new URL(origin).host === host } catch {}
  if (!sameOrigin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  let parsed
  try {
    parsed = bodySchema.safeParse(JSON.parse(await request.text()))
  } catch {
    return NextResponse.json({ error: 'Invalid input.' }, { status: 400 })
  }
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input.' }, { status: 400 })

  try {
    for (const id of parsed.data.ids) await markTaskDone(id)
  } catch {
    return NextResponse.json({ error: 'Could not save.' }, { status: 500 })
  }
  return new NextResponse(null, { status: 204 })
}
