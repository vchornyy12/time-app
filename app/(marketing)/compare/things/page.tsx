import type { Metadata } from 'next'
import {
  A, Article, Breadcrumbs, Byline, Callout, Eyebrow, FaqList, H1, H2, JsonLd, Lead, P,
  RelatedLinks, SignupCta, Strong, Table, UL, articleLd, breadcrumbLd, faqLd, pageMetadata,
  type Crumb, type Faq,
} from '@/components/marketing/content'

const PATH = '/compare/things'
const TITLE = 'time24 vs Things 3: an honest GTD comparison (2026)'
const DESCRIPTION =
  'time24 or Things 3 for Getting Things Done? Prices, platforms, GTD features, sync and where each app is stronger. Checked December 2026.'
const CHECKED = 'Competitor facts checked December 2026'

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION })

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'time24 vs Things 3', path: PATH },
]

const faqs: Faq[] = [
  {
    q: 'Is time24 a good Things 3 alternative?',
    a: 'It depends on your devices. If you use Windows, Linux or a Chromebook, or want strict GTD with a processing wizard and a guided weekly review, time24 is a good fit. If you live entirely on Apple devices and want polished native apps that work offline, Things 3 is hard to beat.',
  },
  {
    q: 'How much does Things 3 cost?',
    a: 'On the US App Store in December 2026, Things 3 costs $49.99 for Mac, $9.99 for iPhone (including Apple Watch) and $19.99 for iPad. Each is a one-time purchase, sync through Things Cloud is free, and there is a 15-day free trial for Mac. time24 is free during its public beta.',
  },
  {
    q: 'Does Things 3 work on Windows or Android?',
    a: 'No. Cultured Code lists Things for Mac, iPhone and Apple Watch, iPad and Apple Vision Pro only. time24 runs in any modern browser, and an early-access Android APK is available.',
  },
  {
    q: 'Does time24 work offline like Things?',
    a: 'No. time24 runs in the browser and needs an internet connection. Things stores your data on the device and keeps working offline, syncing when you reconnect.',
  },
]

const rows = [
  ['Price', 'Free during public beta', 'One-time: $49.99 Mac, $9.99 iPhone + Watch, $19.99 iPad (US App Store)'],
  ['Subscription', 'None', 'None; Things Cloud sync is free'],
  ['Platforms', 'Web (any OS); Android APK (early access); no iOS app yet', 'Mac, iPhone, Apple Watch, iPad, Apple Vision Pro'],
  ['Offline', 'No, needs a connection', 'Yes'],
  ['Inbox processing', 'Required 5-step GTD wizard for every item', 'Inbox you sort by hand'],
  ['GTD lists', 'Next Actions, Waiting For, Calendar, Someday/Maybe, Notes, Projects built in', 'Today, Upcoming, Anytime, Someday, Areas and Projects; other GTD lists via tags'],
  ['Weekly review', 'Guided 7-step review', 'No guided review listed'],
  ['Contexts', '@context filters on Next Actions', 'Tags with quick filtering'],
  ['Calendar', 'Google Calendar sync', 'Shows calendar events next to to-dos in Today and Upcoming'],
  ['AI assistants', 'Claude and ChatGPT connector (MCP)', 'Not listed; Shortcuts and a URL scheme for automation'],
  ['Collaboration', 'No, personal only', 'No shared projects listed'],
  ['Extras', 'Clarity Protocol, Success Diary, file attachments', 'Headings, checklists, repeaters, Quick Find, Mail to Things, widgets, Siri'],
]

export default function CompareThingsPage() {
  return (
    <Article>
      <JsonLd
        data={[articleLd({ path: PATH, headline: TITLE, description: DESCRIPTION }), faqLd(faqs), breadcrumbLd(crumbs)]}
      />
      <Breadcrumbs crumbs={crumbs} />
      <Eyebrow>Comparison</Eyebrow>
      <H1>time24 vs Things 3</H1>
      <Byline checked={CHECKED} />
      <Lead>
        Choose Things 3 if you use only Apple devices and want a beautifully designed, native task
        manager that works offline, for a one-time price. Choose time24 if you want the app to enforce
        Getting Things Done, with a processing wizard, built-in Waiting For and Calendar lists and a
        guided weekly review, or if you need it on Windows, Linux or Android. time24 is free during its
        beta; Things costs $49.99 on Mac plus separate iPhone and iPad apps.
      </Lead>

      <Callout title="Disclosure">
        <P>
          This page is written by the maker of time24. We have tried to be fair and only state what we
          could check. Things facts come from{' '}
          <A href="https://culturedcode.com/things/">Cultured Code&apos;s Things site</A>, its{' '}
          <A href="https://culturedcode.com/things/support/articles/2803586/">Things Cloud support page</A>{' '}
          and the US App Store listings, checked on 1 December 2026. Prices vary by country.
        </P>
      </Callout>

      <H2 id="at-a-glance">How do time24 and Things 3 compare at a glance?</H2>
      <Table caption="time24 compared with Things 3" head={['', 'time24', 'Things 3']} rows={rows} />

      <H2 id="things-strengths">Where is Things 3 stronger?</H2>
      <UL>
        <li>
          <Strong>Native Apple apps.</Strong> Things runs on Mac, iPhone, iPad, Apple Watch and Apple
          Vision Pro, with widgets, Siri and Shortcuts support. It has won the Apple Design Award twice.
          time24 has no iOS app yet.
        </li>
        <li>
          <Strong>Works offline.</Strong> Your to-dos are on the device, and Things Cloud syncs them
          when you are back online. time24 needs a connection.
        </li>
        <li>
          <Strong>Polish and speed.</Strong> Quick Find, keyboard shortcuts, headings and checklists
          inside projects, Markdown notes, and Mail to Things for forwarding emails as to-dos.
        </li>
        <li>
          <Strong>No subscription.</Strong> You pay once per platform and sync is free.
          time24 is free today but is a beta, and its future pricing is not set.
        </li>
        <li>
          <Strong>Maturity.</Strong> Things 3 has been refined for years. time24 is in public beta.
        </li>
      </UL>

      <H2 id="time24-strengths">Where is time24 stronger?</H2>
      <UL>
        <li>
          <Strong>Any computer, and Android.</Strong> time24 works in the browser on Windows, Linux,
          ChromeOS and Mac, with an early-access Android app. Things is Apple-only.
        </li>
        <li>
          <Strong>Strict GTD.</Strong> Things is flexible and leaves processing to you. time24 walks
          every Inbox item through the GTD questions and only then files it. Waiting For, with who owns
          each item and when it is due, is a list of its own. Read the <A href="/guides/gtd">GTD guide</A>{' '}
          for the reasoning.
        </li>
        <li>
          <Strong>Guided weekly review.</Strong> Seven steps from mind sweep to summary. See{' '}
          <A href="/guides/weekly-review">how the weekly review works</A>.
        </li>
        <li>
          <Strong>Google Calendar sync and file attachments.</Strong> Time-specific items sync to Google
          Calendar, and you can attach files to captured items.
        </li>
        <li>
          <Strong>Claude and ChatGPT.</Strong> The{' '}
          <A href="/integrations/claude-chatgpt">time24 connector</A> lets your assistant capture action
          items from email and meetings into your Inbox, with a source link and quote for each, without
          being able to change your lists.
        </li>
        <li>
          <Strong>Clarity Protocol and Success Diary.</Strong> A wizard that turns a worry into a next
          action, and a daily log of what you finished.
        </li>
      </UL>

      <H2 id="who-should-choose">Which one should you choose?</H2>
      <P>
        <Strong>Pick Things 3</Strong> if all your devices are Apple, you want to work offline, and you
        prefer a calm, flexible list app that lets you adapt GTD in your own way.
      </P>
      <P>
        <Strong>Pick time24</Strong> if you work on Windows, Linux or Android, want GTD enforced rather
        than suggested, or want an AI assistant to collect action items for you while you keep every
        decision.
      </P>

      <H2 id="faq">Frequently asked questions</H2>
      <FaqList faqs={faqs} />

      <H2 id="sources">Sources</H2>
      <UL>
        <li>
          <A href="https://culturedcode.com/things/">Things by Cultured Code</A>: platforms, free trial,
          Apple Design Awards, checked 1 December 2026.
        </li>
        <li>
          <A href="https://culturedcode.com/things/support/articles/2803586/">Syncing with Things Cloud</A>:
          free sync, devices, offline use, checked 1 December 2026.
        </li>
        <li>
          <A href="https://apps.apple.com/us/app/things-3/id904280696?mt=12">Things 3 for Mac</A>,{' '}
          <A href="https://apps.apple.com/us/app/things-3/id904237743">Things 3 for iPhone</A> and{' '}
          <A href="https://apps.apple.com/us/app/things-3-for-ipad/id904244226">Things 3 for iPad</A> on
          the US App Store: prices and feature lists, checked 1 December 2026.
        </li>
      </UL>

      <SignupCta
        title="Try strict GTD on any device"
        text="time24 runs in your browser and is free during beta. No credit card required."
      />

      <RelatedLinks
        links={[
          { href: '/compare/todoist', label: 'time24 vs Todoist', note: 'How time24 compares with the cross-platform task manager.' },
          { href: '/guides/gtd', label: 'What is GTD?', note: 'A practical guide to Getting Things Done.' },
          { href: '/guides/weekly-review', label: 'GTD weekly review', note: 'Checklist and the 7-step review in time24.' },
          { href: '/integrations/claude-chatgpt', label: 'Claude & ChatGPT connector', note: 'Set-up steps and example prompts.' },
        ]}
      />
    </Article>
  )
}
