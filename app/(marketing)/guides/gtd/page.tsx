import type { Metadata } from 'next'
import {
  A, Article, Breadcrumbs, Byline, Callout, Eyebrow, H1, H2, H3, JsonLd, Lead, OL, P,
  RelatedLinks, SignupCta, Strong, Table, UL, articleLd, breadcrumbLd, pageMetadata, type Crumb,
} from '@/components/marketing/content'

const PATH = '/guides/gtd'
const TITLE = 'What is GTD (Getting Things Done)? A practical guide'
const DESCRIPTION =
  'GTD explained: capture, clarify, organize, reflect and engage, the processing questions, the lists you need, the 2-minute rule and how to run it in an app.'

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION })

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'What is GTD?', path: PATH },
]

const lists: [string, string, string][] = [
  ['Next Actions', 'Single visible steps you can do as soon as you have the time, grouped by context (@computer, @phone, @errands).', 'Next Actions, filtered by context'],
  ['Projects', 'Any outcome that needs more than one step. The list holds the outcome; each project should always have one next action.', 'Projects with ordered steps'],
  ['Waiting For', 'Things you delegated or expect from someone else, with who and since when.', 'Waiting For, with owner and due date'],
  ['Calendar', 'Only what must happen on a specific day or at a specific time. Not a wish list.', 'Calendar, synced to Google Calendar'],
  ['Someday/Maybe', 'Ideas and projects you might do later but are not committing to now.', 'Someday/Maybe, with a review date'],
  ['Reference', 'Information you may need later but that requires no action.', 'Notes, with file attachments'],
]

export default function GtdGuidePage() {
  return (
    <Article>
      <JsonLd data={[articleLd({ path: PATH, headline: TITLE, description: DESCRIPTION }), breadcrumbLd(crumbs)]} />
      <Breadcrumbs crumbs={crumbs} />
      <Eyebrow>Guide</Eyebrow>
      <H1>What is GTD (Getting Things Done)?</H1>
      <Byline />
      <Lead>
        Getting Things Done (GTD) is a personal productivity method created by David Allen and
        described in his 2001 book of the same name. It works in five steps: capture everything that
        has your attention, clarify what each item means, organize the results into a few trusted
        lists, reflect on those lists every week, and engage by choosing what to do next. The goal is
        a clear head, because nothing important lives only in your memory.
      </Lead>

      <P>
        This guide is a practical summary for people who want to start, not a replacement for the
        book. If GTD clicks for you, read Allen&apos;s original; it explains the reasoning far better
        than any summary can. Each section below also notes how{' '}
        <A href="/">time24</A>, a free GTD app, handles that step, so you can see what the method
        looks like in software.
      </P>

      <H2 id="why">Why does GTD work?</H2>
      <P>
        Your mind is a poor storage system. It reminds you to buy batteries while you are in the
        shower and forgets while you are in the shop. Every open loop, from &ldquo;reply to
        Anna&rdquo; to &ldquo;think about a new job&rdquo;, takes a little attention until it is
        either finished or written down somewhere you trust. GTD gives each of those loops a place and
        a defined next step, so your attention is free for the work in front of you.
      </P>
      <P>
        The second idea is that most tasks stall because they are not really tasks. &ldquo;Mum&apos;s
        birthday&rdquo; is not something you can do. &ldquo;Call Dad to agree on a present&rdquo; is.
        GTD forces that translation once, when you process an item, instead of every time you look at
        your list.
      </P>

      <H2 id="five-steps">What are the five steps of GTD?</H2>

      <H3>1. Capture: collect what has your attention</H3>
      <P>
        Write down every commitment, idea and worry as soon as it appears, in as few inboxes as
        possible: a notes app, a paper tray, an email inbox. Do not decide anything yet. Capturing is
        fast because it is separated from thinking.
      </P>
      <Callout title="In time24">
        <P>
          A quick-capture bar accepts text, notes and file
          attachments. You can also let Claude or ChatGPT capture action items from your email and
          meetings through the <A href="/integrations/claude-chatgpt">time24 connector</A>; they land
          in the same Inbox and wait for you.
        </P>
      </Callout>

      <H3>2. Clarify: decide what each item means</H3>
      <P>
        Take items out of the inbox one at a time, top to bottom, and answer a short series of
        questions (covered in detail below). Never put an item back into the inbox. By the end, each
        item is either gone, filed, done, or turned into a concrete next action.
      </P>

      <H3>3. Organize: put the results where they belong</H3>
      <P>
        The answers decide the list. Actions go to Next Actions, outcomes with several steps become
        Projects, delegated items go to Waiting For, fixed dates go on the Calendar, and so on. Keep
        the number of lists small enough that you look at all of them.
      </P>

      <H3>4. Reflect: review the system so you keep trusting it</H3>
      <P>
        Look at your Next Actions and Calendar daily. Once a week, do a{' '}
        <A href="/guides/weekly-review">weekly review</A>: empty your inboxes, update every list and
        make sure each project has a next action. Without the review, lists drift out of date and you
        go back to keeping things in your head.
      </P>

      <H3>5. Engage: choose what to do now</H3>
      <P>
        When it is time to work, look at the actions you can do in your current context, then choose
        based on the time and energy you have and what matters most. Because the thinking was done
        during clarify, choosing is quick.
      </P>

      <H2 id="processing-questions">What questions do you ask when processing the inbox?</H2>
      <P>Clarifying follows a fixed decision path. For each item:</P>
      <OL>
        <li>
          <Strong>What is it, and is it actionable?</Strong> If not, delete it, keep it as reference, or
          park it on Someday/Maybe.
        </li>
        <li>
          <Strong>Will it take less than two minutes?</Strong> If so, do it now (see the two-minute
          rule below).
        </li>
        <li>
          <Strong>Am I the right person to do it?</Strong> If not, delegate it and track it on Waiting
          For.
        </li>
        <li>
          <Strong>Does it have to happen on a specific day or time?</Strong> If so, it goes on the
          Calendar. If you are not committing to it at all yet, it goes on Someday/Maybe.
        </li>
        <li>
          <Strong>Does it take more than one step?</Strong> If so, it is a project. Write the desired
          outcome, then decide the very next physical action.
        </li>
        <li>
          <Strong>What is the next physical action?</Strong> A visible verb-first step, such as
          &ldquo;Email Ola the draft budget&rdquo;, plus the context where you can do it.
        </li>
      </OL>
      <Callout title="In time24">
        <P>
          The processing wizard walks every Inbox item through these questions in five steps:
          actionable, two minutes, yours to do, date or time, and single step or project. It ends by
          asking for the next physical action and its contexts. An item cannot reach your action
          lists without a decision, which is the point of GTD.
        </P>
      </Callout>

      <H2 id="two-minute-rule">What is the two-minute rule?</H2>
      <P>
        If an action takes less than about two minutes, do it the moment you process it. Tracking it
        would cost more time than finishing it. Replying &ldquo;yes, Thursday works&rdquo; or filing a
        receipt are typical examples. The rule applies while processing, not while you are in the
        middle of other work; it is not a licence to chase every small thing that pops up.
      </P>
      <P>
        In time24 the second wizard question is &ldquo;Can you do this in 2 minutes or less?&rdquo;. If
        you answer yes, you do it and mark it done, and it goes into your Success Diary with everything
        else you finished that day.
      </P>

      <H2 id="lists">Which lists does GTD use?</H2>
      <P>
        GTD needs only a handful of lists. Each holds one kind of thing, so you always know where to
        look.
      </P>
      <Table
        caption="GTD lists and how time24 implements them"
        head={['List', 'What goes on it', 'In time24']}
        rows={lists}
      />

      <H3>What are contexts?</H3>
      <P>
        Contexts are tags for where or with what you can do an action: @computer, @phone, @home,
        @office, @errands. Filtering by context hides everything you cannot do right now. Some people
        add contexts for people (@Anna) or energy levels. time24 filters Next Actions by context and
        lets you add your own.
      </P>

      <H3>What counts as a project?</H3>
      <P>
        In GTD any outcome that needs more than one action is a project, even a small one like
        &ldquo;Replace the kitchen tap&rdquo;. A project list is not where you do the work; it is a
        reminder that the outcome is open. What matters is that every active project always has at
        least one next action on your lists. time24 projects hold a rough plan of ordered steps, and
        the weekly review flags any project without a next action.
      </P>

      <H2 id="getting-started">How do I start with GTD?</H2>
      <OL>
        <li>
          <Strong>Do a mind sweep.</Strong> Spend 30 to 60 minutes writing down everything that has your
          attention, at work and at home. Expect a long list.
        </li>
        <li>
          <Strong>Process it once.</Strong> Run every item through the questions above. Do the
          two-minute items. Be honest about Someday/Maybe.
        </li>
        <li>
          <Strong>Work from Next Actions for a week.</Strong> Capture anything new as it appears.
        </li>
        <li>
          <Strong>Hold your first weekly review.</Strong> This is the habit that makes GTD stick. Our{' '}
          <A href="/guides/weekly-review">weekly review guide</A> has a checklist.
        </li>
      </OL>

      <H2 id="common-mistakes">What are common GTD mistakes?</H2>
      <UL>
        <li>
          <Strong>Vague actions.</Strong> &ldquo;Website&rdquo; is not an action; &ldquo;Draft three
          headline options for the home page&rdquo; is.
        </li>
        <li>
          <Strong>Using the calendar as a to-do list.</Strong> If it does not have to happen that day,
          it belongs on Next Actions.
        </li>
        <li>
          <Strong>Skipping the weekly review.</Strong> The lists go stale, you stop trusting them, and
          you start remembering things again.
        </li>
        <li>
          <Strong>Too many tools.</Strong> Every extra inbox is one more place to check. Use as few as
          you can.
        </li>
        <li>
          <Strong>Perfecting the system instead of using it.</Strong> A plain list you review weekly
          beats an elaborate setup you avoid.
        </li>
      </UL>

      <H2 id="which-app">Do I need an app for GTD?</H2>
      <P>
        No. GTD works with paper folders, which is how Allen first taught it. An app helps with the
        parts people tend to skip: it can make processing a required step, filter by context, sync
        dates to your calendar and remind you to review. Most task managers can be adapted to GTD.
        time24 was built around it, which is the main difference from general-purpose apps; see how
        it compares with <A href="/compare/todoist">Todoist</A> and{' '}
        <A href="/compare/things">Things 3</A>.
      </P>

      <P>
        <em>
          Getting Things Done&reg; and GTD&reg; are registered trademarks of the David Allen Company.
          This guide is an independent summary; time24 is not affiliated with or endorsed by the David
          Allen Company.
        </em>
      </P>

      <SignupCta
        title="Try GTD with a guided wizard"
        text="time24 walks every Inbox item through the GTD questions, so your lists only ever contain decisions."
      />

      <RelatedLinks
        links={[
          { href: '/guides/weekly-review', label: 'How to do a GTD weekly review', note: 'Get clear, get current, get creative: a checklist you can follow.' },
          { href: '/integrations/claude-chatgpt', label: 'Use Claude or ChatGPT for capture', note: 'Let your assistant collect action items while you keep the decisions.' },
          { href: '/compare/todoist', label: 'time24 vs Todoist', note: 'Which one suits a strict GTD practice, and which suits teams.' },
          { href: '/compare/things', label: 'time24 vs Things 3', note: 'A web GTD app compared with a polished Apple-only app.' },
        ]}
      />
    </Article>
  )
}
