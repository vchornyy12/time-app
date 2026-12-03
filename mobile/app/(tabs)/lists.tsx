import { useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useSession } from '../../lib/session'
import type { TaskStatus } from '../../lib/tasks'
import { ProjectsList, TaskListView } from '../../components/ListViews'
const lists = [ ['waiting_for', 'Waiting For'], ['calendar', 'Calendar'], ['someday_maybe', 'Someday / Maybe'], ['notes', 'Notes'], ['trash', 'Trash'], ['done', 'Done'], ['projects', 'Projects'] ] as const
export default function ListsScreen() {
  // `?view=projects&at=…` opens a list directly, e.g. after a project step is done elsewhere.
  // `at` changes on every request, so asking again switches back even if the tab stayed mounted.
  const { view, at } = useLocalSearchParams<{ view?: string; at?: string }>()
  const requested = view && lists.some(([key]) => key === view) ? view : null
  const [selected, setSelected] = useState<string>(requested ?? 'waiting_for')
  const [handled, setHandled] = useState(at)
  if (at !== handled) {
    setHandled(at)
    if (requested) setSelected(requested)
  }
  const userId = useSession()?.user.id ?? ''
  return <SafeAreaView edges={['bottom']} style={styles.container}><View><ScrollView horizontal contentContainerStyle={styles.filters}>{lists.map(([status, title]) => <TouchableOpacity accessibilityRole="button" key={status} accessibilityState={{ selected: selected === status }} style={[styles.chip, selected === status && styles.active]} onPress={() => setSelected(status)}><Text style={styles.text}>{title}</Text></TouchableOpacity>)}</ScrollView></View>
    {selected === 'projects' ? <ProjectsList key={userId} userId={userId} /> : <TaskListView key={`${userId}:${selected}`} status={selected as TaskStatus} />}
  </SafeAreaView>
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#181818' }, filters: { padding: 16, gap: 8 }, chip: { padding: 12, borderRadius: 20, borderWidth: 1, borderColor: '#444' }, active: { borderColor: '#3ECF8E', backgroundColor: '#16412d' }, text: { color: '#fff', fontSize: 15 } })
