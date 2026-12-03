import { supabase } from './supabase'
import type { Attachment } from '../../lib/types'
import { attachmentSchema, taskId as taskIdSchema } from '../../lib/validation/schemas'

// Same limits as the web app.
export const MAX_FILE_SIZE = 10 * 1024 * 1024
export const MAX_ATTACHMENTS = 20
const BUCKET = 'attachments'

export async function fetchAttachments(userId: string, taskId: string): Promise<Attachment[]> {
  taskIdSchema.parse(taskId)
  const { data, error } = await supabase.from('tasks').select('attachments').eq('id', taskId).eq('user_id', userId).single()
  if (error) throw error
  return (data?.attachments ?? []) as Attachment[]
}

/** A link to open a private file, valid for one hour, as on the web. */
export async function attachmentUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600)
  if (error || !data?.signedUrl) throw error ?? new Error('Unable to open this file.')
  return data.signedUrl
}

/** Storage path in the web's format: `<user>/<task>/<timestamp>-<name>`. Storage rules only allow your own folder. */
export function attachmentPath(userId: string, taskId: string, name: string, now = Date.now()) {
  return `${userId}/${taskId}/${now}-${name.replace(/[/\\]/g, '_')}`
}

/**
 * Uploads a file and adds it to the task. `current` is the list the screen shows,
 * so the new file is appended to it rather than replacing other attachments.
 */
export async function uploadAttachment(userId: string, taskId: string, current: Attachment[],
  file: { name: string; type: string; size: number; bytes: ArrayBuffer }): Promise<Attachment[]> {
  taskIdSchema.parse(taskId)
  if (file.size > MAX_FILE_SIZE) throw new Error(`"${file.name}" is larger than 10 MB.`)
  if (current.length >= MAX_ATTACHMENTS) throw new Error(`A task can have at most ${MAX_ATTACHMENTS} attachments.`)
  const attachment = attachmentSchema.parse({
    name: file.name, path: attachmentPath(userId, taskId, file.name), type: file.type || 'application/octet-stream', size: file.size,
  })
  const { error: uploadError } = await supabase.storage.from(BUCKET)
    .upload(attachment.path, file.bytes, { contentType: attachment.type, upsert: false })
  if (uploadError) throw uploadError
  const next = [...current, attachment]
  const { error } = await supabase.from('tasks').update({ attachments: next }).eq('id', taskId).eq('user_id', userId)
  if (error) {
    // Don't leave a file nobody can see.
    await supabase.storage.from(BUCKET).remove([attachment.path]).then(() => {}, () => {})
    throw error
  }
  return next
}

/** Removes the file and its entry, like the web's delete. Reads the task first so other entries are kept. */
export async function removeAttachment(userId: string, taskId: string, path: string): Promise<Attachment[]> {
  taskIdSchema.parse(taskId)
  if (!path.startsWith(`${userId}/`)) throw new Error('Unauthorized')
  const current = await fetchAttachments(userId, taskId)
  if (!current.some(attachment => attachment.path === path)) throw new Error('Attachment not found.')
  const { error: storageError } = await supabase.storage.from(BUCKET).remove([path])
  if (storageError) throw storageError
  const next = current.filter(attachment => attachment.path !== path)
  const { error } = await supabase.from('tasks').update({ attachments: next }).eq('id', taskId).eq('user_id', userId)
  if (error) throw error
  return next
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
