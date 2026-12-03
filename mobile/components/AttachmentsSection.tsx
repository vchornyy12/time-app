import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { getDocumentAsync } from 'expo-document-picker'
import { File } from 'expo-file-system'
import type { Attachment } from '../../lib/types'
import { MAX_ATTACHMENTS, MAX_FILE_SIZE, attachmentUrl, fetchAttachments, formatSize, removeAttachment, uploadAttachment } from '../lib/attachments'

/**
 * A task's files. Adding uses the Android system picker (photos and files),
 * which needs no app permission; files open through a short-lived private link.
 */
export function AttachmentsSection({ userId, taskId }: { userId: string; taskId: string }) {
  const [items, setItems] = useState<Attachment[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  useEffect(() => {
    let cancelled = false
    void fetchAttachments(userId, taskId).then(value => { if (!cancelled) setItems(value) })
      .catch(() => { if (!cancelled) setError('Could not load attachments.') })
    return () => { cancelled = true }
  }, [userId, taskId])

  async function work(label: string, action: () => Promise<void>) {
    setBusy(label); setError(null)
    try { await action() }
    catch (failure) { if (alive.current) setError(failure instanceof Error ? failure.message : 'Something went wrong. Please retry.') }
    finally { if (alive.current) setBusy(null) }
  }

  function add() {
    void work('Uploading…', async () => {
      const picked = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true, multiple: false })
      if (picked.canceled || !picked.assets?.length) return
      const asset = picked.assets[0]
      const file = new File(asset.uri)
      const size = asset.size ?? file.size ?? 0
      // Check before reading: a large video would otherwise be loaded into memory only to be refused.
      if (size > MAX_FILE_SIZE) throw new Error(`"${asset.name}" is larger than 10 MB.`)
      const bytes = await file.arrayBuffer()
      const next = await uploadAttachment(userId, taskId, items ?? [], {
        name: asset.name, type: asset.mimeType ?? 'application/octet-stream', size: size || bytes.byteLength, bytes,
      })
      if (alive.current) setItems(next)
    })
  }

  function open(attachment: Attachment) {
    void work('Opening…', async () => { await Linking.openURL(await attachmentUrl(attachment.path)) })
  }

  function remove(attachment: Attachment) {
    Alert.alert(`Delete "${attachment.name}"?`, 'The file is deleted for good.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        void work('Deleting…', async () => {
          const next = await removeAttachment(userId, taskId, attachment.path)
          if (alive.current) setItems(next)
        })
      } },
    ])
  }

  const full = (items?.length ?? 0) >= MAX_ATTACHMENTS
  return <View style={styles.section}>
    <Text style={styles.heading}>ATTACHMENTS{items?.length ? ` (${items.length})` : ''}</Text>
    {items === null && !error && <ActivityIndicator color="#3ECF8E" />}
    {items?.map(attachment => <View key={attachment.path} style={styles.item}>
      <TouchableOpacity accessibilityRole="link" accessibilityLabel={`Open ${attachment.name}`} style={styles.name} disabled={!!busy} onPress={() => open(attachment)}>
        <Text style={styles.link} numberOfLines={1}>{attachment.name}</Text>
        <Text style={styles.meta}>{formatSize(attachment.size)}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Delete ${attachment.name}`} disabled={!!busy} onPress={() => remove(attachment)}>
        <Text style={styles.delete}>Delete</Text>
      </TouchableOpacity>
    </View>)}
    {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    {items !== null && <TouchableOpacity accessibilityRole="button" disabled={!!busy || full} onPress={add} style={[styles.button, (!!busy || full) && styles.disabled]}>
      <Text style={styles.text}>{full ? `At most ${MAX_ATTACHMENTS} attachments` : 'Add photo or file'}</Text>
    </TouchableOpacity>}
    {busy && <Text style={styles.meta}>{busy}</Text>}
  </View>
}

const styles = StyleSheet.create({
  section: { gap: 10, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#333' },
  heading: { color: '#bbb', fontSize: 12, fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1 },
  text: { color: '#fff', fontSize: 15 },
  link: { color: '#3ECF8E', fontSize: 15 },
  meta: { color: '#999', fontSize: 13 },
  delete: { color: '#fca5a5', fontSize: 14, padding: 8 },
  error: { color: '#fca5a5', lineHeight: 21 },
  button: { backgroundColor: '#333', borderRadius: 10, padding: 14, alignItems: 'center' },
  disabled: { opacity: 0.5 },
})
