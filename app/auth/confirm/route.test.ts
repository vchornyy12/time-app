import { describe, it, expect, vi, beforeEach } from 'vitest'

const verifyOtp = vi.fn()
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { verifyOtp } }),
}))
const recordPendingTerms = vi.fn()
vi.mock('@/lib/legal/record-pending-terms', () => ({
  recordPendingTerms: (...args: unknown[]) => recordPendingTerms(...args),
}))

import { GET } from './route'

const ORIGIN = 'https://time24.test'
const call = (query: string) => GET(new Request(`${ORIGIN}/auth/confirm?${query}`))

describe('GET /auth/confirm', () => {
  beforeEach(() => { verifyOtp.mockReset(); recordPendingTerms.mockReset() })

  it('verifies the token hash and offers Google Calendar next', async () => {
    const user = { id: 'u1', app_metadata: {} }
    verifyOtp.mockResolvedValue({ data: { user }, error: null })

    const res = await call('token_hash=abc&type=email')

    expect(verifyOtp).toHaveBeenCalledWith({ type: 'email', token_hash: 'abc' })
    expect(recordPendingTerms).toHaveBeenCalledWith(user)
    expect(res.headers.get('location')).toBe(`${ORIGIN}/api/google/auth?next=%2Finbox`)
  })

  it('keeps a safe next path and drops an external one', async () => {
    verifyOtp.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null })
    expect((await call('token_hash=a&type=signup&next=/projects')).headers.get('location'))
      .toBe(`${ORIGIN}/api/google/auth?next=%2Fprojects`)
    expect((await call('token_hash=a&type=signup&next=//evil.com')).headers.get('location'))
      .toBe(`${ORIGIN}/api/google/auth?next=%2Finbox`)
  })

  it('sends an expired or used link to the login page with an explanation', async () => {
    verifyOtp.mockResolvedValue({ data: { user: null }, error: { message: 'expired' } })
    const res = await call('token_hash=abc&type=email')
    expect(res.headers.get('location')).toBe(`${ORIGIN}/login?error=confirm`)
    expect(recordPendingTerms).not.toHaveBeenCalled()
  })

  it.each(['type=email', 'token_hash=abc', 'token_hash=abc&type=recovery'])(
    'rejects %s without calling Supabase', async (query) => {
      const res = await call(query)
      expect(res.headers.get('location')).toBe(`${ORIGIN}/login?error=confirm`)
      expect(verifyOtp).not.toHaveBeenCalled()
    })
})
