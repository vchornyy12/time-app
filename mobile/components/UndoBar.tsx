import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

/** "Done: …  Undo" at the bottom of a list, shown for the undo window after marking a task done. */
export function UndoBar({ title, onUndo, bottom = 16 }: { title: string; onUndo: () => void; bottom?: number }) {
  const short = title.length > 40 ? `${title.slice(0, 40)}…` : title
  return <View style={[styles.bar, { bottom }]} accessibilityLiveRegion="polite">
    <Text style={styles.text} numberOfLines={1}>Done: {short}</Text>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Undo, keep ${title}`} onPress={onUndo} hitSlop={12}>
      <Text style={styles.undo}>Undo</Text>
    </TouchableOpacity>
  </View>
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: '#2b2b2b', borderRadius: 12, borderWidth: 1, borderColor: '#444', paddingHorizontal: 16, paddingVertical: 14,
    elevation: 6,
  },
  text: { flex: 1, color: '#fff', fontSize: 15 },
  undo: { color: '#3ECF8E', fontSize: 15, fontWeight: '700' },
})
