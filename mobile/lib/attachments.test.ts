import { beforeEach, describe, expect, it, vi } from 'vitest'
const storage = { upload: vi.fn(), remove: vi.fn(), createSignedUrl: vi.fn() }
const update = vi.fn()
vi.mock('./supabase', () => ({
  supabase: {
    storage: { from: () => storage },
    from: () => ({ update: (value: unknown) => { update(value); const q = { eq: () => q, then: (r: (v: unknown) => void) => r(updateResult) }; return q } }),
  },
}))
let updateResult: { error: Error | null } = { error: null }
import { MAX_ATTACHMENTS, attachmentPath, formatSize, uploadAttachment } from './attachments'

const taskId = '11111111-1111-4111-8111-111111111111'
const file = (size = 100) => ({ name: 'photo.jpg', type: 'image/jpeg', size, bytes: new ArrayBuffer(size) })

describe('attachments', () => {
  beforeEach(() => { vi.clearAllMocks(); updateResult = { error: null }; storage.upload.mockResolvedValue({ error: null }); storage.remove.mockResolvedValue({ error: null }) })

  it('stores files in the user\'s own folder, in the web format', () => {
    expect(attachmentPath('u1', taskId, 'a/b\\c.pdf', 5)).toBe(`u1/${taskId}/5-a_b_c.pdf`)
  })

  it('appends the upload to the current list', async () => {
    const existing = { name: 'old.pdf', path: `u1/${taskId}/1-old.pdf`, type: 'application/pdf', size: 10 }
    const next = await uploadAttachment('u1', taskId, [existing], file())
    expect(next).toHaveLength(2)
    expect(next[0]).toEqual(existing)
    expect(storage.upload).toHaveBeenCalledWith(next[1].path, expect.any(ArrayBuffer), { contentType: 'image/jpeg', upsert: false })
  })

  it('refuses files over 10 MB and a full list before uploading', async () => {
    await expect(uploadAttachment('u1', taskId, [], file(10 * 1024 * 1024 + 1))).rejects.toThrow('larger than 10 MB')
    const full = Array.from({ length: MAX_ATTACHMENTS }, (_, i) => ({ name: `${i}`, path: `u1/${taskId}/${i}`, type: 'text/plain', size: 1 }))
    await expect(uploadAttachment('u1', taskId, full, file())).rejects.toThrow('at most')
    expect(storage.upload).not.toHaveBeenCalled()
  })

  it('removes the uploaded file when the task cannot be updated', async () => {
    updateResult = { error: new Error('conflict') }
    await expect(uploadAttachment('u1', taskId, [], file())).rejects.toThrow('conflict')
    expect(storage.remove).toHaveBeenCalledTimes(1)
  })

  it('formats sizes', () => {
    expect(formatSize(500)).toBe('500 B')
    expect(formatSize(2048)).toBe('2.0 KB')
    expect(formatSize(3 * 1024 * 1024)).toBe('3.0 MB')
  })
})
