import { Alert, Linking, Text, type StyleProp, type TextStyle } from 'react-native'
import { splitLinks } from '../../lib/text/links'

/**
 * Text with any http(s) links in it shown as tappable links that open in the browser.
 * Tapping a link is handled by the link itself, so it doesn't also open the task row.
 */
export function LinkifiedText({ text, style, numberOfLines }: { text: string; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const parts = splitLinks(text)
  return <Text style={style} numberOfLines={numberOfLines}>
    {parts.map((part, i) => part.type === 'text'
      ? part.value
      : <Text key={i} accessibilityRole="link" style={linkStyle}
          onPress={() => { void Linking.openURL(part.href).catch(() => Alert.alert('Unable to open this link.')) }}>
          {part.value}
        </Text>)}
  </Text>
}

const linkStyle: TextStyle = { color: '#3ECF8E', textDecorationLine: 'underline' }
