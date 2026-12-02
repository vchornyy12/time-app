import { useState } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useSession } from '../lib/session'
import { signOut } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { deleteAccount } from '../lib/tasks'

/**
 * Account screen: sign out, or delete the account and all its data.
 * Deletion runs the web's own action, with the same checks: the typed email must
 * match, and the last sign-in must be recent.
 */
export function AccountModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const email = useSession()?.user.email ?? ''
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
          <Text style={styles.heading}>Account</Text>
          <TouchableOpacity accessibilityRole="button" onPress={close} disabled={busy}><Text style={styles.link}>Close</Text></TouchableOpacity>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
          <Text style={styles.label}>Signed in as</Text>
          <Text style={styles.text}>{email}</Text>
          <TouchableOpacity accessibilityRole="button" disabled={busy} style={styles.button}
            onPress={() => { void signOut().catch(() => Alert.alert('Sign-out failed', 'Please try again.')) }}>
            <Text style={styles.text}>Sign out</Text>
          </TouchableOpacity>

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
})
