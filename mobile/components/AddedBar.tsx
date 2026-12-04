import { useEffect } from 'react'
import { View, Text, StyleSheet } from 'react-native'

/** Brief "Added to Inbox" notice, so a capture made away from the Inbox reads as saved, not sent to AI. */
export function AddedBar({ onHide, bottom = 16 }: { onHide: () => void; bottom?: number }) {
  useEffect(() => {
    const timer = setTimeout(onHide, 3000)
    return () => clearTimeout(timer)
  }, [onHide])
  return <View style={[styles.bar, { bottom }]} accessibilityLiveRegion="polite">
    <Text style={styles.check}>✓</Text>
    <Text style={styles.text}>Added to Inbox</Text>
  </View>
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#2b2b2b', borderRadius: 12, borderWidth: 1, borderColor: '#444', paddingHorizontal: 16, paddingVertical: 14,
    elevation: 6,
  },
  check: { color: '#3ECF8E', fontSize: 15, fontWeight: '700' },
  text: { flex: 1, color: '#fff', fontSize: 15 },
})
