import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Switch, KeyboardAvoidingView, Linking, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useSession } from '../lib/session'
import { signOut } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { deleteAccount, fetchUserContexts } from '../lib/tasks'
import { addContext, deleteContext, fetchCalendarStatus, type CalendarStatus } from '../lib/settings'
import { disableReminders, enableReminders, remindersEnabled } from '../lib/reminders'

const WEB_SETTINGS = 'https://time24.pro/settings'

/**
 * Settings: account, Google Calendar status, contexts, and account deletion.
 * Deletion runs the web's own action, with the same checks: the typed email must
 * match, and the last sign-in must be recent.
 */
export function SettingsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const session = useSession()
  const email = session?.user.email ?? ''
  const userId = session?.user.id ?? ''
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const matches = !!email && confirm.trim().toLowerCase() === email.toLowerCase()

  function close() {
    if (busy) return
    setConfirm(''); setError(null); onClose()
  }

  function askToDelete() {
    Alert.alert('Delete your account?', 'All your tasks, projects and connections are deleted for good. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete account', style: 'destructive', onPress: () => { void remove() } },
    ])
  }

  async function remove() {
    setBusy(true); setError(null)
    try {
      const result = await deleteAccount(confirm.trim())
      if (!result.deleted) { setError(result.error ?? 'Unable to delete the account.'); return }
      // The account is gone on the server; drop the local session too.
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to delete the account.')
    } finally { setBusy(false) }
  }

  return <Modal visible={visible} animationType="slide" onRequestClose={close}>
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Text style={styles.heading}>Settings</Text>
          <TouchableOpacity accessibilityRole="button" onPress={close} disabled={busy}><Text style={styles.link}>Close</Text></TouchableOpacity>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
          <Text style={styles.label}>Signed in as</Text>
          <Text style={styles.text}>{email}</Text>
          <TouchableOpacity accessibilityRole="button" disabled={busy} style={styles.button}
            onPress={() => { void signOut().catch(() => Alert.alert('Sign-out failed', 'Please try again.')) }}>
            <Text style={styles.text}>Sign out</Text>
          </TouchableOpacity>

          {visible && !!userId && <RemindersSection />}
          {visible && !!userId && <CalendarSection userId={userId} />}
          {visible && !!userId && <ContextsSection userId={userId} />}

          <View style={styles.danger}>
            <Text style={styles.dangerHeading}>Delete account</Text>
            <Text style={styles.hint}>
              Deletes your account and everything in it: tasks, projects, attachments and your Google connections. This cannot be undone.
            </Text>
            <Text style={styles.hint}>For security, sign out and sign in again first if you last signed in more than 15 minutes ago.</Text>
            <Text style={styles.label}>Type your email to confirm</Text>
            <TextInput accessibilityLabel="Type your email to confirm" value={confirm} onChangeText={setConfirm} editable={!busy}
              autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder={email} placeholderTextColor="#666" style={styles.input} />
            {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <TouchableOpacity accessibilityRole="button" disabled={busy || !matches} onPress={askToDelete}
              style={[styles.deleteButton, (busy || !matches) && styles.disabled]}>
              <Text style={styles.deleteText}>Delete my account</Text>
            </TouchableOpacity>
            {busy && <ActivityIndicator color="#fca5a5" />}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>
}

/** Opt-in reminders on this phone: Calendar items 10 minutes before, Waiting For at 09:00 on the expected day. */
function RemindersSection() {
  const [on, setOn] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false
    void remindersEnabled().then(value => { if (!cancelled) setOn(value) })
    return () => { cancelled = true }
  }, [])

  async function toggle(next: boolean) {
    setBusy(true); setError(null)
    try {
      if (!next) { await disableReminders(); setOn(false); return }
      const granted = await enableReminders()
      setOn(granted)
      if (!granted) setError('Notifications are blocked for time24. Allow them in Android settings, then turn this on again.')
    } catch { setError('Could not change reminders. Please try again.') }
    finally { setBusy(false) }
  }

  return <View style={styles.section}>
    <View style={styles.row}>
      <Text style={[styles.sectionHeading, { flex: 1 }]}>Reminders on this phone</Text>
      {on === null ? <ActivityIndicator color="#3ECF8E" /> :
        <Switch accessibilityLabel="Reminders on this phone" value={on} disabled={busy} onValueChange={value => { void toggle(value) }}
          trackColor={{ true: '#3ECF8E', false: '#444' }} thumbColor="#fff" />}
    </View>
    <Text style={styles.hint}>Calendar items 10 minutes before they start, and Waiting For items at 09:00 on the day they are expected. Covers the next two weeks.</Text>
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </View>
}

function CalendarSection({ userId }: { userId: string }) {
  const [status, setStatus] = useState<CalendarStatus | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let cancelled = false
    void fetchCalendarStatus(userId).then(value => { if (!cancelled) setStatus(value) }).catch(() => { if (!cancelled) setError(true) })
    return () => { cancelled = true }
  }, [userId])
  const connected = status?.googleConnected && status.calendarConnected
  return <View style={styles.section}>
    <Text style={styles.sectionHeading}>Google Calendar</Text>
    <Text style={styles.text}>{error ? 'Could not check the connection.' : !status ? 'Checking…' : connected ? 'Connected. Calendar items and Waiting For reminders are added to Google Calendar.' : 'Not connected.'}</Text>
    {status && !connected && <Text style={styles.hint}>Connecting needs a browser sign-in with Google, so it is done in the web app.</Text>}
    <TouchableOpacity accessibilityRole="link" onPress={() => { void Linking.openURL(WEB_SETTINGS).catch(() => {}) }}>
      <Text style={styles.link}>{connected ? 'Manage on the web' : 'Connect on the web'}</Text>
    </TouchableOpacity>
  </View>
}

/** Your own contexts, offered when you tag tasks. Removing one keeps it on tasks that already have it. */
function ContextsSection({ userId }: { userId: string }) {
  const [contexts, setContexts] = useState<string[] | null>(null)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const load = useCallback((signal: AbortSignal) => {
    void fetchUserContexts(userId, signal).then(value => { if (!signal.aborted) setContexts(value) })
      .catch(() => { if (!signal.aborted) setError('Could not load your contexts.') })
  }, [userId])
  useEffect(() => { const controller = new AbortController(); load(controller.signal); return () => controller.abort() }, [load])

  async function change(action: () => Promise<unknown>) {
    setBusy(true); setError(null)
    try { await action(); load(new AbortController().signal) }
    catch { setError('Could not save. Check the name (up to 50 characters) and your connection.') }
    finally { setBusy(false) }
  }
  function remove(context: string) {
    Alert.alert(`Remove ${context}?`, 'Tasks that already have it keep it.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => { void change(() => deleteContext(userId, context)) } },
    ])
  }

  return <View style={styles.section}>
    <Text style={styles.sectionHeading}>Your contexts</Text>
    <Text style={styles.hint}>Offered when you tag tasks, besides the built-in ones.</Text>
    {contexts === null ? <ActivityIndicator color="#3ECF8E" /> : contexts.length === 0 ? <Text style={styles.hint}>No contexts of your own yet.</Text> :
      <View style={styles.chips}>{contexts.map(context => <TouchableOpacity key={context} accessibilityRole="button" accessibilityLabel={`Remove ${context}`}
        disabled={busy} onPress={() => remove(context)} style={styles.chip}>
        <Text style={styles.text}>{context}  ×</Text>
      </TouchableOpacity>)}</View>}
    <View style={styles.row}>
      <TextInput accessibilityLabel="New context" placeholder="@context" placeholderTextColor="#666" value={name} onChangeText={setName}
        editable={!busy} autoCapitalize="none" autoCorrect={false} maxLength={50} style={[styles.input, { flex: 1 }]}
        onSubmitEditing={() => { if (name.trim()) void change(async () => { await addContext(userId, name); setName('') }) }} />
      <TouchableOpacity accessibilityRole="button" disabled={busy || !name.trim()} onPress={() => { void change(async () => { await addContext(userId, name); setName('') }) }}>
        <Text style={[styles.link, (busy || !name.trim()) && styles.disabled]}>Add</Text>
      </TouchableOpacity>
    </View>
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </View>
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#181818' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#333' },
  heading: { color: '#fff', fontSize: 20, fontWeight: '600' },
  body: { padding: 20, gap: 14, paddingBottom: 40 },
  label: { color: '#bbb', fontSize: 12, fontWeight: '600' },
  text: { color: '#fff', fontSize: 15 },
  hint: { color: '#aaa', lineHeight: 21, fontSize: 14 },
  link: { color: '#3ECF8E', fontSize: 16, paddingVertical: 8 },
  error: { color: '#fca5a5', lineHeight: 21 },
  input: { backgroundColor: '#242424', color: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#444', padding: 14, fontSize: 16 },
  button: { backgroundColor: '#333', borderRadius: 10, padding: 16, alignItems: 'center' },
  danger: { gap: 12, marginTop: 24, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#7f1d1d' },
  dangerHeading: { color: '#fca5a5', fontSize: 17, fontWeight: '600' },
  deleteButton: { backgroundColor: '#7f1d1d', borderRadius: 10, padding: 16, alignItems: 'center' },
  deleteText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.45 },
  section: { gap: 10, marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#333' },
  sectionHeading: { color: '#fff', fontSize: 17, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#444', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
})
