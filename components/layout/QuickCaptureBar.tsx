'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { Check, SpinnerGap, Tray } from '@phosphor-icons/react'
import { Paperclip, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { captureTask } from '@/lib/actions/tasks'
import { updateTaskAttachments } from '@/lib/actions/attachments'
import { createClient } from '@/lib/supabase/client'
import { Toast } from '@/components/ui'
import { getFileIcon, formatFileSize } from '@/lib/utils/attachment-utils'
import type { Attachment } from '@/lib/types'
import { CAPTURE_EXAMPLES, looksLikePrompt } from '@/lib/utils/capture-hint'

interface PendingCapture {
  id: string
  title: string
  files: File[]
  saving: boolean
  error?: string
}

const MAX_CHARS = 500
const MAX_FILE_SIZE = 10 * 1024 * 1024

interface QuickCaptureBarProps {
  onFocusChange?: (focused: boolean) => void
}

export function QuickCaptureBar({ onFocusChange }: QuickCaptureBarProps) {
  const [value, setValue] = useState('')
  const [captures, setCaptures] = useState<PendingCapture[]>([])
  const inFlight = useRef(new Set<string>())
  const isPending = captures.some((capture) => capture.saving)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [stagedFiles, setStagedFiles] = useState<File[]>([])
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  // A concrete example in the placeholder shows that this box takes tasks, not prompts.
  const [exampleIndex, setExampleIndex] = useState(0)
  const [addedCount, setAddedCount] = useState(0)
  const addedTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const showPromptHint = looksLikePrompt(value)

  const charsLeft = MAX_CHARS - value.length
  const nearLimit = charsLeft <= 50
  const hasFiles = stagedFiles.length > 0

  function autoResize(el: HTMLTextAreaElement) {
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  useEffect(() => {
    if (value || isFocused) return
    const timer = setInterval(() => setExampleIndex((i) => (i + 1) % CAPTURE_EXAMPLES.length), 6000)
    return () => clearInterval(timer)
  }, [value, isFocused])

  useEffect(() => () => clearTimeout(addedTimer.current), [])

  // Reset height when value is cleared
  useEffect(() => {
    if (value === '' && inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
  }, [value])

  const addFiles = useCallback((files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => {
      if (f.size > MAX_FILE_SIZE) {
        setErrorMessage(`"${f.name}" exceeds 10 MB limit`)
        return false
      }
      return true
    })
    setStagedFiles((prev) => {
      const total = [...prev, ...valid].slice(0, 20)
      return total
    })
  }, [])

  const removeFile = useCallback((index: number) => {
    setStagedFiles((prev) => prev.filter((_, i) => i !== index))
  }, [])

  // Paste handler for screenshots
  useEffect(() => {
    function handlePaste(e: ClipboardEvent) {
      if (!barRef.current?.contains(document.activeElement)) return

      const items = e.clipboardData?.items
      if (!items) return

      const imageFiles: File[] = []
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            const ext = file.type.split('/')[1] || 'png'
            const FileConstructor = File as unknown as new (parts: BlobPart[], name: string, options?: FilePropertyBag) => File
            imageFiles.push(
              new FileConstructor([file], `screenshot-${Date.now()}.${ext}`, { type: file.type })
            )
          }
        }
      }

      if (imageFiles.length > 0) {
        e.preventDefault()
        addFiles(imageFiles)
      }
    }

    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
  }, [addFiles])

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleCapture()
    }
    if (e.key === 'Escape') {
      setValue('')
      setStagedFiles([])
      inputRef.current?.blur()
    }
  }

  async function saveCapture(capture: PendingCapture) {
    if (inFlight.current.has(capture.id)) return
    inFlight.current.add(capture.id)
    setCaptures((prev) => prev.map((item) => item.id === capture.id
      ? { ...item, saving: true, error: undefined } : item))
    let taskSaved = false
    try {
      const { id: taskId } = await captureTask(capture.title, capture.id)
      taskSaved = true
      if (capture.files.length > 0) {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) throw new Error('Please sign in again to upload attachments.')
        const attachments: Attachment[] = []
        // Bound upload concurrency; stable paths make a retry safe after a lost response.
        for (let offset = 0; offset < capture.files.length; offset += 3) {
          const results = await Promise.all(capture.files.slice(offset, offset + 3).map(async (file, i) => {
            const filePath = `${user.id}/${taskId}/${offset + i}-${file.name}`
            const { error } = await supabase.storage.from('attachments')
              .upload(filePath, file, { upsert: false })
            // A previous attempt may have uploaded this exact immutable file.
            const alreadyUploaded = error && (
              ['409', 'Duplicate', 'ResourceAlreadyExists', 'already_exists'].includes(String(error.statusCode)) ||
              (String(error.statusCode) === '400' && /already exists/i.test(error.message))
            )
            if (error && !alreadyUploaded) throw new Error(`Could not upload "${file.name}".`)
            return { name: file.name, path: filePath, type: file.type || 'application/octet-stream', size: file.size }
          }))
          attachments.push(...results)
        }
        await updateTaskAttachments(taskId, attachments)
      }
      setCaptures((prev) => prev.filter((item) => item.id !== capture.id))
      // Confirm where the text went, so it reads as a saved item and not a pending reply.
      setAddedCount((n) => n + 1)
      clearTimeout(addedTimer.current)
      addedTimer.current = setTimeout(() => setAddedCount(0), 4000)
    } catch {
      setCaptures((prev) => prev.map((item) => item.id === capture.id ? {
        ...item,
        saving: false,
        error: taskSaved
          ? 'Task saved. Attachments could not be saved. Retry to finish uploading.'
          : 'Could not confirm saving. Your capture is kept here. Retry safely.',
      } : item))
    } finally {
      inFlight.current.delete(capture.id)
    }
  }

  function handleCapture() {
    const trimmed = value.trim()
    if (!trimmed) return
    const capture: PendingCapture = {
      id: crypto.randomUUID(), title: trimmed, files: [...stagedFiles], saving: true,
    }
    // Keep each capture separately so a failed request never overwrites new input.
    setCaptures((prev) => [...prev, capture])
    setValue('')
    setStagedFiles([])
    requestAnimationFrame(() => inputRef.current?.focus())
    void saveCapture(capture)
  }

  const active = isFocused || dragOver

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 md:left-[248px] z-20 flex justify-center pointer-events-none pb-8 mb-14 md:mb-0">
        <div
          ref={barRef}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files)
          }}
          className={cn(
            'relative pointer-events-auto w-full max-w-2xl mx-4',
            'flex flex-col',
            'rounded-lg',
            'transition-all duration-200',
          )}
          style={{
            background: active ? 'var(--capture-bg-focus)' : 'var(--capture-bg)',
            border: `1px solid ${active ? 'var(--capture-border-focus)' : 'var(--capture-border)'}`,
            boxShadow: active ? 'var(--capture-shadow-focus)' : 'var(--capture-shadow)',
          }}
        >
          {captures.length > 0 && (
            <div className="px-5 pt-3 flex flex-col gap-2 max-h-40 overflow-y-auto" aria-live="polite">
              {captures.map((capture) => (
                <div key={capture.id} className="text-xs flex items-start gap-3" role={capture.error ? 'alert' : undefined}>
                  <div className="flex-1 min-w-0">
                    <p className="truncate" style={{ color: 'var(--text-secondary)' }}>{capture.title}</p>
                    <p style={{ color: 'var(--text-muted)' }}>
                      {capture.error ?? 'Adding to Inbox…'}
                      {capture.files.length > 0 && ` (${capture.files.length} attachments)`}
                    </p>
                  </div>
                  {!capture.saving && (
                    <button type="button" className="text-[#3ECF8E]" onClick={() => void saveCapture(capture)}>
                      Retry
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {addedCount > 0 && captures.length === 0 && (
            <div className="px-5 pt-3 flex items-center gap-2 text-xs" role="status" aria-live="polite">
              <Check size={14} weight="bold" className="text-[#3ECF8E] flex-shrink-0" />
              <span style={{ color: 'var(--text-secondary)' }}>
                {addedCount === 1 ? 'Added to Inbox' : `${addedCount} items added to Inbox`}
              </span>
              <Link href="/inbox" className="text-[#3ECF8E] hover:underline">Open Inbox</Link>
            </div>
          )}

          {/* Main input row */}
          <div className="flex items-start gap-3 px-5 py-3">
            {/* Names the destination, so the box reads as "add to a list", not "ask an AI". */}
            <span
              className="flex items-center gap-1.5 flex-shrink-0 px-2 py-0.5 rounded-md text-xs font-medium transition-colors duration-150"
              style={{
                background: 'var(--chip-bg)',
                border: '1px solid var(--chip-border)',
                color: active ? 'var(--text-secondary)' : 'var(--text-muted)',
              }}
            >
              {isPending
                ? <SpinnerGap size={14} weight="bold" className="text-[#3ECF8E] animate-spin" />
                : <Tray size={14} weight="regular" />}
              Inbox
            </span>

            <textarea
              ref={inputRef}
              rows={1}
              value={value}
              onChange={(e) => {
                setValue(e.target.value.slice(0, MAX_CHARS))
                autoResize(e.target)
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => { setIsFocused(true); onFocusChange?.(true) }}
              onBlur={() => { setIsFocused(false); onFocusChange?.(false) }}
              placeholder={`Add a task, e.g. "${CAPTURE_EXAMPLES[exampleIndex]}"`}
              className="flex-1 bg-transparent outline-none text-sm min-w-0 resize-none overflow-hidden leading-snug placeholder:text-zinc-500"
              style={{ color: 'var(--text-primary)', '--tw-placeholder-opacity': '1' } as React.CSSProperties}
              aria-label="Quick capture — press Enter to add to your Inbox, Shift+Enter for new line"
              aria-describedby={showPromptHint ? 'capture-prompt-hint' : undefined}
            />

            {/* Attach button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg transition-all duration-150 flex-shrink-0 mt-0.5"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Attach files"
              title="Attach files"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files)
                e.target.value = ''
              }}
            />

            {value.length > 0 && (
              <span
                className={cn(
                  'text-xs flex-shrink-0 tabular-nums transition-colors duration-150 mt-0.5',
                  nearLimit ? 'text-yellow-400' : ''
                )}
                style={!nearLimit ? { color: 'var(--text-muted)' } : undefined}
                aria-live="polite"
                aria-label={`${charsLeft} characters remaining`}
              >
                {charsLeft}
              </span>
            )}
          </div>

          {showPromptHint && (
            <p id="capture-prompt-hint" className="px-5 pb-3 text-xs" style={{ color: 'var(--text-muted)' }}>
              This saves as a task in your Inbox. No AI reads or answers it. Tip: start with a verb, e.g. &ldquo;Call Anna about the invoice&rdquo;.
            </p>
          )}

          {/* Staged files preview */}
          {hasFiles && (
            <div className="px-5 pb-3 flex flex-wrap gap-2">
              {stagedFiles.map((file, i) => (
                <div
                  key={`${file.name}-${i}`}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs max-w-[200px]"
                  style={{
                    background: 'var(--chip-bg)',
                    border: '1px solid var(--chip-border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span className="flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {getFileIcon(file.type)}
                  </span>
                  <span className="truncate">{file.name}</span>
                  <span className="flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {formatFileSize(file.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="flex-shrink-0 p-0.5 rounded transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Drop hint when dragging */}
          {dragOver && (
            <div className="px-5 pb-3">
              <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>Drop files to attach</p>
            </div>
          )}

          {/* Green underline accent */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[2px] rounded-b-lg transition-all duration-200"
            style={{
              background: active ? 'var(--accent)' : 'rgba(62, 207, 142, 0.35)',
            }}
          />
        </div>
      </div>

      {errorMessage && (
        <Toast
          message={errorMessage}
          onDismiss={() => setErrorMessage(null)}
        />
      )}
    </>
  )
}
