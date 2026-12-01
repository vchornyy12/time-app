import type { Metadata } from 'next'
import {
  A, Article, Breadcrumbs, Byline, Callout, Eyebrow, FaqList, H1, H2, JsonLd, Lead, P,
  RelatedLinks, SignupCta, Strong, Table, UL, articleLd, breadcrumbLd, faqLd, pageMetadata,
  type Crumb, type Faq,
} from '@/components/marketing/content'

const PATH = '/compare/todoist'
const TITLE = 'time24 vs Todoist: an honest GTD comparison (2026)'
const DESCRIPTION =
  'time24 or Todoist for Getting Things Done? Prices, platforms, GTD support, AI and where each app is stronger. Checked December 2026.'
const CHECKED = 'Competitor facts checked December 2026'

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION })

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'time24 vs Todoist', path: PATH },
]

const faqs: Faq[] = [
  {
    q: 'Is time24 a good Todoist alternative for GTD?',
    a: 'Yes, if you want an app that enforces the GTD workflow: a processing wizard for every Inbox item, dedicated Waiting For, Calendar and Someday/Maybe lists, and a guided 7-step weekly review. If you need team collaboration or polished native apps on every platform, Todoist is the stronger choice.',
  },
  {
    q: 'How much does Todoist cost compared with time24?',
    a: 'As checked on todoist.com/pricing in December 2026, Todoist has a free Beginner plan, Pro at $5 per month billed yearly ($7 billed monthly), and Business at $8 per user per month billed yearly ($10 billed monthly). time24 is free during its public beta.',
  },
  {
    q: 'Can I use Todoist and time24 with Claude or ChatGPT?',
    a: 'Both offer an MCP connection. Todoist lists an MCP server as part of its Pro plan automations. time24 has an MCP connector at https://time24.pro/api/mcp that lets Claude or ChatGPT capture items into your Inbox and read your lists, but never complete, move or delete tasks.',
  },
  {
    q: 'Does time24 have mobile apps like Todoist?',
    a: 'Not yet at the same level. time24 is a web app that works in mobile browsers, and an Android app is available as an early-access APK. There is no iOS app yet. Todoist has native apps for iPhone, iPad, Android, Apple Watch and Wear OS.',
  },
]

const rows = [
  ['Price', 'Free during public beta', 'Beginner free; Pro $5/mo yearly or $7/mo monthly; Business $8/user/mo yearly or $10 monthly'],
  ['Built for', 'Personal GTD practice', 'General task management for individuals and teams'],
  ['Inbox processing', 'Required 5-step GTD wizard for every item', 'Inbox you organise yourself; no GTD processing wizard listed'],
  ['GTD lists', 'Next Actions, Waiting For, Calendar, Someday/Maybe, Notes, Projects built in', 'Built yourself with projects and filter views'],
  ['Weekly review', 'Guided 7-step review', 'No guided weekly review listed'],
  ['Contexts', '@context filters on Next Actions', 'Filter views (3 on Beginner, 150 on Pro)'],
  ['Calendar', 'Google Calendar sync', '1 connected calendar on Beginner, 3 on Pro'],
  ['File attachments', 'Yes', '5 MB uploads on Beginner, 100 MB on Pro'],
  ['AI assistants', 'Claude and ChatGPT connector (MCP): capture and read, no edits', 'AI task capture (10 sessions/mo on Beginner, unlimited on Pro); MCP server in Pro automations (beta)'],
  ['Collaboration', 'No, personal only', 'Shared and team projects, team workspace on Business'],
  ['Platforms', 'Web; Android APK (early access); no iOS app yet', 'Windows, Mac, Linux, iPhone, iPad, Android, Apple Watch, Wear OS, browser and email add-ons'],
  ['Extras', 'Clarity Protocol, Success Diary', 'Reporting, automations (beta), shared templates on Business'],
]

export default function CompareTodoistPage() {
  return (
    <Article>
      <JsonLd
        data={[articleLd({ path: PATH, headline: TITLE, description: DESCRIPTION }), faqLd(faqs), breadcrumbLd(crumbs)]}
      />
      <Breadcrumbs crumbs={crumbs} />
      <Eyebrow>Comparison</Eyebrow>
      <H1>time24 vs Todoist</H1>
      <Byline checked={CHECKED} />
      <Lead>
        Choose time24 if you practise Getting Things Done on your own and want the app to enforce it:
        every Inbox item goes through a processing wizard, and a guided weekly review keeps your lists
        current. Choose Todoist if you need mature apps on every platform, many integrations, or shared
        projects with other people. time24 is free during its beta; Todoist has a free plan and paid
        plans from $5 per month billed yearly.
      </Lead>

      <Callout title="Disclosure">
        <P>
          This page is written by the maker of time24. We have tried to be fair and only state what we
          could check. Todoist facts come from its official{' '}
          <A href="https://www.todoist.com/pricing">pricing page</A> and{' '}
          <A href="https://www.todoist.com/downloads">downloads page</A>, checked on 1 December 2026.
          Prices and plans change, so check them before you decide.
        </P>
      </Callout>

      <H2 id="at-a-glance">How do time24 and Todoist compare at a glance?</H2>
      <Table caption="time24 compared with Todoist" head={['', 'time24', 'Todoist']} rows={rows} />

      <H2 id="todoist-strengths">Where is Todoist stronger?</H2>
      <UL>
        <li>
          <Strong>Mature apps everywhere.</Strong> Native apps for Windows, Mac, Linux, iPhone, iPad,
          Android, Apple Watch and Wear OS, plus browser and email add-ons. time24 is a web app with an
          early-access Android APK and no iOS app yet.
        </li>
        <li>
          <Strong>Collaboration.</Strong> Shared projects on every plan, and on Business a team
          workspace with roles, permissions and team activity reporting. time24 is for one person.
        </li>
        <li>
          <Strong>Integrations and automation.</Strong> Browser and email add-ons, task capture from
          email on Pro, and automations (in beta) on Pro. time24 connects to Google Calendar and to
          AI assistants, and little else so far.
        </li>
        <li>
          <Strong>Track record.</Strong> Todoist is an established product. time24 is in public beta,
          and you should expect rough edges and changes.
        </li>
      </UL>

      <H2 id="time24-strengths">Where is time24 stronger?</H2>
      <UL>
        <li>
          <Strong>GTD is the structure, not a setup you build.</Strong> In Todoist you can make GTD work
          with projects and filters, and many people do. In time24 the GTD lists exist from day
          one, and items reach them only after a decision.
        </li>
        <li>
          <Strong>Processing wizard.</Strong> Five questions for every Inbox item: actionable? under two
          minutes? yours to do? tied to a date? one step or a project? It ends with a concrete next
          action and its contexts. See the <A href="/guides/gtd">GTD guide</A> for why this matters.
        </li>
        <li>
          <Strong>Guided weekly review.</Strong> A seven-step flow from mind sweep to summary, described
          in our <A href="/guides/weekly-review">weekly review guide</A>.
        </li>
        <li>
          <Strong>An assistant that cannot change your lists.</Strong> The{' '}
          <A href="/integrations/claude-chatgpt">Claude and ChatGPT connector</A> captures items with a
          source link and quote, and can only propose changes that you approve.
        </li>
        <li>
          <Strong>Clarity Protocol and Success Diary.</Strong> A four-step wizard that turns a worry into
          a next action, and a daily log of what you finished with space for reflection.
        </li>
        <li>
          <Strong>Price.</Strong> Everything is free during the beta, with no project or upload tiers.
        </li>
      </UL>

      <H2 id="who-should-choose">Which one should you choose?</H2>
      <P>
        <Strong>Pick Todoist</Strong> if you share work with others, live on your phone, need an app on
        Linux, Windows or a watch, or rely on integrations with other tools.
      </P>
      <P>
        <Strong>Pick time24</Strong> if you work mostly from a computer, want strict GTD without
        building it yourself, and want an AI assistant to collect action items without letting it
        decide for you. You can try it alongside your current app: the connector lets Claude or ChatGPT
        fill the time24 Inbox while you get used to processing.
      </P>

      <H2 id="faq">Frequently asked questions</H2>
      <FaqList faqs={faqs} />

      <H2 id="sources">Sources</H2>
      <UL>
        <li>
          <A href="https://www.todoist.com/pricing">Todoist pricing</A>: plans, prices and limits, checked
          1 December 2026.
        </li>
        <li>
          <A href="https://www.todoist.com/downloads">Todoist downloads</A>: supported platforms, checked
          1 December 2026.
        </li>
      </UL>

      <SignupCta
        title="Try strict GTD for free"
        text="time24 is free during beta. Process your Inbox with the wizard and run your first guided weekly review."
      />

      <RelatedLinks
        links={[
          { href: '/compare/things', label: 'time24 vs Things 3', note: 'How time24 compares with the Apple-only task manager.' },
          { href: '/guides/gtd', label: 'What is GTD?', note: 'A practical guide to Getting Things Done.' },
          { href: '/guides/weekly-review', label: 'GTD weekly review', note: 'Checklist and the 7-step review in time24.' },
          { href: '/integrations/claude-chatgpt', label: 'Claude & ChatGPT connector', note: 'Set-up steps and example prompts.' },
        ]}
      />
    </Article>
  )
}
