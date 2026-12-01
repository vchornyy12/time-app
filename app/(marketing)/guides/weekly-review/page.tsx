import type { Metadata } from 'next'
import {
  A, Article, Breadcrumbs, Byline, Callout, Eyebrow, FaqList, H1, H2, H3, JsonLd, Lead, OL, P,
  RelatedLinks, SignupCta, Strong, UL, articleLd, breadcrumbLd, faqLd, pageMetadata,
  type Crumb, type Faq,
} from '@/components/marketing/content'

const PATH = '/guides/weekly-review'
const TITLE = 'How to do a GTD Weekly Review (checklist)'
const DESCRIPTION =
  'A step-by-step GTD weekly review: get clear, get current, get creative. Includes a checklist, how long it takes, and how the 7-step review in time24 works.'

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION })

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'GTD Weekly Review', path: PATH },
]

const faqs: Faq[] = [
  {
    q: 'How long does a GTD weekly review take?',
    a: 'Plan for an hour the first few times. Once your lists are in good shape and your inbox does not pile up during the week, many people finish in 20 to 45 minutes. The guided review in time24 is designed to take about 15 minutes when the system is already current.',
  },
  {
    q: 'What day should I do the weekly review?',
    a: 'Any day you can protect. Friday afternoon is popular because it closes the week and lets you leave work with a clear head. Sunday evening or Monday morning works if you prefer to plan the week just before it starts. Consistency matters more than the day.',
  },
  {
    q: 'What if I skip a week?',
    a: 'Do the next one anyway, and expect it to take longer. Do not try to catch up on the missed week separately; one thorough review brings everything current again.',
  },
  {
    q: 'Is the weekly review the same as weekly planning?',
    a: 'Not quite. Planning decides what you will do. The GTD weekly review makes sure your lists are complete and current, so that every day of the following week you can choose well from them. Many people end the review by picking a few priorities, but that is a final step, not the review itself.',
  },
]

export default function WeeklyReviewGuidePage() {
  return (
    <Article>
      <JsonLd
        data={[articleLd({ path: PATH, headline: TITLE, description: DESCRIPTION }), faqLd(faqs), breadcrumbLd(crumbs)]}
      />
      <Breadcrumbs crumbs={crumbs} />
      <Eyebrow>Guide</Eyebrow>
      <H1>How to do a GTD Weekly Review</H1>
      <Byline />
      <Lead>
        A GTD weekly review is a regular session, usually once a week, where you bring your whole task
        system up to date. You do it in three parts: get clear (empty every inbox and your head), get
        current (go through each list and calendar and update it), and get creative (look at
        Someday/Maybe and new ideas). Expect about an hour at first and less once it is a habit. The
        review is what keeps you trusting your lists.
      </Lead>

      <P>
        David Allen calls the weekly review the critical success factor of{' '}
        <A href="/guides/gtd">Getting Things Done</A>. Capturing and processing keep things out of your
        head day to day, but lists still drift: projects lose their next action, waiting-for items go
        quiet, the calendar fills with things you forgot to prepare for. One deliberate pass a week
        catches all of it.
      </P>

      <H2 id="why">Why do a weekly review?</H2>
      <UL>
        <li>
          <Strong>Your lists stay trustworthy.</Strong> If you know the lists are complete, you stop
          keeping a parallel copy in your head.
        </li>
        <li>
          <Strong>Projects keep moving.</Strong> Every active project gets checked for a next action,
          so nothing stalls silently.
        </li>
        <li>
          <Strong>Delegated work comes back.</Strong> Looking at Waiting For each week shows you who to
          chase before a deadline slips.
        </li>
        <li>
          <Strong>You see the bigger picture.</Strong> Daily work is reactive. The review is the one
          time each week you look at everything at once.
        </li>
      </UL>

      <H2 id="get-clear">Part 1: How do you get clear?</H2>
      <P>Getting clear means everything you have collected is processed and nothing is left loose.</P>
      <OL>
        <li>
          <Strong>Collect loose papers and notes.</Strong> Receipts, sticky notes, notebook pages,
          screenshots, voice memos. Put them all in your inbox.
        </li>
        <li>
          <Strong>Process your inboxes to zero.</Strong> Email, the task app&apos;s inbox, the paper
          tray. Run each item through the GTD questions: actionable? under two minutes? yours? a date?
          more than one step?
        </li>
        <li>
          <Strong>Empty your head.</Strong> Write down anything still on your mind: new commitments,
          ideas, worries, things you promised in a conversation. Then process those too.
        </li>
      </OL>

      <H2 id="get-current">Part 2: How do you get current?</H2>
      <P>Getting current means every list reflects reality as of today.</P>
      <OL>
        <li>
          <Strong>Review Next Actions.</Strong> Tick off what is done, delete what no longer matters,
          and rewrite anything vague into a clear physical step.
        </li>
        <li>
          <Strong>Review last week&apos;s calendar.</Strong> Look for follow-ups from meetings and
          events that never made it into your system.
        </li>
        <li>
          <Strong>Review the coming weeks&apos; calendar.</Strong> Spot anything you need to prepare,
          book or buy, and capture those actions now.
        </li>
        <li>
          <Strong>Review Waiting For.</Strong> Has anything come back? Does anything need a nudge? Mark
          what is resolved and capture follow-ups.
        </li>
        <li>
          <Strong>Review Projects.</Strong> Go through each active project. Is it still active? Does it
          have at least one next action on your lists? If not, add one.
        </li>
        <li>
          <Strong>Review any checklists</Strong> you rely on, such as areas of responsibility or
          recurring routines, for anything that needs attention.
        </li>
      </OL>

      <H2 id="get-creative">Part 3: How do you get creative?</H2>
      <OL>
        <li>
          <Strong>Review Someday/Maybe.</Strong> Is anything ready to become active? Is anything no
          longer interesting? Activate it, keep it, or delete it.
        </li>
        <li>
          <Strong>Add new ideas.</Strong> With a clear head this is often when good ideas show up.
          Capture them as projects or Someday/Maybe items.
        </li>
      </OL>

      <H2 id="checklist">Weekly review checklist</H2>
      <P>Copy this list somewhere you will see it, or print it:</P>
      <ul className="mt-4 flex flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 leading-relaxed text-[var(--text-secondary)]">
        {[
          'Gather loose papers, notes and memos into the inbox',
          'Process every inbox to zero (email, app, paper)',
          'Do a mind sweep and capture whatever is still on your mind',
          'Review Next Actions: complete, delete, clarify',
          'Review last week’s calendar for follow-ups',
          'Review the next two weeks of calendar for preparation',
          'Review Waiting For and send any nudges',
          'Review each project and confirm it has a next action',
          'Review checklists for areas of responsibility',
          'Review Someday/Maybe: activate, keep or delete',
          'Capture new ideas and projects',
        ].map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-1 inline-block h-4 w-4 shrink-0 rounded border border-[var(--accent-border)]"
            />
            {item}
          </li>
        ))}
      </ul>

      <H2 id="how-long">How long does a weekly review take?</H2>
      <P>
        Your first reviews will take longer, often an hour or more, because you are catching up on
        everything that piled up. Once you review every week and keep your inbox processed during the
        week, 20 to 45 minutes is typical. If it keeps running long, the usual cause is a large
        unprocessed inbox. Processing a little every day makes the weekly review shorter.
      </P>

      <H3>Tips that keep the habit alive</H3>
      <UL>
        <li>Book it in your calendar as a recurring appointment with yourself.</li>
        <li>Use the same place and the same checklist each time, so it becomes routine.</li>
        <li>Turn notifications off for the duration.</li>
        <li>If time is short, do the steps in order and stop when you must. A partial review is better than none.</li>
      </UL>

      <H2 id="time24">How does the weekly review work in time24?</H2>
      <P>
        time24 has a guided, seven-step weekly review built in. It shows when you last reviewed, keeps
        your place if you leave partway through, and lets you act on each item without switching
        screens. The steps follow the get clear, get current, get creative order:
      </P>
      <OL>
        <li>
          <Strong>Mind Sweep.</Strong> Type anything still on your mind, one item per line, and send it
          all to the Inbox at once. A reminder prompts you to glance at last week&apos;s calendar for
          missed follow-ups and the coming week for anything to prepare.
        </li>
        <li>
          <Strong>Process Inbox.</Strong> Shows how many items are waiting so you can process them with
          the GTD wizard, including what you just captured. If you are short on time you can continue
          and leave the rest for later.
        </li>
        <li>
          <Strong>Review Waiting For.</Strong> Each delegated item can be marked done, or moved to Next
          Actions if it now needs you.
        </li>
        <li>
          <Strong>Review Projects.</Strong> Every active project shows whether it has a next action, is
          waiting on someone, or has a scheduled commitment. A project without one is flagged, and you
          can promote the first step of its plan with one click.
        </li>
        <li>
          <Strong>Review Next Actions.</Strong> Actions are grouped by context. Mark them done, defer
          them to Someday/Maybe, or move them to the trash.
        </li>
        <li>
          <Strong>Review Someday/Maybe.</Strong> Activate what matters now, update review dates, or
          archive what no longer interests you.
        </li>
        <li>
          <Strong>Summary.</Strong> Tasks completed and captured this week, active projects, next
          actions ready to go, projects finished, and whether the Inbox is at zero. Finish to save the
          review.
        </li>
      </OL>
      <Callout title="Let your assistant do the collecting">
        <P>
          If you use Claude or ChatGPT, ask it before your review to capture action items from the
          week&apos;s email and meeting notes into time24. They arrive in the Inbox with a link and a
          quote, ready for step 2. See the{' '}
          <A href="/integrations/claude-chatgpt">Claude and ChatGPT connector</A>.
        </P>
      </Callout>

      <H2 id="faq">Frequently asked questions</H2>
      <FaqList faqs={faqs} />

      <SignupCta
        title="Run your next weekly review in time24"
        text="Seven guided steps, from mind sweep to summary. Free during beta."
      />

      <RelatedLinks
        links={[
          { href: '/guides/gtd', label: 'What is GTD?', note: 'The five steps, the processing questions and the lists you need.' },
          { href: '/integrations/claude-chatgpt', label: 'Claude & ChatGPT connector', note: 'Let an assistant capture action items into your Inbox.' },
          { href: '/compare/todoist', label: 'time24 vs Todoist', note: 'How the two apps handle GTD and weekly reviews.' },
          { href: '/compare/things', label: 'time24 vs Things 3', note: 'Strengths of each, with prices checked December 2026.' },
        ]}
      />
    </Article>
  )
}
