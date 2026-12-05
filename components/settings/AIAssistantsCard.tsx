'use client'

import { useState } from 'react'
import { Check, Copy, Sparkles } from 'lucide-react'

interface AIAssistantsCardProps {
  connectorUrl: string
  lastActivityAt: string | null
  capturedLast7Days: number
}

const STEPS = {
  claude: [
    'Settings → Connectors → Add custom connector.',
    'Name it "time24", paste the URL. Leave the advanced fields empty.',
    'Click Connect, then sign in to time24 and allow access.',
  ],
  codex: [
    'Settings → Plugins → MCPs → Add → Add MCP server.',
    'Name "time24", type Streamable HTTP, paste the URL. Leave token and headers empty. Save.',
    'Restart Codex. When asked, sign in to time24 and allow access.',
  ],
  other: [
    'Any assistant that can add a remote MCP server works.',
    'Add a server with the URL above (Streamable HTTP, no API key).',
    'When asked, sign in to time24 and allow access.',
  ],
} as const

const TABS: { key: keyof typeof STEPS; label: string }[] = [
  { key: 'claude', label: 'Claude' },
  { key: 'codex', label: 'Codex' },
  { key: 'other', label: 'Other' },
]

const CAPTURE_PROMPT =
  'Check my email, chats and Jira from the last day. Capture every action item I own or someone is waiting on from me into my time24 Inbox.'

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard unavailable: the text stays selectable */ }
  }
  return (
    <button type="button" onClick={copy} className="btn-glass !w-auto shrink-0 !px-3 !py-2" aria-label={label}>
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
    </button>
  )
}

const stepTitle = 'text-xs font-medium'
const muted = { color: 'var(--text-tertiary)' }
const codeBox = {
  background: 'var(--bg-base, transparent)',
  border: '1px solid var(--border-subtle)',
  color: 'var(--text-secondary)',
}

export function AIAssistantsCard({ connectorUrl, lastActivityAt, capturedLast7Days }: AIAssistantsCardProps) {
  const [tab, setTab] = useState<keyof typeof STEPS>('claude')

  return (
    <div className="px-5 py-5 rounded-xl flex flex-col gap-4" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Sparkles className="w-4 h-4" aria-hidden="true" /> AI assistant
          </p>
          <p className="text-xs mt-1.5 leading-relaxed max-w-md" style={muted}>
            Your assistant reads your email, chats and tickets and puts action items into your Inbox.
            It cannot complete or delete anything: you process every item here.
          </p>
        </div>
        {lastActivityAt && (
          <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 whitespace-nowrap">Active</span>
        )}
      </div>

      <section className="flex flex-col gap-2">
        <p className={stepTitle} style={{ color: 'var(--text-primary)' }}>1. Connect time24</p>
        <div className="flex items-center gap-2">
          <code className="flex-1 min-w-0 truncate text-xs px-3 py-2 rounded-lg font-mono select-all" style={codeBox}>
            {connectorUrl}
          </code>
          <CopyButton text={connectorUrl} label="Copy connector URL" />
        </div>
        <div role="tablist" aria-label="Assistant" className="flex gap-1">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className="text-xs px-3 py-1 rounded-full transition-colors"
              style={tab === key ? { background: 'var(--border-subtle)', color: 'var(--text-primary)' } : muted}
            >
              {label}
            </button>
          ))}
        </div>
        <ol role="tabpanel" className="list-decimal pl-5 flex flex-col gap-1 text-xs leading-relaxed" style={muted}>
          {STEPS[tab].map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>

      <section className="flex flex-col gap-1">
        <p className={stepTitle} style={{ color: 'var(--text-primary)' }}>2. Connect your sources in the same assistant</p>
        <p className="text-xs leading-relaxed" style={muted}>
          Gmail, Slack, Jira, Google Chat, meeting notes: whatever you want it to read. time24 does not read them itself.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <p className={stepTitle} style={{ color: 'var(--text-primary)' }}>3. Ask it to collect</p>
        <div className="flex items-start gap-2">
          <p className="flex-1 text-xs px-3 py-2 rounded-lg leading-relaxed select-all" style={codeBox}>{CAPTURE_PROMPT}</p>
          <CopyButton text={CAPTURE_PROMPT} label="Copy prompt" />
        </div>
        <p className="text-xs leading-relaxed" style={muted}>
          Paste it in a chat, or make it a daily scheduled task so your Inbox fills up on its own.{' '}
          <a href="/integrations/claude-chatgpt" target="_blank" rel="noopener" className="underline underline-offset-2" style={{ color: 'var(--text-secondary)' }}>
            Full guide
          </a>
        </p>
      </section>

      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {lastActivityAt
          ? `${capturedLast7Days} item${capturedLast7Days === 1 ? '' : 's'} captured in the last 7 days · last activity ${new Date(lastActivityAt).toLocaleString()}`
          : 'No assistant has connected yet.'}
      </p>
    </div>
  )
}
