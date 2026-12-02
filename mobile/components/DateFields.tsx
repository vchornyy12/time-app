import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker'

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
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} disabled={disabled} style={styles.input}
      onPress={() => DateTimePickerAndroid.open({
        mode: 'date',
        value: value ? new Date(`${value}T12:00:00`) : new Date(),
        onChange: (event, date) => { if (event.type === 'set' && date) onChange(localDate(date)) },
      })}>
      <Text style={styles.text}>{value || 'Choose date'}</Text>
    </TouchableOpacity>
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
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} disabled={disabled} style={styles.input}
      onPress={() => DateTimePickerAndroid.open({
        mode: 'time',
        is24Hour: true,
        value: new Date(`2026-01-01T${value}:00`),
        onChange: (event, date) => { if (event.type === 'set' && date) onChange(localTime(date)) },
      })}>
      <Text style={styles.text}>{value}</Text>
    </TouchableOpacity>
  </View>
}

const styles = StyleSheet.create({
  field: { gap: 10 },
  label: { color: '#bbb', fontSize: 14 },
  text: { color: '#fff', fontSize: 15 },
  link: { color: '#3ECF8E', fontSize: 16, paddingVertical: 8 },
  input: { backgroundColor: '#242424', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#444' },
})
