import Link from 'next/link'
import Image from 'next/image'
import { CookieSettingsButton } from '@/components/consent/CookieConsent'
import { CONTROLLER, PRIVACY_EMAIL } from '@/lib/legal/controller'
import {
  Zap, Brain, Target, Lock, ShieldCheck, Database, Globe,
  CalendarCheck, Layers, Calendar, Inbox, ChevronDown, Plug,
} from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import type { ElementType, ReactNode } from 'react'
import type { LandingStats } from '@/lib/stats'

const APK_URL = process.env.NEXT_PUBLIC_APK_URL

// ─── Shared pieces ───────────────────────────────────────────────────────────
// Type scale: body 16px, secondary 14px, nothing below 14px except legal fine print.
// Sections are separated by space, not hairlines; one band (assistants) gets a surface.

const SECTION = 'max-w-6xl mx-auto px-6 py-16 sm:py-24'

const BTN_PRIMARY =
  'inline-flex min-h-11 items-center justify-center px-6 rounded-lg bg-[#3ECF8E] text-black font-semibold text-base hover:bg-[#34B27B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]'
const BTN_SECONDARY =
  'inline-flex min-h-11 items-center justify-center px-6 rounded-lg border border-white/15 text-stone-100 text-base hover:bg-white/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ECF8E]'

function SectionHeading({ id, title, lead }: { id?: string; title: ReactNode; lead?: ReactNode }) {
  return (
    <div className="max-w-2xl mb-10 sm:mb-12 flex flex-col gap-3">
      <h2 id={id} className="text-3xl sm:text-4xl font-bold leading-tight text-stone-100">{title}</h2>
      {lead && <p className="text-lg text-stone-300 leading-relaxed">{lead}</p>}
    </div>
  )
}

// ─── Header ────────────────────────────────────────────────────────────────

const HEADER_LINK = 'min-h-11 items-center whitespace-nowrap px-1.5 sm:px-2 text-sm sm:text-base text-stone-300 hover:text-stone-100 transition-colors'

function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 bg-[#181715]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
        <Logo size="md" />
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-4">
          <Link href="/guides/gtd" className={`hidden md:inline-flex ${HEADER_LINK}`}>Guides</Link>
          <Link href="/compare/todoist" className={`hidden md:inline-flex ${HEADER_LINK}`}>Compare</Link>
          <Link href="/integrations/claude-chatgpt" className={`inline-flex ${HEADER_LINK}`}>Connect AI</Link>
          <Link
            href="/login"
            className={`hidden min-[360px]:inline-flex ${HEADER_LINK}`}
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-10 items-center whitespace-nowrap px-3 sm:px-4 rounded-lg bg-[#3ECF8E] text-black font-semibold text-sm hover:bg-[#34B27B] transition-colors"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  )
}

// ─── Product shot ────────────────────────────────────────────────────────────
// Real screenshots of the app (dark theme, sample items on a test account), not a drawing.
// The processing dialog arrives once, after a beat, to show what happens to an Inbox item
// (CSS in globals.css; skipped entirely with reduced motion).

function ProductShot() {
  return (
    <figure className="relative pb-12 sm:pb-16">
      <Image
        src="/landing/inbox.webp"
        width={1424}
        height={910}
        sizes="(min-width: 1024px) 600px, 100vw"
        priority
        alt="The time24 Inbox with four captured items: Buy groceries for the week, Draft Q2 proposal slides, Call dentist to schedule, Review team pull requests."
        className="w-full h-auto rounded-xl border border-white/10"
      />
      <Image
        src="/landing/processing.webp"
        width={1024}
        height={536}
        sizes="(min-width: 1024px) 440px, 80vw"
        alt="Processing Draft Q2 proposal slides, step 1 of 5: Is this actionable? Yes or No."
        className="landing-process-in absolute bottom-0 right-0 w-[80%] sm:w-[74%] h-auto rounded-xl border border-white/15 shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
      />
      <figcaption className="sr-only">The Inbox and the first question of the processing wizard.</figcaption>
    </figure>
  )
}

// ─── Hero ────────────────────────────────────────────────────────────────────

// Exact below 1,000. Above it, round down so "1.2k+" never overstates the real count.
function formatStat(n: number): string {
  if (n >= 1000) return `${(Math.floor(n / 100) / 10).toString()}k+`
  return new Intl.NumberFormat('en-US').format(n)
}

function HeroSection({ stats }: { stats: LandingStats | null }) {
  return (
    <section className="max-w-6xl mx-auto px-6 pt-12 pb-4 sm:pt-16 sm:pb-8">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-14 items-center">
        <div className="flex flex-col gap-6">
          <p className="text-sm text-stone-400">GTD task manager · Free public beta</p>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.08] tracking-tight text-stone-100">
            Your mind is for having ideas, not holding them.
          </h1>

          <p className="text-lg text-stone-200 leading-relaxed">
            That&apos;s David Allen&apos;s rule, and time24 is built on his Getting Things Done
            method. Capture everything, decide what each item means, and let Claude or ChatGPT bring
            in action items from your email and meetings.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/register" className={BTN_PRIMARY}>Get started for free</Link>
            <Link href="/login" className={BTN_SECONDARY}>Sign in</Link>
          </div>

          <p className="text-sm text-stone-400">
            No credit card required.
            {stats && <> {formatStat(stats.taskCount)} tasks captured so far.</>}
          </p>
        </div>

        <ProductShot />
      </div>
    </section>
  )
}

// ─── Pain Points ─────────────────────────────────────────────────────────────

const painPoints = [
  {
    title: 'The overwhelmed inbox',
    description:
      'You dump tasks in and feel productive, then open the app and feel buried. Every item is a vague obligation, not a decision.',
  },
  {
    title: 'The paralyzed list',
    description:
      '87 items, none obviously actionable. You scroll, feel anxious and close the app.',
  },
  {
    title: 'The forgotten project',
    description:
      'No next action is defined, so the project sits there until it becomes urgent.',
  },
]

function PainPointSection() {
  return (
    <section className={SECTION}>
      <SectionHeading
        title={<>Most task apps let you collect. They don&apos;t help you <em>decide</em>.</>}
      />
      <div className="grid md:grid-cols-3 gap-8 md:gap-10">
        {painPoints.map(({ title, description }) => (
          <div key={title} className="flex flex-col gap-2">
            <h3 className="text-lg font-semibold text-stone-100">{title}</h3>
            <p className="text-base text-stone-300 leading-relaxed">{description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

// ─── GTD Workflow ─────────────────────────────────────────────────────────────

const workflowSteps: { icon: ElementType; step: string; title: string; description: string }[] = [
  { icon: Inbox, step: '1', title: 'Capture', description: 'Ideas, tasks and worries go into the Inbox the moment you have them.' },
  { icon: Brain, step: '2', title: 'Process', description: 'Decide what each item is: do it, delegate it, defer it or delete it.' },
  { icon: Layers, step: '3', title: 'Organize', description: 'File it in the right list: Next Actions, Projects, Waiting For, Someday.' },
  { icon: Zap, step: '4', title: 'Do', description: 'Work from lists filtered by where you are and what you have at hand.' },
]

function GTDWorkflowSection() {
  return (
    <section className={SECTION}>
      <SectionHeading title="Four steps to a clear head" />
      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {workflowSteps.map(({ icon: Icon, step, title, description }) => (
          <li key={step} className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-lg font-semibold text-stone-100">
              <span className="tabular-nums text-stone-400 font-medium">{step}.</span>
              {title}
              <Icon size={18} className="text-[#3ECF8E] shrink-0" aria-hidden="true" />
            </p>
            <p className="text-base text-stone-300 leading-relaxed">{description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

// ─── Features ────────────────────────────────────────────────────────────────

const features: { icon: ElementType; title: string; description: string }[] = [
  {
    icon: Zap,
    title: 'Quick capture',
    description:
      'Type it or attach a file. The capture bar is at the bottom of every screen, and everything lands in your Inbox.',
  },
  {
    icon: Brain,
    title: 'Processing wizard',
    description:
      'Five questions turn each item into a next action, a project, a calendar entry, something you wait for, or reference.',
  },
  {
    icon: Target,
    title: 'Next actions by context',
    description:
      'Filter by @home, @office, @computer, @errands or your own contexts, and see only what you can do where you are.',
  },
  {
    icon: CalendarCheck,
    title: 'Weekly review',
    description:
      'Seven guided steps: empty your head, go through every list, and choose what matters next week.',
  },
  {
    icon: Layers,
    title: 'Projects with a plan',
    description:
      'Each project keeps an ordered list of steps you can drag into place, and always shows its next action.',
  },
  {
    icon: Calendar,
    title: 'Google Calendar sync',
    description:
      'Items with a date and time go to your Google Calendar, so your schedule and your actions stay in step.',
  },
]

function FeaturesSection() {
  return (
    <section className={SECTION}>
      <SectionHeading
        title="Built on the GTD method"
        lead="David Allen's system as an app you use every day."
      />
      <dl className="grid md:grid-cols-2 gap-x-14 gap-y-8">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex gap-4">
            <Icon size={20} className="text-[#3ECF8E] shrink-0 mt-1" aria-hidden="true" />
            <div>
              <dt className="text-lg font-semibold text-stone-100">{title}</dt>
              <dd className="mt-1 text-base text-stone-300 leading-relaxed">{description}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}

// ─── AI Assistants (MCP) ─────────────────────────────────────────────────────

const MCP_URL = 'https://time24.pro/api/mcp'

const assistantRules = [
  {
    title: 'Captures, never decides',
    description:
      'Your assistant can add items to your Inbox and read your lists. It cannot complete, move or delete a task; it can only propose a change, and you approve or dismiss it.',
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
    <section id="ai-assistants" aria-labelledby="ai-assistants-title" className="bg-[#1d1b19] border-y border-white/[0.06]">
      <div className={`${SECTION} grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-16 items-start`}>
        <div className="flex flex-col gap-5">
          <h2 id="ai-assistants-title" className="text-3xl sm:text-4xl font-bold leading-tight text-stone-100">
            Your assistant collects. You decide.
          </h2>
          <p className="text-lg text-stone-300 leading-relaxed">
            Connect time24 to Claude or ChatGPT through MCP. Your assistant reads the sources you
            already gave it (email, meeting notes, chats, tickets) and puts every commitment it finds
            into your Inbox. Each item still goes through the same GTD questions as everything you
            capture yourself.
          </p>
          <dl className="flex flex-col gap-5 mt-2">
            {assistantRules.map(({ title, description }) => (
              <div key={title}>
                <dt className="text-base font-semibold text-stone-100">{title}</dt>
                <dd className="text-base text-stone-300 leading-relaxed mt-1">{description}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#181715] p-5 sm:p-7 flex flex-col gap-4">
          <p className="flex items-center gap-2 text-base font-semibold text-stone-100">
            <Plug size={18} className="text-[#3ECF8E]" aria-hidden="true" />
            Set up in a minute
          </p>
          <ol className="flex flex-col gap-3 text-base text-stone-300 list-decimal pl-5 leading-relaxed">
            <li>In Claude or ChatGPT, add a custom connector named &ldquo;time24&rdquo;.</li>
            <li>
              Paste the connector URL:
              <code className="mt-2 block w-full overflow-x-auto rounded-md border border-white/10 bg-[#141311] px-3 py-2 font-mono text-sm text-stone-100 select-all">
                {MCP_URL}
              </code>
            </li>
            <li>Sign in to time24 and allow access. It uses OAuth, so there are no API keys to copy.</li>
          </ol>
          <p className="text-sm text-stone-400 leading-relaxed">
            On team plans an admin may need to allow custom connectors first. The same steps are in
            Settings after you sign up.
          </p>
          <Link href="/register" className={`${BTN_SECONDARY} self-start`}>Create a free account</Link>
        </div>
      </div>
    </section>
  )
}

// ─── Differentiators ─────────────────────────────────────────────────────────

function DifferentiatorsSection() {
  return (
    <section className={SECTION}>
      <SectionHeading title="Two tools most task apps don't have" />
      <div className="grid md:grid-cols-2 gap-10 md:gap-14">
        <div className="flex flex-col gap-3">
          <h3 className="text-2xl font-bold text-stone-100">Clarity Protocol</h3>
          <p className="text-base font-medium text-[#3ECF8E]">From a worry to a next action</p>
          <p className="text-base text-stone-300 leading-relaxed">
            When a worry blocks you, a four-step wizard based on Willis Carrier&apos;s formula walks
            you through it: name the worst case, accept it, then decide the next action that
            improves on it.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-2xl font-bold text-stone-100">Success Diary</h3>
          <p className="text-base font-medium text-[#3ECF8E]">What you actually got done</p>
          <p className="text-base text-stone-300 leading-relaxed">
            Every task you complete goes into a daily log, where you can add a short reflection.
            Over the weeks it becomes a record of what you finished, not only what is left.
          </p>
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
  { feature: 'Strict GTD workflow (capture → process → organize → do)', time24: true, todoist: 'Partial', things3: 'Partial' },
  { feature: '5-step processing wizard', time24: true, todoist: false, things3: false },
  { feature: 'Clarity Protocol (worry → action)', time24: true, todoist: false, things3: false },
  { feature: 'Daily reflections (Success Diary)', time24: true, todoist: false, things3: 'Logbook only' },
  { feature: 'Google Calendar sync', time24: true, todoist: true, things3: false },
  { feature: 'Price', time24: 'Free during beta', todoist: 'Free plan; Pro $5/mo yearly', things3: '$49.99 Mac, $9.99 iPhone, one-time' },
  { feature: 'Platforms', time24: 'Web, Android (early access)', todoist: 'All major platforms', things3: 'Apple devices only' },
]

function CellValue({ value }: { value: boolean | string }) {
  if (value === true) return <span className="text-[#3ECF8E]" aria-label="Yes">✓</span>
  if (value === false) return <span className="text-stone-500" aria-label="No">✗</span>
  return <span className="text-stone-200">{value}</span>
}

function ComparisonTable() {
  return (
    <section className={SECTION}>
      <SectionHeading
        title="Built for GTD, not adapted for it"
        lead={
          <span className="text-base text-stone-400">
            Competitor details checked December 2026. Full comparisons:{' '}
            <Link href="/compare/todoist" className="underline hover:text-stone-200">time24 vs Todoist</Link>,{' '}
            <Link href="/compare/things" className="underline hover:text-stone-200">time24 vs Things</Link>.
          </span>
        }
      />
      {/* Mobile: time24 column only */}
      <div className="sm:hidden flex flex-col divide-y divide-white/10 rounded-xl border border-white/10 overflow-hidden">
        <div className="px-4 py-2 bg-[#3ECF8E]/10 text-sm font-bold text-[#3ECF8E]">time24</div>
        {comparisonRows.map((row) => (
          <div key={row.feature} className="flex items-start justify-between gap-3 px-4 py-3 bg-[#1d1b19]">
            <span className="text-sm text-stone-300 leading-snug flex-1">{row.feature}</span>
            <span className="shrink-0 text-sm font-medium"><CellValue value={row.time24} /></span>
          </div>
        ))}
      </div>
      {/* Desktop: full table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-base border-collapse">
          <thead>
            <tr>
              <th className="text-left py-3 pr-6 text-stone-400 font-normal"><span className="sr-only">Feature</span></th>
              <th className="text-center py-3 px-4 text-[#3ECF8E] font-bold">time24</th>
              <th className="text-center py-3 px-4 text-stone-400 font-normal">Todoist</th>
              <th className="text-center py-3 px-4 text-stone-400 font-normal">Things 3</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row.feature} className="border-t border-white/10">
                <td className="text-stone-300 py-3 pr-6">{row.feature}</td>
                <td className="text-center py-3 px-4 bg-[#3ECF8E]/[0.04]"><CellValue value={row.time24} /></td>
                <td className="text-center py-3 px-4"><CellValue value={row.todoist} /></td>
                <td className="text-center py-3 px-4"><CellValue value={row.things3} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

// ─── Also included ───────────────────────────────────────────────────────────
// Only what the sections above don't already cover.

const alsoIncluded = [
  'Waiting For with delegation tracking',
  'Someday / Maybe list',
  'Notes for reference material',
  'Analytics on what you capture and finish',
  'Global search (⌘K)',
  'Dark and light theme',
  'Export everything as JSON or CSV',
]

function FeatureChecklistSection() {
  return (
    <section className={SECTION}>
      <SectionHeading title="Also included" lead="Every feature is free for every account during the beta." />
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-3 text-base text-stone-200 list-disc pl-5 marker:text-stone-500">
        {alsoIncluded.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="mt-10 max-w-2xl text-base text-stone-400 leading-relaxed">
        <span className="text-stone-200 font-medium">Next on the roadmap (not built yet):</span> an
        AI task de-chunker. Paste a complex project and get it back as concrete, ordered next actions.
      </p>
    </section>
  )
}

// ─── Trust ───────────────────────────────────────────────────────────────────

const trustItems = [
  { icon: Lock, label: 'Your data, only yours', description: 'Your tasks are only ever visible to you, enforced at every layer of the system.' },
  { icon: ShieldCheck, label: 'Google or email sign-in', description: 'Sign in with Google, or with email and a password stored only as a secure hash.' },
  { icon: Database, label: 'Isolated in the database', description: 'Row-level security limits every request to your own account.' },
  { icon: Globe, label: 'Private by default', description: 'No ads, no selling data. Optional analytics only with your OK, and never on your task text.' },
]

function TrustBanner() {
  return (
    <section className={SECTION}>
      <SectionHeading title="Your data" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {trustItems.map(({ icon: Icon, label, description }) => (
          <div key={label} className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-base font-semibold text-stone-100">
              <Icon size={18} className="text-[#3ECF8E] shrink-0" aria-hidden="true" />
              {label}
            </p>
            <p className="text-sm text-stone-300 leading-relaxed">{description}</p>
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
    a: "Most task apps are general-purpose lists. time24 follows the GTD method at every step: your Inbox asks for a decision before items become actions, every project needs a next action, and the Weekly Review keeps the whole system current.",
  },
  {
    q: 'What is GTD?',
    a: "Getting Things Done (GTD) is a productivity method by David Allen. The core idea: your brain is for having ideas, not storing them. You capture everything, process each item into a concrete next action or reference, and review regularly. time24 implements this as an app.",
  },
  {
    q: 'Is there a mobile app?',
    a: APK_URL
      ? 'time24 works in any browser on iOS and Android. An early-access Android APK is available further down this page. iOS is coming later.'
      : 'time24 works in any browser on iOS and Android. A native app is in development.',
  },
  {
    q: 'Will there ever be a paid version?',
    a: "time24 is free during the public beta. If a paid tier is introduced, all current features will remain free, and existing users will get plenty of notice.",
  },
  {
    q: 'Is my data safe?',
    a: "Row-level security in the database limits every request to your own account, so this is enforced in the database itself, not only in application code. Integration tokens are stored encrypted. Sign in with Google, or with email and a password stored only as a secure hash. You can export everything as JSON or CSV, or delete your account, at any time in Settings.",
  },
  {
    q: 'Does time24 work with Claude or ChatGPT?',
    a: "Yes. Add time24 as a custom connector in Claude or ChatGPT with the URL https://time24.pro/api/mcp and sign in with OAuth, with no API keys. Your assistant can capture action items from email, meetings and chats into your Inbox and read your lists. It cannot complete, move or delete tasks; it can only propose changes, and you approve or dismiss each one in time24.",
  },
]

function FAQSection() {
  return (
    <section className={SECTION}>
      <SectionHeading title="Common questions" />
      <div className="max-w-3xl">
        {faqs.map((faq, i) => (
          <details key={faq.q} name="landing-faq" className="group border-b border-white/10">
            <summary id={`faq-question-${i}`} aria-controls={`faq-answer-${i}`}
              className="landing-faq-summary w-full flex items-center justify-between py-4 text-left cursor-pointer list-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3ECF8E]">
              <span className="text-base font-medium text-stone-100 group-open:text-[#3ECF8E]">{faq.q}</span>
              <ChevronDown size={18} aria-hidden="true" className="shrink-0 ml-4 text-stone-400 transition-transform group-open:rotate-180" />
            </summary>
            <div id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-question-${i}`}>
              <p className="text-base text-stone-300 leading-relaxed pb-5">{faq.a}</p>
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
    <section className={SECTION}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="max-w-xl flex flex-col gap-3">
          <h2 className="text-3xl sm:text-4xl font-bold leading-tight text-stone-100">Android app, early access</h2>
          <p className="text-lg text-stone-300 leading-relaxed">
            Install the APK and try the native app before it reaches the Play Store. iOS comes later.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <a href={APK_URL} download="time24.apk" aria-describedby="apk-install-hint" className={BTN_SECONDARY}>
            Download APK
          </a>
          <p id="apk-install-hint" className="text-sm text-stone-400">
            Android 8.0+. Allow &ldquo;Install from unknown sources&rdquo;.
          </p>
        </div>
      </div>
    </section>
  )
}

// ─── Final CTA ───────────────────────────────────────────────────────────────

function FinalCTASection() {
  return (
    <section className="max-w-6xl mx-auto px-6 pb-16 sm:pb-24">
      <div className="rounded-2xl bg-[#1d1b19] border border-white/10 px-6 py-10 sm:px-12 sm:py-14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl sm:text-4xl font-bold leading-tight text-stone-100">Empty your head today.</h2>
          <p className="text-lg text-stone-300">Free during the beta. No credit card.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/register" className={BTN_PRIMARY}>Get started for free</Link>
          <Link href="/login" className={BTN_SECONDARY}>Sign in</Link>
        </div>
      </div>
    </section>
  )
}

// ─── Maker ───────────────────────────────────────────────────────────────────

function MakerSection() {
  return (
    <section id="about" className="max-w-6xl mx-auto px-6 py-16 sm:py-24">
      <h2 className="text-3xl sm:text-4xl font-bold leading-tight text-stone-100 mb-5">Who makes time24</h2>
      <p className="max-w-3xl text-lg text-stone-300 leading-relaxed">
        I&apos;m Volodymyr Chornyi, a project manager with a technical background. My job is
        turning messy pain points into working solutions, and task apps kept leaving me with long
        lists and no decisions. So I built the GTD system I wanted, and I use time24 every day at
        work. It helped me, so I&apos;m sharing it. Questions and ideas are welcome.
      </p>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base">
        <a href="https://github.com/vchornyy12" target="_blank" rel="noopener noreferrer" className="text-[#3ECF8E] hover:underline">
          GitHub: vchornyy12
        </a>
        <a href={`mailto:${PRIVACY_EMAIL}`} className="text-[#3ECF8E] hover:underline">{PRIVACY_EMAIL}</a>
        <a href="https://buymeacoffee.com/vchornyy12" target="_blank" rel="noopener noreferrer" className="text-stone-300 hover:text-stone-100 hover:underline">
          Support time24 with a coffee
        </a>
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
          <Link href="/guides/gtd" className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors">
            What is GTD
          </Link>
          <Link href="/guides/weekly-review" className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors">
            Weekly Review guide
          </Link>
          <Link href="/integrations/claude-chatgpt" className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors">
            Claude & ChatGPT
          </Link>
          <Link href="/compare/todoist" className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors">
            vs Todoist
          </Link>
          <Link href="/compare/things" className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors">
            vs Things
          </Link>
          <Link href="/privacy" className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors">
            Terms of Service
          </Link>
          <CookieSettingsButton className="inline-flex min-h-11 items-center text-sm text-stone-300 hover:text-stone-100 transition-colors" />
          <p className="text-sm text-stone-300">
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
      className="min-h-screen bg-[#181715] text-stone-100 overflow-x-clip"
      style={{ '--text-primary': '#f5f5f4' } as React.CSSProperties}
    >
      <StructuredData />
      <LandingHeader />
      <main>
        <HeroSection stats={stats} />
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
