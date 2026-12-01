import { CookieSettingsButton } from '@/components/consent/CookieConsent'
import { Download } from 'lucide-react'

const buttonStyle = {
  background: 'var(--bg-surface-hover)',
  border: '1px solid var(--border-subtle)',
  color: 'var(--text-secondary)',
}

export function DataExportCard() {
  return (
    <div
      className="px-5 py-5 rounded-xl flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-6"
      style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
    >
      <div>
        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          Export your data
        </p>
        <p className="text-xs mt-1.5 leading-relaxed max-w-sm" style={{ color: 'var(--text-tertiary)' }}>
          JSON includes your tasks, projects, reflections, Clarity sessions, contexts, preferences and
          AI assistant history; connection tokens are never included. CSV contains your tasks only.
        </p>
      </div>
      <div className="shrink-0 flex flex-col gap-2">
        <a
          href="/api/export?format=json"
          download
          className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
          style={buttonStyle}
        >
          <Download className="w-4 h-4" />
          Download JSON
        </a>
        <a
          href="/api/export?format=csv"
          download
          className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
          style={buttonStyle}
        >
          <Download className="w-4 h-4" />
          Download CSV (tasks)
        </a>
        <CookieSettingsButton className="text-xs underline self-start sm:self-end" />
      </div>
    </div>
  )
}
