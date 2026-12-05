'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { safeInternalPath } from '@/lib/utils/safe-internal-path'
import { TERMS_VERSION } from '@/lib/legal/terms'

/** Records that the signed-in user accepted the current Terms and Privacy Policy. */
export async function recordTermsAcceptance(userId: string): Promise<void> {
  const admin = createAdminClient()
  const { data, error: readError } = await admin.auth.admin.getUserById(userId)
  if (readError || !data.user) throw new Error('Could not save your consent. Please retry.')
  const { error } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: {
      ...data.user.app_metadata,
      terms_version: TERMS_VERSION,
      terms_accepted_at: new Date().toISOString(),
    },
  })
  if (error) throw new Error('Could not save your consent. Please retry.')
}

export async function acceptTerms(formData: FormData): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  if (formData.get('agree') !== 'on') redirect('/consent?error=required')
  await recordTermsAcceptance(user.id)
  // The middleware reads consent from the session token: issue a new one that
  // carries it, or the next page would send the user back to /consent.
  await supabase.auth.refreshSession()
  redirect(safeInternalPath(String(formData.get('next') ?? ''), '/inbox'))
}

export async function declineTerms(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
