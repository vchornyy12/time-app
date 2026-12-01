import Link from 'next/link'
import { CookieSettingsButton } from '@/components/consent/CookieConsent'
import { CONTROLLER, PRIVACY_EMAIL } from '@/lib/legal/controller'
import {
  Zap, Brain, Target, Lock, ShieldCheck, Database, Globe,
  BookOpen, Sparkles, CalendarCheck, Layers,
  Calendar, Lightbulb, CheckCircle2, CheckCheck,
  Inbox, ChevronDown, Smartphone, Plug,
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import type { ElementType } from 'react'
import type { LandingStats } from '@/lib/stats'

const APK_URL = process.env.NEXT_PUBLIC_APK_URL

// ─── Card Decoration ───────────────────────────────────────────────────────

function GlowCard({
  children,
  className,
  glowColor = '#3ECF8E22',
}: {
  children: React.ReactNode
  className?: string
  glowColor?: string
}) {
  return (
    <div
      className={`landing-hover-lift relative group ${className ?? ''}`}
    >
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ boxShadow: `0 0 36px 6px ${glowColor}` }}
      />
      {children}
    </div>
  )
}

// ─── Header ────────────────────────────────────────────────────────────────

function LandingHeader() {
  return (
    <header
      className="sticky top-0 z-50 bg-[#181818]/90 backdrop-blur-md border-b border-white/10"
    >
      {/* Scroll progress bar */}
      <div
        className="landing-scroll-progress absolute top-0 left-0 right-0 h-[2px] bg-[#3ECF8E] origin-left"
        aria-hidden="true"
      />
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <Logo size="md" />
        <nav className="flex items-center gap-4">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center text-sm text-zinc-300 hover:text-zinc-100 transition-colors"
          >
            Sign in
          </Link>
          <div>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center text-sm px-4 py-1.5 rounded-full bg-[#3ECF8E] text-black font-medium hover:bg-[#34B27B] transition-colors"
            >
              Get started
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}

// ─── App Mockup ───────────────────────────────────────────────────────────────

function AppMockup() {
  const navItems = [
    { label: 'Inbox', count: 3 },
    { label: 'Next Actions', count: null },
    { label: 'Waiting For', count: null },
    { label: 'Projects', count: null },
  ]

  const tasks = [
    'Buy groceries for the week',
    'Draft Q2 proposal slides',
    'Call dentist to schedule',
    'Review team pull requests',
  ]

  return (
    <div
      className="rounded-xl border border-white/10 overflow-hidden bg-[#1c1c1c] text-sm select-none shadow-2xl"
      style={{ perspective: '800px' }}
    >
      {/* Top bar */}
      <div className="h-8 bg-[#141414] border-b border-white/10 flex items-center px-3 gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
      </div>

      {/* Body */}
      <div className="flex" style={{ minHeight: '220px' }}>
        {/* Sidebar */}
        <div className="w-44 shrink-0 border-r border-white/10 py-3 px-2 flex flex-col gap-0.5">
          {navItems.map((item) => (
            <div
              key={item.label}
              className={`flex items-center justify-between px-2 py-1.5 rounded-md ${
                item.label === 'Inbox' ? 'bg-white/8 text-zinc-100' : 'text-zinc-300'
              }`}
            >
              <span className="text-xs">{item.label}</span>
              {item.count !== null && (
                <span className="text-xs text-[#3ECF8E] font-medium">{item.count}</span>
              )}
            </div>
          ))}
        </div>

        {/* Main pane */}
        <div className="flex-1 flex flex-col">
          <div className="px-4 py-2.5 border-b border-white/10 flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-100">Inbox</span>
            <span className="text-xs text-[#3ECF8E] bg-[#3ECF8E]/10 px-1.5 py-0.5 rounded-full">3</span>
          </div>
          <div className="flex-1 px-4 py-2 flex flex-col gap-1.5">
            {tasks.map((task) => (
              <div
                key={task}
                className="flex items-center gap-2.5 py-1"
              >
                <span className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0" />
                <span className="text-xs text-zinc-200 truncate">{task}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Capture bar */}
      <div className="border-t border-white/10 px-4 py-2.5 flex items-center gap-2">
        <span className="text-xs text-zinc-300 flex-1">Capture anything...</span>
      </div>
    </div>
  )
}

// ─── Hero ────────────────────────────────────────────────────────────────────

function HeroSection() {
  const bullets = [
    'Guided processing wizard - every item gets a decision, not just a pile',
    'Works with Claude and ChatGPT - your assistant captures action items, you decide',
    'Context-based filtering - only see tasks you can do right now',
    'Built-in Weekly Review ritual - stay on top, every week',
    'Google Calendar sync - your schedule and your actions in one system',
  ]

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 lg:py-28">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left */}
        <div className="flex flex-col gap-6">
          <div>
            <span className="inline-flex items-center text-xs border border-white/10 text-zinc-100 rounded-full px-3 py-1">
              GTD task manager · Free public beta
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-zinc-100">
            Your mind is for having ideas,{' '}
            <span className="text-[#3ECF8E]">
              not holding them.
            </span>
          </h1>

          <p className="text-zinc-200 text-lg leading-relaxed">
            time24 is a free GTD task manager built strictly on David Allen&apos;s Getting Things
            Done method. Capture everything, decide what each item means, and let Claude or ChatGPT
            bring in action items from your email and meetings.
          </p>

          <ul className="flex flex-col gap-2">
            {bullets.map((b) => (
              <li
                key={b}
                className="flex items-start gap-2.5 text-sm text-zinc-300"
              >
                <CheckCircle2 size={16} className="text-[#3ECF8E] mt-0.5 shrink-0" />
                {b}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-lg">
              <Link
                href="/register"
                className="block px-6 py-2.5 rounded-lg bg-[#3ECF8E] text-black font-semibold text-sm hover:bg-[#34B27B] transition-colors"
              >
                Get started for free
              </Link>
            </div>
            <div>
              <Link
                href="/login"
                className="block px-6 py-2.5 rounded-lg border border-white/10 text-zinc-100 text-sm hover:bg-white/5 transition-colors"
              >
                Sign in →
              </Link>
            </div>
          </div>

          <p className="text-xs text-zinc-500">
            No credit card required.
          </p>
        </div>

        {/* Right - mockup (hidden on mobile, shown when 2-col grid has room) */}
        <div className="hidden lg:block">
          <AppMockup />
        </div>
      </div>
    </section>
  )
}

// ─── Stats Bar ────────────────────────────────────────────────────────────────

function formatStat(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return new Intl.NumberFormat().format(n)
}

function StatsBar({ stats }: { stats: LandingStats | null }) {
  // Real counts only; if they could not be loaded, show nothing rather than a made-up number
  if (!stats) return null
  const items = [
    { value: `${formatStat(stats.taskCount)}+`, label: 'Tasks Processed' },
    { value: '100%', label: 'Free during beta' },
  ]

  return (
    <div className="border-y border-white/10 bg-[#1c1c1c] py-6">
      <div>
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap justify-center gap-10 md:gap-20">
          {items.map(({ value, label }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className="text-3xl font-bold text-zinc-100">{value}</span>
              <span className="text-xs text-zinc-400 uppercase tracking-widest">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Pain Points ─────────────────────────────────────────────────────────────

const painPoints = [
  {
    icon: Inbox,
    title: 'The overwhelmed inbox',
    description:
      'You dump tasks in, feel productive - then open the app and feel buried. Every item is a vague obligation, not a decision.',
  },
  {
    icon: Layers,
    title: 'The paralyzed list',
    description:
      '87 items, none obviously actionable. You scroll, feel anxious, close the app. Nothing actually gets done.',
  },
  {
    icon: Brain,
    title: 'The forgotten project',
    description:
      'No next action defined, so the project just sits there. Out of sight, out of mind - until it becomes urgent.',
  },
]

function PainPointSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="flex flex-col items-center gap-4 mb-12 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          Sound familiar?
        </span>
        <h2 className="text-3xl font-bold text-zinc-100">
          Most task apps let you collect. They don&apos;t help you <em>decide</em>.
        </h2>
        <p className="text-zinc-300 max-w-xl">
          You feel productive adding tasks. Then you open the app and feel overwhelmed. Nothing tells
          you what to do <em>next</em>.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {painPoints.map(({ icon: Icon, title, description }) => (
          <div key={title}>
            <GlowCard glowColor="#ef444422" className="h-full">
              <div className="p-6 rounded-xl border border-white/[0.06] bg-[#1a1a1a] flex flex-col gap-4 h-full">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <Icon size={20} className="text-red-400" />
                </div>
                <h3 className="font-semibold text-zinc-100">{title}</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{description}</p>
              </div>
            </GlowCard>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── GTD Workflow ─────────────────────────────────────────────────────────────

type WorkflowStep = {
  icon: ElementType
  step: string
  title: string
  description: string
}

const workflowSteps: WorkflowStep[] = [
  {
    icon: Inbox,
    step: '01',
    title: 'Capture',
    description: 'Get everything out of your head. Ideas, tasks, worries - into the inbox immediately.',
  },
  {
    icon: Brain,
    step: '02',
    title: 'Process',
    description: 'Make a decision on every item. Is it actionable? Delegate? Defer? Delete?',
  },
  {
    icon: Layers,
    step: '03',
    title: 'Organize',
    description: 'File it in the right place - Next Actions, Projects, Waiting For, Someday.',
  },
  {
    icon: Zap,
    step: '04',
    title: 'Do',
    description: 'Work from context-filtered lists. Always know the next physical action.',
  },
]

function GTDWorkflowSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="flex flex-col items-center gap-4 mb-12 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
          The GTD loop
        </span>
        <h2 className="text-3xl font-bold text-zinc-100">Four steps to a clear head</h2>
      </div>

      <div className="relative">
        {/* Connector line (desktop) */}
        <div className="hidden md:block absolute top-[56px] left-[12.5%] right-[12.5%] h-px bg-white/10 pointer-events-none" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {workflowSteps.map(({ icon: Icon, step, title, description }) => (
            <div key={step}>
              <div
                className="flex flex-col items-center text-center gap-3 p-5 rounded-xl border border-white/[0.06] bg-[#1a1a1a] cursor-default group"
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  {step}
                </span>
                <div className="w-14 h-14 rounded-full border border-white/10 bg-[#1c1c1c] flex items-center justify-center">
                  <Icon size={22} className="text-[#3ECF8E]" />
                </div>
                <p className="text-sm font-semibold text-zinc-100">{title}</p>
                <p className="text-xs text-zinc-400 leading-relaxed opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Features ────────────────────────────────────────────────────────────────

const featuresRow1 = [
  {
    icon: Zap,
    title: 'Quick Capture',
    description:
      'Brain-dump anything instantly - text, notes, or file attachments. The capture bar sits at the bottom of every screen, so everything lands in your Inbox. Nothing gets lost.',
  },
  {
    icon: Brain,
    title: 'Smart Processing Wizard',
    description:
      'Five guided questions turn every item into a next action, a project, a calendar entry, something to wait for, or reference. No more undifferentiated piles.',
  },
  {
    icon: Target,
    title: 'Next Actions + Context Filtering',
    description:
      'Filter by @home, @office, @computer, @errands, and more. Only see what you can actually do right now - zero cognitive overhead.',
  },
]

const featuresRow2 = [
  {
    icon: CalendarCheck,
    title: 'Weekly Review Ritual',
    description:
      '7-step guided review. Clear your head, update your lists, reconnect with your goals. Keeps your system trusted and alive.',
  },
  {
    icon: Layers,
    title: 'Projects with Rough Plans',
    description:
      'Multi-step outcomes with drag-and-drop ordered steps. Always know the next physical action. Never let a project go dark.',
  },
  {
    icon: Calendar,
    title: 'Google Calendar Sync',
    description:
      'Time-specific commitments auto-sync to Google Calendar. Two systems, zero duplication - your schedule and your actions unified.',
  },
]

function FeatureCard({ icon: Icon, title, description }: { icon: ElementType; title: string; description: string }) {
  return (
    <GlowCard className="h-full">
      <div className="p-6 rounded-xl border border-white/10 bg-[#1c1c1c] flex flex-col gap-4 h-full">
        <div className="w-10 h-10 rounded-lg bg-[#3ECF8E]/10 flex items-center justify-center">
          <Icon size={20} className="text-[#3ECF8E]" />
        </div>
        <h3 className="font-semibold text-zinc-100">{title}</h3>
        <p className="text-sm text-zinc-200 leading-relaxed">{description}</p>
      </div>
    </GlowCard>
  )
}

function FeaturesSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="flex flex-col items-center gap-4 mb-12 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
          How it works
        </span>
        <h2 className="text-3xl font-bold text-zinc-100">Built on the GTD methodology</h2>
        <p className="text-zinc-300 max-w-xl">
          David Allen&apos;s system distilled into a focused app. No fluff, no bloat - just the
          workflow that clears your head.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <div className="grid md:grid-cols-3 gap-6">
          {featuresRow1.map((f) => (
            <div key={f.title}>
              <FeatureCard {...f} />
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {featuresRow2.map((f) => (
            <div key={f.title}>
              <FeatureCard {...f} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── AI Assistants (MCP) ─────────────────────────────────────────────────────

const MCP_URL = 'https://time24.pro/api/mcp'

const assistantRules = [
  {
    title: 'Captures, never decides',
    description:
      'Your assistant can add items to your Inbox and read your lists. It cannot complete, move or delete a task - it can only propose a change, and you approve or dismiss it.',
  },
  {
    title: 'Every item traceable',
    description:
      'Each capture keeps a link and a short quote from the email, meeting or message it came from. The same message captured twice lands once.',
  },
  {
    title: 'You can see what it did',
    description:
      'Settings shows when your assistant last connected and how many items it captured in the last 7 days.',
  },
]

function AIAssistantSection() {
  return (
    <section
      id="ai-assistants"
      aria-labelledby="ai-assistants-title"
      className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10"
    >
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-16 items-start">
        <div className="flex flex-col gap-5">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
            Works with Claude and ChatGPT
          </span>
          <h2 id="ai-assistants-title" className="text-3xl font-bold text-zinc-100">
            Your assistant collects. You decide.
          </h2>
          <p className="text-zinc-300 leading-relaxed">
            Connect time24 to Claude or ChatGPT through MCP. Your assistant reads the sources you
            already gave it - email, meeting notes, chats, tickets - and puts every commitment it
            finds into your time24 Inbox. Nothing skips processing: each item still goes through
            the same GTD questions as everything you capture yourself.
          </p>
          <dl className="flex flex-col gap-4 mt-2">
            {assistantRules.map(({ title, description }) => (
              <div key={title} className="border-l-2 border-[#3ECF8E]/40 pl-4">
                <dt className="text-sm font-semibold text-zinc-100">{title}</dt>
                <dd className="text-sm text-zinc-300 leading-relaxed mt-1">{description}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#1c1c1c] p-5 sm:p-6 flex flex-col gap-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <Plug size={16} className="text-[#3ECF8E]" aria-hidden="true" />
            Set up in a minute
          </p>
          <ol className="flex flex-col gap-3 text-sm text-zinc-300 list-decimal pl-5 leading-relaxed">
            <li>In Claude or ChatGPT, add a custom connector named &ldquo;time24&rdquo;.</li>
            <li>
              Paste the connector URL:
              <code className="mt-2 block w-full overflow-x-auto rounded-md border border-white/10 bg-[#141414] px-3 py-2 font-mono text-xs text-zinc-100 select-all">
                {MCP_URL}
              </code>
            </li>
            <li>Sign in to time24 and allow access. OAuth - no API keys to copy.</li>
          </ol>
          <p className="text-xs text-zinc-400 leading-relaxed">
            On team plans an admin may need to allow custom connectors first. The same steps are in
            Settings after you sign up.
          </p>
          <Link
            href="/register"
            className="self-start inline-flex min-h-11 items-center text-sm text-[#3ECF8E] hover:text-[#34B27B] transition-colors font-medium"
          >
            Create a free account →
          </Link>
        </div>
      </div>
    </section>
  )
}

// ─── Differentiators ─────────────────────────────────────────────────────────

function DifferentiatorsSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="flex flex-col items-center gap-4 mb-12 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
          Only in time24
        </span>
        <h2 className="text-3xl font-bold text-zinc-100">
          Features you won&apos;t find anywhere else
        </h2>
        <p className="text-zinc-300 max-w-xl">
          Two capabilities built for the moments when a todo list isn&apos;t enough.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Clarity Protocol */}
        <div>
          <div
            className="relative p-5 sm:p-8 rounded-xl border border-[#3ECF8E]/20 bg-[#1c1c1c] flex flex-col gap-5 h-full group overflow-hidden"
          >
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at 20% 20%, #3ECF8E10 0%, transparent 65%)',
              }}
            />
            <div className="w-12 h-12 rounded-xl bg-[#3ECF8E]/10 flex items-center justify-center">
              <Lightbulb size={24} className="text-[#3ECF8E]" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-zinc-100 mb-1">Clarity Protocol</h3>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
                Worry → Action
              </p>
            </div>
            <p className="text-zinc-200 leading-relaxed">
              Stuck? Anxious? The Clarity Protocol uses the Willis Carrier formula - a structured
              4-step wizard that converts worry into a concrete next action. Define the worst case,
              accept it, then improve on it. Turn paralysis into momentum.
            </p>
            <Link
              href="/register"
              className="self-start inline-flex min-h-11 items-center text-sm text-[#3ECF8E] hover:text-[#34B27B] transition-colors font-medium"
            >
              Try it free →
            </Link>
          </div>
        </div>

        {/* Success Diary */}
        <div>
          <div
            className="relative p-5 sm:p-8 rounded-xl border border-[#3ECF8E]/20 bg-[#1c1c1c] flex flex-col gap-5 h-full group overflow-hidden"
          >
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at 80% 20%, #3ECF8E10 0%, transparent 65%)',
              }}
            />
            <div className="w-12 h-12 rounded-xl bg-[#3ECF8E]/10 flex items-center justify-center">
              <BookOpen size={24} className="text-[#3ECF8E]" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-zinc-100 mb-1">Success Diary</h3>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
                Daily wins + reflection
              </p>
            </div>
            <p className="text-zinc-200 leading-relaxed">
              Every completed task is captured in your daily log. Add reflections. See your wins.
              Stop feeling like you&apos;re doing nothing - because you&apos;re not. Your logbook
              builds a record of what you&apos;ve actually accomplished.
            </p>
            <Link
              href="/register"
              className="self-start inline-flex min-h-11 items-center text-sm text-[#3ECF8E] hover:text-[#34B27B] transition-colors font-medium"
            >
              Start your diary →
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Comparison Table ─────────────────────────────────────────────────────────

type ComparisonRow = {
  feature: string
  time24: boolean | string
  todoist: boolean | string
  things3: boolean | string
}

const comparisonRows: ComparisonRow[] = [
  { feature: 'Claude and ChatGPT connector (MCP)', time24: true, todoist: '✓ (Pro)', things3: false },
  { feature: 'Strict GTD Workflow (Capture → Process → Organize → Do)', time24: true, todoist: 'Partial', things3: 'Partial' },
  { feature: '5-Step Processing Wizard', time24: true, todoist: false, things3: false },
  { feature: 'Clarity Protocol (Worry → Action)', time24: true, todoist: false, things3: false },
  { feature: 'Success Diary / Logbook', time24: true, todoist: false, things3: false },
  { feature: 'Google Calendar Sync', time24: true, todoist: true, things3: false },
  { feature: 'Price', time24: 'Free during beta', todoist: 'Free plan; Pro $5/mo yearly', things3: '$49.99 Mac, $9.99 iPhone, one-time' },
  { feature: 'Platforms', time24: 'Web, Android (early access)', todoist: 'All major platforms', things3: 'Apple devices only' },
]

function CellValue({ value }: { value: boolean | string }) {
  if (value === true) return <span className="text-[#3ECF8E]">✓</span>
  if (value === false) return <span className="text-zinc-600">✗</span>
  return <span className="text-zinc-200">{value}</span>
}

function ComparisonTable() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="flex flex-col items-center gap-4 mb-12 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
          How we compare
        </span>
        <h2 className="text-3xl font-bold text-zinc-100">Built for GTD. Not adapted for it.</h2>
      </div>

      <p className="text-center text-xs text-zinc-400 -mt-8 mb-8">
        Competitor details checked December 2026. Full comparisons:{' '}
        <Link href="/compare/todoist" className="underline hover:text-zinc-200">time24 vs Todoist</Link>,{' '}
        <Link href="/compare/things" className="underline hover:text-zinc-200">time24 vs Things</Link>.
      </p>
      <div>
        {/* Mobile: card list (time24 column only) */}
        <div className="sm:hidden flex flex-col divide-y divide-white/10 rounded-xl border border-white/10 overflow-hidden">
          <div className="px-4 py-2 bg-[#3ECF8E]/10 text-xs font-bold text-[#3ECF8E]">time24</div>
          {comparisonRows.map((row) => (
            <div key={row.feature} className="flex items-start justify-between gap-3 px-4 py-3 bg-[#1c1c1c]">
              <span className="text-xs text-zinc-300 leading-snug flex-1">{row.feature}</span>
              <span className="shrink-0 text-sm font-medium">
                <CellValue value={row.time24} />
              </span>
            </div>
          ))}
        </div>

        {/* Desktop: full comparison table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="text-left py-3 pr-6 text-zinc-400 font-normal" />
                <th className="text-center py-3 px-4 text-[#3ECF8E] font-bold">time24</th>
                <th className="text-center py-3 px-4 text-zinc-400 font-normal">Todoist</th>
                <th className="text-center py-3 px-4 text-zinc-400 font-normal">Things 3</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.feature} className="border-t border-white/10">
                  <td className="text-zinc-300 py-3 pr-6">{row.feature}</td>
                  <td className="text-center py-3 px-4 bg-[#3ECF8E]/[0.04]">
                    <CellValue value={row.time24} />
                  </td>
                  <td className="text-center py-3 px-4">
                    <CellValue value={row.todoist} />
                  </td>
                  <td className="text-center py-3 px-4">
                    <CellValue value={row.things3} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

// ─── Feature Checklist ───────────────────────────────────────────────────────

const featureChecklist = [
  'Inbox with quick capture + file attachments',
  '5-step GTD processing wizard',
  'Claude and ChatGPT connector (MCP)',
  'Next Actions with @context filtering',
  'Waiting For with delegation tracking',
  'Calendar with Google Calendar sync',
  'Someday / Maybe list',
  'Notes (reference material)',
  'Projects with rough plans + drag-and-drop',
  'Weekly Review flow (7 steps)',
  'Success Diary with daily reflections',
  'Clarity Protocol (worry → action)',
  'Analytics dashboard',
  'Global search (⌘K)',
  'Dark / light theme',
  'Export your data (JSON, CSV)',
]

function FeatureChecklistSection() {
  const half = Math.ceil(featureChecklist.length / 2)
  const col1 = featureChecklist.slice(0, half)
  const col2 = featureChecklist.slice(half)

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="flex flex-col items-center gap-4 mb-12 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
          Everything included
        </span>
        <h2 className="text-3xl font-bold text-zinc-100">Everything you need, already included.</h2>
        <p className="text-zinc-300 max-w-xl">
          No waitlists. No paid tiers. The full system is available to every user, right now.
        </p>
      </div>

      <div className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-x-12 gap-y-1">
        {[...col1, ...col2].map((item) => (
          <div key={item}>
            <div className="flex items-start gap-2.5 py-2">
              <CheckCheck size={16} className="text-[#3ECF8E] mt-0.5 shrink-0" />
              <span className="text-sm text-zinc-200">{item}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Roadmap teaser */}
      <div>
        <div className="mt-12 max-w-3xl mx-auto p-6 rounded-xl border border-white/[0.06] bg-[#1a1a1a] flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
            <Sparkles size={20} className="text-zinc-400" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-1">Next on the roadmap</p>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-zinc-300">AI Task De-chunker</h3>
              <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-400 border border-white/[0.06] rounded-full px-2.5 py-1">
                Coming soon
              </span>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Paste any complex project and let AI break it into concrete, ordered next actions
              instantly.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Trust Banner ────────────────────────────────────────────────────────────

const trustItems = [
  {
    icon: Lock,
    label: 'Your data, only yours',
    description: 'Your tasks are only ever visible to you - enforced at every layer of the system.',
  },
  {
    icon: ShieldCheck,
    label: 'Google or email sign-in',
    description: 'Sign in with Google, or with email and a password that is stored only as a secure hash.',
  },
  {
    icon: Database,
    label: 'Architecturally isolated',
    description: 'Row-level security in the database limits every request to your own account.',
  },
  {
    icon: Globe,
    label: 'Private by default',
    description: 'No ads, no selling data. Optional analytics only with your OK, and never on your task text.',
  },
]

function TrustBanner() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {trustItems.map(({ icon: Icon, label, description }) => (
          <div key={label}>
            <div className="flex flex-col gap-3">
              <div className="w-8 h-8 rounded-md bg-[#3ECF8E]/10 flex items-center justify-center">
                <Icon size={16} className="text-[#3ECF8E]" />
              </div>
              <p className="text-sm font-semibold text-zinc-100">{label}</p>
              <p className="text-xs text-zinc-300 leading-relaxed">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

type FAQItem = { q: string; a: string }

const faqs: FAQItem[] = [
  {
    q: 'How is this different from Todoist or Things 3?',
    a: "Most task apps are general-purpose lists. time24 enforces the GTD methodology at every step - your inbox requires processing before items become actions, every project needs a next action, and the Weekly Review keeps your whole system current. It's the difference between a notebook and a workflow.",
  },
  {
    q: 'What is GTD?',
    a: "Getting Things Done (GTD) is a productivity methodology by David Allen. The core idea: your brain is for having ideas, not storing them. You capture everything, process each item into a concrete next action or reference, and review regularly. time24 implements this as a structured app.",
  },
  {
    q: 'Is there a mobile app?',
    a: APK_URL
      ? 'time24 is fully mobile-responsive and works in any browser on iOS and Android. An early-access Android APK is available — scroll down to the Android section on this page to download it. iOS is coming soon.'
      : 'time24 is fully mobile-responsive and works in any browser on iOS and Android. A native iOS and Android app is currently in development — sign up to get notified when it launches.',
  },
  {
    q: 'Will there ever be a paid version?',
    a: "time24 is 100% free during public beta. If a paid tier is introduced, all current features will remain free. We'll give existing users plenty of notice and a generous grandfather window.",
  },
  {
    q: 'Is my data safe?',
    a: "Row-level security in the database limits every request to your own account, so this is enforced in the database itself, not only in application code. Integration tokens are stored encrypted. Sign in with Google, or with email and a password that is stored only as a secure hash. You can export everything as JSON or CSV, or delete your account, at any time in Settings.",
  },
  {
    q: 'Does time24 work with Claude or ChatGPT?',
    a: "Yes. Add time24 as a custom connector in Claude or ChatGPT with the URL https://time24.pro/api/mcp and sign in with OAuth - no API keys. Your assistant can capture action items from email, meetings and chats into your Inbox and read your lists. It cannot complete, move or delete tasks; it can only propose changes, and you approve or dismiss each one in time24.",
  },
]

function FAQSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div className="flex flex-col items-center gap-4 mb-12 text-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">FAQ</span>
        <h2 className="text-3xl font-bold text-zinc-100">Common questions</h2>
      </div>
      <div className="max-w-2xl mx-auto">
        {faqs.map((faq, i) => (
          <details key={faq.q} name="landing-faq" className="group border-b border-white/10">
            <summary id={`faq-question-${i}`} aria-controls={`faq-answer-${i}`}
              className="landing-faq-summary w-full flex items-center justify-between py-4 text-left cursor-pointer list-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3ECF8E]">
              <span className="text-sm font-medium text-zinc-100 group-open:text-[#3ECF8E]">{faq.q}</span>
              <ChevronDown size={16} aria-hidden="true" className="shrink-0 ml-4 text-zinc-400 transition-transform group-open:rotate-180" />
            </summary>
            <div id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-question-${i}`}>
              <p className="text-sm text-zinc-300 leading-relaxed pb-4">{faq.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}

// ─── Mobile App ──────────────────────────────────────────────────────────────

function MobileAppSection() {
  if (!APK_URL) return null

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div>
        <div className="relative max-w-2xl mx-auto rounded-2xl bg-[#1c1c1c] border border-white/10 px-5 py-10 sm:px-8 sm:py-12 flex flex-col items-center gap-6 text-center overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 130%, #3ECF8E14 0%, transparent 60%)' }}
          />
          <div className="relative z-10 w-14 h-14 rounded-2xl bg-[#3ECF8E]/10 flex items-center justify-center">
            <Smartphone size={28} className="text-[#3ECF8E]" />
          </div>
          <div className="relative z-10 flex flex-col gap-3">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#3ECF8E]">
              Android App · Early Access
            </span>
            <h2 className="text-3xl font-bold text-zinc-100">Take time24 with you</h2>
            <p className="text-zinc-300 max-w-md">
              The native Android app is in early access. Install the APK and try it before it
              hits the Play Store.
            </p>
          </div>
          <div className="relative z-10 flex flex-col items-center gap-3">
            <a
              href={APK_URL}
              download="time24.apk"
              aria-describedby="apk-install-hint"
              className="px-8 py-3 rounded-lg bg-[#3ECF8E] text-black font-semibold text-sm hover:bg-[#34B27B] transition-colors"
            >
              Download APK
            </a>
            <p id="apk-install-hint" className="text-xs text-zinc-500">
              Android 8.0+ · Enable &ldquo;Install from unknown sources&rdquo; in Settings
            </p>
          </div>
          <p className="relative z-10 text-xs text-zinc-600">iOS coming soon</p>
        </div>
      </div>
    </section>
  )
}

// ─── Final CTA ───────────────────────────────────────────────────────────────

function FinalCTASection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-20 border-t border-white/10">
      <div>
        <div className="relative rounded-2xl bg-[#1c1c1c] border border-white/10 px-5 py-10 sm:px-8 sm:py-14 flex flex-col items-center gap-6 text-center overflow-hidden">
          {/* Static background glow avoids continuous repainting. */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 50% 130%, #3ECF8E14 0%, transparent 60%)' }}
          />
          <h2 className="text-3xl sm:text-4xl font-bold text-zinc-100 relative z-10">
            Start clearing your head today.
          </h2>
          <p className="text-zinc-300 max-w-md relative z-10">
            Free. No credit card. Your data stays yours.
          </p>
          <div className="flex flex-wrap gap-3 justify-center relative z-10">
            <div className="rounded-lg">
              <Link
                href="/register"
                className="block px-8 py-3 rounded-lg bg-[#3ECF8E] text-black font-semibold text-sm hover:bg-[#34B27B] transition-colors"
              >
                Get started for free
              </Link>
            </div>
            <div>
              <Link
                href="/login"
                className="block px-8 py-3 rounded-lg border border-white/10 text-zinc-100 text-sm hover:bg-white/5 transition-colors"
              >
                Sign in →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Maker ───────────────────────────────────────────────────────────────────

function MakerSection() {
  return (
    <section id="about" className="max-w-3xl mx-auto px-6 py-12 sm:py-16 border-t border-white/10">
      <h2 className="text-2xl font-bold text-zinc-100 mb-4">Who makes time24</h2>
      <p className="text-zinc-300 leading-relaxed">
        I&apos;m Volodymyr Chornyi, a project manager with a technical background. My job is
        turning messy pain points into working solutions, and task apps kept leaving me with long
        lists and no decisions. So I built the GTD system I wanted, and I use time24 every day at
        work. It helped me, so I&apos;m sharing it. Questions and ideas are welcome.
      </p>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <a href="https://github.com/vchornyy12" target="_blank" rel="noopener noreferrer" className="text-[#3ECF8E] hover:underline">
          GitHub: vchornyy12
        </a>
        <a href={`mailto:${PRIVACY_EMAIL}`} className="text-[#3ECF8E] hover:underline">{PRIVACY_EMAIL}</a>
      </div>
    </section>
  )
}

// ─── Footer ──────────────────────────────────────────────────────────────────

function LandingFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4">
        <Logo size="sm" />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/guides/gtd" className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors">
            What is GTD
          </Link>
          <Link href="/guides/weekly-review" className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors">
            Weekly Review guide
          </Link>
          <Link href="/integrations/claude-chatgpt" className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors">
            Claude & ChatGPT
          </Link>
          <Link href="/compare/todoist" className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors">
            vs Todoist
          </Link>
          <Link href="/compare/things" className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors">
            vs Things
          </Link>
          <Link href="/privacy" className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors">
            Terms of Service
          </Link>
          <CookieSettingsButton className="inline-flex min-h-11 items-center text-xs text-zinc-300 hover:text-zinc-100 transition-colors" />
          <p className="text-xs text-zinc-300">
            &copy; {new Date().getFullYear()} {CONTROLLER.shortName}
          </p>
        </div>
      </div>
    </footer>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

// ─── Structured data ─────────────────────────────────────────────────────────

const MAKER = { '@type': 'Person', name: 'Volodymyr Chornyi', url: 'https://github.com/vchornyy12', jobTitle: 'Project manager' }

function StructuredData() {
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'time24',
      url: 'https://time24.pro',
      applicationCategory: 'ProductivityApplication',
      operatingSystem: 'Web, Android',
      description:
        'A Getting Things Done (GTD) task manager with a guided processing wizard, weekly review, Google Calendar sync, and a Claude and ChatGPT connector (MCP) for capturing action items.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: MAKER,
      publisher: { '@type': 'Organization', name: 'time24', url: 'https://time24.pro', logo: 'https://time24.pro/icon' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ]
  // JSON-LD is data, not script: CSP does not execute it. Escape "<" so text can't close the tag.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export function LandingPage({ stats }: { stats: LandingStats | null }) {
  return (
    <div
      className="min-h-screen bg-[#181818] text-zinc-100 overflow-x-clip"
      style={{ '--text-primary': '#f4f4f5' } as React.CSSProperties}
    >
      <StructuredData />
      <LandingHeader />
      <main>
        <HeroSection />
        <StatsBar stats={stats} />
        <PainPointSection />
        <GTDWorkflowSection />
        <FeaturesSection />
        <AIAssistantSection />
        <DifferentiatorsSection />
        <ComparisonTable />
        <FeatureChecklistSection />
        <TrustBanner />
        <FAQSection />
        <MakerSection />
        <MobileAppSection />
        <FinalCTASection />
      </main>
      <LandingFooter />
    </div>
  )
}
