import { useState } from 'react'
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'

/** `yyyy-MM-dd` in the phone's time zone. */
export const localDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/** `HH:mm` in the phone's time zone. */
export const localTime = (date: Date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`

/** A date field that opens the system date picker. `clearable` adds "Clear date" for optional dates. */
export function DateField({ label, value, onChange, disabled, clearable = true }: {
  label: string; value: string; onChange: (value: string) => void; disabled: boolean; clearable?: boolean
}) {
  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <PickerButton mode="date" label={label} disabled={disabled} text={value || 'Choose date'}
      value={value ? new Date(`${value}T12:00:00`) : new Date()} onPick={date => onChange(localDate(date))} />
    {clearable && !!value && <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={() => onChange('')}>
      <Text style={styles.link}>Clear date</Text>
    </TouchableOpacity>}
  </View>
}

/** A time field (`HH:mm`, 24-hour) that opens the system time picker. */
export function TimeField({ label = 'Time', value, onChange, disabled }: {
  label?: string; value: string; onChange: (value: string) => void; disabled: boolean
}) {
  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <PickerButton mode="time" label={`${label}: ${value}`} disabled={disabled} text={value}
      value={new Date(`2026-01-01T${value}:00`)} onPick={date => onChange(localTime(date))} />
  </View>
}

/**
 * Android opens the system dialog. iOS has no dialog, so the picker sits in a bottom sheet
 * and the choice is kept only on Done.
 */
function PickerButton({ mode, label, text, value, disabled, onPick }: {
  mode: 'date' | 'time'; label: string; text: string; value: Date; disabled: boolean; onPick: (date: Date) => void
}) {
  const [draft, setDraft] = useState<Date | null>(null)
  function open() {
    if (Platform.OS === 'ios') { setDraft(value); return }
    DateTimePickerAndroid.open({
      mode, value, is24Hour: true,
      onChange: (event, date) => { if (event.type === 'set' && date) onPick(date) },
    })
  }
  return <>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} disabled={disabled} style={styles.input} onPress={open}>
      <Text style={styles.text}>{text}</Text>
    </TouchableOpacity>
    {Platform.OS === 'ios' && <Modal visible={!!draft} transparent animationType="slide" onRequestClose={() => setDraft(null)}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <TouchableOpacity accessibilityRole="button" onPress={() => setDraft(null)}><Text style={styles.cancel}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={() => { if (draft) onPick(draft); setDraft(null) }}><Text style={styles.link}>Done</Text></TouchableOpacity>
          </View>
          {draft && <DateTimePicker mode={mode} value={draft} display={mode === 'date' ? 'inline' : 'spinner'} themeVariant="dark"
            locale={mode === 'time' ? 'en_GB' : undefined} onChange={(_, date) => { if (date) setDraft(date) }} />}
        </View>
      </View>
    </Modal>}
  </>
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { backgroundColor: '#242424', borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 32, paddingHorizontal: 12 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingTop: 8 },
  cancel: { color: '#aaa', fontSize: 16, paddingVertical: 8 },
  field: { gap: 10 },
  label: { color: '#bbb', fontSize: 14 },
  text: { color: '#fff', fontSize: 15 },
  link: { color: '#3ECF8E', fontSize: 16, paddingVertical: 8 },
  input: { backgroundColor: '#242424', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#444' },
})
