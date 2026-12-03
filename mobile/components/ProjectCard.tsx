import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { randomUUID } from 'expo-crypto'
import type { Project } from '../../lib/types'
import { addNextStep, completeProject, completeTask, promotePlanItem } from '../lib/tasks'
import { TaskRow } from './TaskRow'

export type ProjectWithStep = Project & { first_step?: { id: string; title: string; status: string } | null }

interface Props {
  project: ProjectWithStep
  userId: string
  onOpenTask: (taskId: string) => void
  /** Something changed on the server: reload the projects. */
  onChanged: () => void
}

/**
 * A project with its outcome and plan. When it has no next action (its last step
 * was just done), it asks for the next one, the same as the web project page.
 */
export function ProjectCard({ project, userId, onOpenTask, onChanged }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [text, setText] = useState('')
  // Reused on retry, so a request that timed out but committed doesn't add the step twice.
  const requestId = useRef(randomUUID())
  const pending = useRef(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const active = project.status === 'active'
  const needsNextAction = active && !project.first_step_task_id
  const plan = [...project.rough_plan].sort((a, b) => a.order - b.order)
  // The database only completes a project with no plan left and no next action.
  const canComplete = needsNextAction && plan.length === 0

  async function run(action: () => Promise<void>, after?: () => void) {
    if (pending.current) return
    pending.current = true; setBusy(true); setError(null)
    try {
      await action()
      after?.()
      onChanged()
    } catch (failure) {
      if (alive.current) setError(failure instanceof Error ? failure.message : 'Something went wrong. Please retry.')
    } finally {
      pending.current = false
      if (alive.current) setBusy(false)
    }
  }

  function addStep() {
    const value = text.trim()
    if (!value) return
    void run(() => addNextStep(project.id, value, requestId.current), () => { requestId.current = randomUUID(); setText('') })
  }

  function complete() {
    Alert.alert('Complete this project?', `"${project.title}" moves to your finished projects.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Complete project', onPress: () => { void run(() => completeProject(project.id)) } },
    ])
  }

  return <View style={styles.card}>
    <Text style={styles.title}>{project.title}</Text>
    <Text style={styles.meta}>{active ? 'Active' : 'Completed'}</Text>
    {!!project.completion_criteria && <Text style={styles.text}>Outcome: {project.completion_criteria}</Text>}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}

    {project.first_step_task_id && (project.first_step
      // The next action, with the same done circle as every list. Done here, the card then asks for the next step.
      ? <View style={styles.next}>
        <Text style={styles.meta}>Next action</Text>
        <TaskRow title={project.first_step.title} onOpen={() => onOpenTask(project.first_step!.id)}
          onComplete={project.first_step.status === 'next_actions' && !busy ? () => run(async () => { await completeTask(userId, project.first_step!.id) }) : undefined} />
      </View>
      : <TouchableOpacity accessibilityRole="button" onPress={() => onOpenTask(project.first_step_task_id!)}>
        <Text style={styles.link}>Open next action</Text>
      </TouchableOpacity>)}

    {needsNextAction ? <View style={styles.next}>
      <Text style={styles.question}>What&apos;s the next action?</Text>
      {plan.length > 0 && <Text style={styles.meta}>Pick a step from your plan:</Text>}
      {plan.map(step => <TouchableOpacity key={step.id} accessibilityRole="button" accessibilityLabel={`Make "${step.text}" the next action`}
        disabled={busy} onPress={() => { void run(() => promotePlanItem(project.id, step.id)) }} style={[styles.step, busy && styles.disabled]}>
        <Text style={styles.text}>{step.text}</Text>
        <Text style={styles.link}>Make next</Text>
      </TouchableOpacity>)}
      <Text style={styles.meta}>{plan.length ? 'Or write a new one:' : 'Write it down:'}</Text>
      <TextInput accessibilityLabel="New next action" placeholder="Start with a verb" placeholderTextColor="#999" value={text}
        onChangeText={setText} editable={!busy} style={styles.input} maxLength={500} onSubmitEditing={addStep} />
      <TouchableOpacity accessibilityRole="button" disabled={busy || !text.trim()} onPress={addStep}
        style={[styles.primary, (busy || !text.trim()) && styles.disabled]}>
        <Text style={styles.primaryText}>Add next action</Text>
      </TouchableOpacity>
    </View> : plan.map(step => <Text style={styles.meta} key={step.id}>• {step.text}</Text>)}

    {canComplete && <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={complete}>
      <Text style={styles.link}>All done? Complete project</Text>
    </TouchableOpacity>}
    {busy && <ActivityIndicator color="#3ECF8E" />}
  </View>
}

const styles = StyleSheet.create({
  card: { padding: 16, borderWidth: 1, borderColor: '#444', borderRadius: 12, marginBottom: 12, gap: 8 },
  title: { color: '#fff', fontSize: 20, fontWeight: '600' },
  question: { color: '#fff', fontSize: 16, fontWeight: '600' },
  text: { color: '#fff', fontSize: 15, flexShrink: 1 },
  meta: { color: '#bbb', fontSize: 14 },
  link: { color: '#3ECF8E', fontSize: 15, paddingVertical: 8 },
  error: { color: '#fca5a5', lineHeight: 21 },
  next: { gap: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#333' },
  step: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#242424' },
  input: { backgroundColor: '#242424', color: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#444', padding: 14, fontSize: 16 },
  primary: { backgroundColor: '#3ECF8E', borderRadius: 10, padding: 14, alignItems: 'center' },
  primaryText: { color: '#091c13', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.5 },
})
