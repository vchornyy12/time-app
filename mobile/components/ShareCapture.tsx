import { useShareIntentContext } from 'expo-share-intent'
import { useSession } from '../lib/session'
import { sharedTitle } from '../lib/shared-text'
import { CaptureModal } from './CaptureModal'

/**
 * "Share → time24" from any app: opens Capture with the shared text or link,
 * so it lands in the Inbox after one tap. Waits until the user is signed in.
 * Closing or saving clears the share, so it is not offered twice.
 */
export function ShareCapture() {
  const userId = useSession()?.user.id ?? ''
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext()
  const title = hasShareIntent && userId ? sharedTitle(shareIntent) : ''
  if (!title) return null
  return <CaptureModal key={title} visible userId={userId} initialTitle={title}
    onClose={() => resetShareIntent()} onCreated={() => resetShareIntent()} />
}
