import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { randomUUID } from 'expo-crypto'
import { useSession } from '../../lib/session'
import { saveCapture } from '../../lib/tasks'
import { fetchInboxCount, fetchLastReview, fetchWeekSummary, saveReviewComplete, sweepLines, type WeekSummary } from '../../lib/review'
import { ProjectsList, TaskListView } from '../../components/ListViews'

const STEPS: Record<number, { name: string; description: string }> = {
  1: { name: 'Mind Sweep', description: 'Write down everything on your mind, one item per line.' },
  2: { name: 'Process Inbox', description: 'Process everything you collected.' },
  3: { name: 'Review Waiting For', description: 'Follow up on what others owe you.' },
  4: { name: 'Review Projects', description: 'Make sure each project has a next action.' },
  5: { name: 'Review Next Actions', description: 'Mark done what is finished, move what is not timely.' },
  6: { name: 'Review Someday / Maybe', description: 'Activate what matters now.' },
  7: { name: 'Summary', description: 'Your week in review.' },
}
const LAST = 7

/** The GTD Weekly Review in 7 steps, the same as the web. Progress survives leaving the tab. */
export default function ReviewScreen() {
  const userId = useSession()?.user.id ?? ''
  const key = `time24.weekly-review-step.${userId}`
  const [step, setStepState] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    void AsyncStorage.getItem(key).then(value => {
      const saved = Number(value)
      if (!cancelled) setStepState(saved >= 1 && saved <= LAST ? saved : 0)
    }).catch(() => { if (!cancelled) setStepState(0) })
    return () => { cancelled = true }
  }, [key])

  function setStep(next: number) {
    setStepState(next)
    void AsyncStorage.setItem(key, String(next)).catch(() => {})
  }

  if (step === null || !userId) return <SafeAreaView edges={['bottom']} style={styles.container}><ActivityIndicator color="#3ECF8E" style={{ marginTop: 40 }} /></SafeAreaView>
  if (step === 0) return <Start userId={userId} onStart={() => setStep(1)} />

  const listStep = step >= 3 && step <= 6
  return <SafeAreaView edges={['bottom']} style={styles.container}>
    <View style={styles.header}>
      <Text style={styles.label}>Step {step} of {LAST}</Text>
      <Text style={styles.heading}>{STEPS[step].name}</Text>
      <Text style={styles.hint}>{STEPS[step].description}</Text>
    </View>
    <View style={styles.content}>
      {step === 1 && <MindSweep userId={userId} onNext={() => setStep(2)} />}
      {step === 2 && <ProcessInbox userId={userId} />}
      {step === 3 && <TaskListView status="waiting_for" />}
      {step === 4 && <ProjectsList userId={userId} activeOnly />}
      {step === 5 && <TaskListView status="next_actions" />}
      {step === 6 && <TaskListView status="someday_maybe" />}
      {step === 7 && <Summary userId={userId} onFinish={() => { setStep(0); router.navigate('/') }} />}
    </View>
    {step !== 1 && step !== LAST && <View style={styles.footer}>
      <TouchableOpacity accessibilityRole="button" onPress={() => setStep(step - 1)}><Text style={styles.link}>Back</Text></TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" style={styles.primary} onPress={() => setStep(step + 1)}>
        <Text style={styles.primaryText}>{listStep ? 'Reviewed, next' : 'Next'}</Text>
      </TouchableOpacity>
    </View>}
    {step === LAST && <View style={styles.footer}>
      <TouchableOpacity accessibilityRole="button" onPress={() => setStep(step - 1)}><Text style={styles.link}>Back</Text></TouchableOpacity>
    </View>}
  </SafeAreaView>
}

function Start({ userId, onStart }: { userId: string; onStart: () => void }) {
  // undefined while loading, null if never reviewed, otherwise whole days since the last review.
  const [days, setDays] = useState<number | null | undefined>(undefined)
  useFocusEffect(useCallback(() => {
    let cancelled = false
    void fetchLastReview(userId)
      .then(last => { if (!cancelled) setDays(last ? Math.floor((Date.now() - new Date(last).getTime()) / 86400000) : null) })
      .catch(() => { if (!cancelled) setDays(null) })
    return () => { cancelled = true }
  }, [userId]))
  return <SafeAreaView edges={['bottom']} style={styles.container}>
    <ScrollView contentContainerStyle={styles.body}>
      <Text style={styles.heading}>Weekly Review</Text>
      <Text style={styles.hint}>Get clear, get current, and choose what matters next week. Takes about 20 minutes.</Text>
      <Text style={styles.text}>
        {days === undefined ? 'Checking your last review…' : days === null ? 'You have not done a Weekly Review yet.' : days === 0 ? 'Last review: today.' : `Last review: ${days} ${days === 1 ? 'day' : 'days'} ago.`}
      </Text>
      <TouchableOpacity accessibilityRole="button" style={styles.primary} onPress={onStart}><Text style={styles.primaryText}>Start the review</Text></TouchableOpacity>
    </ScrollView>
  </SafeAreaView>
}

/** Each line becomes an Inbox item. Ids are kept for retries, so a retried save never duplicates an item. */
function MindSweep({ userId, onNext }: { userId: string; onNext: () => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ids = useRef(new Map<string, string>())
  const lines = sweepLines(text)

  async function capture() {
    if (lines.some(line => Array.from(line).length > 500)) { setError('Each item must be 500 characters or fewer.'); return }
    setBusy(true); setError(null)
    const remaining = [...lines]
    try {
      while (remaining.length) {
        const title = remaining[0]
        if (!ids.current.has(title)) ids.current.set(title, randomUUID())
        await saveCapture({ id: ids.current.get(title)!, title, userId })
        ids.current.delete(title)
        remaining.shift()
        setText(remaining.join('\n'))
      }
      onNext()
    } catch {
      setError('Some items could not be saved. The rest are kept here; retry safely.')
    } finally { setBusy(false) }
  }

  return <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
      <Text style={styles.hint}>Projects, calls, emails, ideas, worries — anything not yet in time24.</Text>
      <TextInput accessibilityLabel="Mind sweep, one item per line" multiline value={text} onChangeText={setText} editable={!busy}
        placeholder={'Call the dentist\nReply to Anna about the budget'} placeholderTextColor="#666" style={[styles.input, styles.sweep]} textAlignVertical="top" />
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <TouchableOpacity accessibilityRole="button" disabled={busy} style={[styles.primary, busy && styles.disabled]} onPress={() => { void capture() }}>
        <Text style={styles.primaryText}>{lines.length ? `Add ${lines.length} to Inbox and continue` : 'Nothing to add, continue'}</Text>
      </TouchableOpacity>
      {busy && <ActivityIndicator color="#3ECF8E" />}
    </ScrollView>
  </KeyboardAvoidingView>
}

function ProcessInbox({ userId }: { userId: string }) {
  const [count, setCount] = useState<number | null>(null)
  const [error, setError] = useState(false)
  const load = useCallback(() => {
    let cancelled = false
    setError(false)
    void fetchInboxCount(userId).then(value => { if (!cancelled) setCount(value) }).catch(() => { if (!cancelled) setError(true) })
    return () => { cancelled = true }
  }, [userId])
  // Recount when coming back from the Inbox tab.
  useFocusEffect(load)
  return <ScrollView contentContainerStyle={styles.body}>
    <Text style={styles.text}>{error ? 'Could not check your Inbox.' : count === null ? 'Checking your Inbox…' : count === 0 ? 'Inbox is empty. Well done.' : `${count} ${count === 1 ? 'item' : 'items'} in your Inbox.`}</Text>
    {!!count && <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={() => router.navigate('/inbox')}>
      <Text style={styles.text}>Open Inbox to process</Text>
    </TouchableOpacity>}
    <TouchableOpacity accessibilityRole="button" onPress={load}><Text style={styles.link}>Refresh count</Text></TouchableOpacity>
    {!!count && <Text style={styles.hint}>You can also continue and process them later.</Text>}
  </ScrollView>
}

function Summary({ userId, onFinish }: { userId: string; onFinish: () => void }) {
  const [summary, setSummary] = useState<WeekSummary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let cancelled = false
    void fetchWeekSummary(userId).then(value => { if (!cancelled) setSummary(value) }).catch(() => { if (!cancelled) setError('Could not load your week. You can still finish the review.') })
    return () => { cancelled = true }
  }, [userId])

  async function finish() {
    setBusy(true); setError(null)
    try { await saveReviewComplete(userId); onFinish() }
    catch { setError('Could not save the review. Check your connection and retry.') }
    finally { setBusy(false) }
  }

  const rows: [string, keyof WeekSummary][] = [
    ['Tasks completed', 'completed'], ['Items captured', 'captured'], ['Projects completed', 'projectsCompleted'],
    ['Active projects', 'activeProjects'], ['Next actions', 'nextActions'], ['Still in Inbox', 'inbox'],
  ]
  return <ScrollView contentContainerStyle={styles.body}>
    <Text style={styles.label}>LAST 7 DAYS</Text>
    {summary ? rows.map(([label, field]) => <View key={field} style={styles.stat}>
      <Text style={styles.text}>{label}</Text><Text style={styles.statValue}>{summary[field]}</Text>
    </View>) : !error && <ActivityIndicator color="#3ECF8E" />}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    <TouchableOpacity accessibilityRole="button" disabled={busy} style={[styles.primary, busy && styles.disabled]} onPress={() => { void finish() }}>
      <Text style={styles.primaryText}>Finish the review</Text>
    </TouchableOpacity>
  </ScrollView>
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#181818' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, gap: 4 },
  content: { flex: 1 },
  body: { padding: 20, gap: 14, paddingBottom: 40 },
  heading: { color: '#fff', fontSize: 22, fontWeight: '600' },
  label: { color: '#bbb', fontSize: 12, fontWeight: '600' },
  hint: { color: '#aaa', fontSize: 14, lineHeight: 21 },
  text: { color: '#fff', fontSize: 16 },
  link: { color: '#3ECF8E', fontSize: 16, paddingVertical: 10 },
  error: { color: '#fca5a5', lineHeight: 21 },
  input: { backgroundColor: '#242424', color: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#444', padding: 14, fontSize: 16 },
  sweep: { minHeight: 180 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 16, borderTopWidth: 1, borderTopColor: '#333' },
  primary: { backgroundColor: '#3ECF8E', borderRadius: 10, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center', flexShrink: 1 },
  primaryText: { color: '#091c13', fontSize: 16, fontWeight: '600' },
  secondary: { backgroundColor: '#333', borderRadius: 10, padding: 16, alignItems: 'center' },
  stat: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  statValue: { color: '#3ECF8E', fontSize: 18, fontWeight: '600' },
  disabled: { opacity: 0.5 },
})
