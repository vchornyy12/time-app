import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Alert, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { DateField, TimeField, localDate, localTime } from './DateFields'
import { delegateTask, moveTask, rescheduleTask, setCommunicated, setDueDate, type MoveTarget, type TaskDetail } from '../lib/tasks'

interface Props {
  task: TaskDetail
  /** Unsaved title or context edits: actions wait until they are saved or discarded. */
  blocked: boolean
  /** The task left this list (moved, delegated, trashed): close the screen and reload the list. */
  onMoved: () => void
  /** The task changed but stays in its list (date, notified): reload it. */
  onChanged: () => void
}

const MOVE_LABELS: Record<MoveTarget, string> = {
  inbox: 'Move back to Inbox',
  next_actions: 'Make it a next action',
  trash: 'Move to Trash',
}

/** What each list lets you do with a task. Mirrors the actions the web lists offer. */
const MOVES: Partial<Record<TaskDetail['status'], MoveTarget[]>> = {
  inbox: ['trash'],
  next_actions: ['inbox', 'trash'],
  calendar: ['inbox', 'trash'],
  waiting_for: ['next_actions', 'inbox', 'trash'],
  someday_maybe: ['next_actions', 'inbox', 'trash'],
  notes: ['next_actions', 'inbox', 'trash'],
}

export function TaskActions({ task, blocked, onMoved, onChanged }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pending = useRef(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  async function run(action: () => Promise<void>, after: () => void) {
    if (pending.current) return
    if (blocked) { setError('Save or discard your edits first.'); return }
    pending.current = true; setBusy(true); setError(null)
    try {
      await action()
      if (alive.current) after()
    } catch (failure) {
      if (alive.current) setError(failure instanceof Error ? failure.message : 'Something went wrong. Please retry.')
    } finally {
      pending.current = false
      if (alive.current) setBusy(false)
    }
  }

  function move(to: MoveTarget) {
    const go = () => { void run(() => moveTask(task.id, task.status, to), onMoved) }
    if (to !== 'trash') { go(); return }
    Alert.alert('Move to Trash?', 'You can restore it from Lists → Trash.', [
      { text: 'Cancel', style: 'cancel' }, { text: 'Move to Trash', style: 'destructive', onPress: go },
    ])
  }

  const moves = MOVES[task.status] ?? []
  if (!moves.length) return null

  return <View style={styles.section}>
    <Text style={styles.heading}>ACTIONS</Text>
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}

    {task.status === 'next_actions' && <Delegate disabled={busy}
      onSubmit={input => { void run(() => delegateTask(task.id, input), onMoved) }} />}

    {task.status === 'calendar' && task.scheduled_at && <Reschedule scheduledAt={task.scheduled_at} disabled={busy}
      onSubmit={iso => { void run(() => rescheduleTask(task.id, iso), onChanged) }} />}

    {task.status === 'waiting_for' && <>
      <View style={styles.switchRow}>
        <Text style={styles.text}>I have already notified them</Text>
        <Switch accessibilityLabel="I have already notified them" value={task.is_delegation_communicated} disabled={busy}
          trackColor={{ true: '#3ECF8E' }}
          onValueChange={value => { void run(() => setCommunicated(task.id, value), onChanged) }} />
      </View>
      <DateField label="Expected by" value={task.due_date ?? ''} disabled={busy}
        onChange={value => { void run(() => setDueDate(task.id, 'waiting_for', value || null), onChanged) }} />
    </>}

    {task.status === 'someday_maybe' && <DateField label="Review on" value={task.due_date ?? ''} disabled={busy}
      onChange={value => { void run(() => setDueDate(task.id, 'someday_maybe', value || null), onChanged) }} />}

    {moves.map(to => <TouchableOpacity key={to} accessibilityRole="button" disabled={busy} onPress={() => move(to)}
      style={[styles.button, to === 'trash' && styles.danger, busy && styles.disabled]}>
      <Text style={to === 'trash' ? styles.dangerText : styles.text}>{MOVE_LABELS[to]}</Text>
    </TouchableOpacity>)}
    {busy && <ActivityIndicator color="#3ECF8E" />}
  </View>
}

/** Hand a next action to someone else: it moves to Waiting For. */
function Delegate({ disabled, onSubmit }: { disabled: boolean; onSubmit: (input: { delegatedTo: string; dueDate?: string; isCommunicated: boolean }) => void }) {
  const [open, setOpen] = useState(false)
  const [who, setWho] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [notified, setNotified] = useState(false)
  if (!open) return <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={() => setOpen(true)} style={[styles.button, disabled && styles.disabled]}>
    <Text style={styles.text}>Delegate…</Text>
  </TouchableOpacity>
  return <View style={styles.card}>
    <Text style={styles.label}>Delegate to</Text>
    <TextInput accessibilityLabel="Who are you delegating this to?" placeholder="Who are you delegating this to?" placeholderTextColor="#999"
      value={who} onChangeText={setWho} editable={!disabled} style={styles.input} maxLength={200} autoFocus />
    <DateField label="Deadline (optional)" value={dueDate} onChange={setDueDate} disabled={disabled} />
    <View style={styles.switchRow}>
      <Text style={styles.text}>I have already notified them</Text>
      <Switch accessibilityLabel="I have already notified them" value={notified} onValueChange={setNotified} disabled={disabled} trackColor={{ true: '#3ECF8E' }} />
    </View>
    <View style={styles.row}>
      <TouchableOpacity accessibilityRole="button" disabled={disabled || !who.trim()} style={[styles.primary, (disabled || !who.trim()) && styles.disabled]}
        onPress={() => onSubmit({ delegatedTo: who.trim(), dueDate: dueDate || undefined, isCommunicated: notified })}>
        <Text style={styles.primaryText}>Move to Waiting For</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={() => setOpen(false)}><Text style={styles.link}>Cancel</Text></TouchableOpacity>
    </View>
  </View>
}

/** Move a calendar item to another day or time. */
function Reschedule({ scheduledAt, disabled, onSubmit }: { scheduledAt: string; disabled: boolean; onSubmit: (iso: string) => void }) {
  const current = new Date(scheduledAt)
  const [date, setDate] = useState(localDate(current))
  const [time, setTime] = useState(localTime(current))
  const changed = date !== localDate(current) || time !== localTime(current)
  const next = new Date(`${date}T${time}:00`)
  return <View style={styles.card}>
    <Text style={styles.label}>Reschedule</Text>
    <DateField label="Date" value={date} onChange={value => { if (value) setDate(value) }} disabled={disabled} clearable={false} />
    <TimeField value={time} onChange={setTime} disabled={disabled} />
    <TouchableOpacity accessibilityRole="button" disabled={disabled || !changed || Number.isNaN(next.getTime())}
      style={[styles.primary, (disabled || !changed) && styles.disabled]} onPress={() => onSubmit(next.toISOString())}>
      <Text style={styles.primaryText}>Save new time</Text>
    </TouchableOpacity>
  </View>
}

const styles = StyleSheet.create({
  section: { gap: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#333' },
  heading: { color: '#bbb', fontSize: 12, fontWeight: '600' },
  label: { color: '#bbb', fontSize: 14 },
  text: { color: '#fff', fontSize: 15, flexShrink: 1 },
  link: { color: '#3ECF8E', fontSize: 16, paddingVertical: 8 },
  error: { color: '#fca5a5', lineHeight: 21 },
  card: { gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#444' },
  input: { backgroundColor: '#242424', color: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#444', padding: 14, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  button: { backgroundColor: '#333', borderRadius: 10, padding: 16, alignItems: 'center' },
  primary: { backgroundColor: '#3ECF8E', borderRadius: 10, padding: 14, alignItems: 'center', flexGrow: 1 },
  primaryText: { color: '#091c13', fontSize: 16, fontWeight: '600' },
  danger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#7f1d1d' },
  dangerText: { color: '#fca5a5', fontSize: 15 },
  disabled: { opacity: 0.5 },
})
