import { describe, it, expect, vi, beforeEach } from 'vitest'

// The middleware reads consent from the session token (getClaims), so a token
// issued before consent must be replaced, or the user loops back to /consent.

const calls: string[] = []
const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  refreshSession: vi.fn(),
  getUserById: vi.fn(),
  updateUserById: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: mocks.getUser, refreshSession: mocks.refreshSession } }),
}))
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({ auth: { admin: { getUserById: mocks.getUserById, updateUserById: mocks.updateUserById } } }),
}))
vi.mock('next/navigation', () => ({
  redirect: (url: string) => { calls.push(`redirect:${url}`); throw new Error(`redirect:${url}`) },
}))

import { acceptTerms } from './consent'

function form(values: Record<string, string>) {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

describe('acceptTerms', () => {
  beforeEach(() => {
    calls.length = 0
    vi.resetAllMocks()
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mocks.getUserById.mockResolvedValue({ data: { user: { app_metadata: {} } }, error: null })
    mocks.updateUserById.mockImplementation(async () => { calls.push('record'); return { error: null } })
    mocks.refreshSession.mockImplementation(async () => { calls.push('refresh'); return { error: null } })
  })

  it('records consent, then issues a new session token, then leaves /consent', async () => {
    await expect(acceptTerms(form({ agree: 'on', next: '/inbox' }))).rejects.toThrow('redirect:/inbox')
    expect(calls).toEqual(['record', 'refresh', 'redirect:/inbox'])
  })

  it('does not refresh when the box is not ticked', async () => {
    await expect(acceptTerms(form({}))).rejects.toThrow('redirect:/consent?error=required')
    expect(mocks.refreshSession).not.toHaveBeenCalled()
  })
})
