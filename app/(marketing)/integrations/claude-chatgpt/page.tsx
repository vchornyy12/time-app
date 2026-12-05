import type { Metadata } from 'next'
import Image from 'next/image'
import {
  A, Article, Breadcrumbs, Byline, Callout, Code, Eyebrow, FaqList, H1, H2, H3, JsonLd, Lead, OL, P,
  RelatedLinks, SignupCta, Strong, UL, articleLd, breadcrumbLd, faqLd, pageMetadata,
  type Crumb, type Faq,
} from '@/components/marketing/content'

const PATH = '/integrations/claude-chatgpt'
const TITLE = 'Connect time24 to Claude and ChatGPT (MCP connector)'
const DESCRIPTION =
  'Add time24 to Claude or ChatGPT as a custom connector. Your assistant captures action items into your GTD Inbox; you decide what happens to them.'
const MCP_URL = 'https://time24.pro/api/mcp'

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION })

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Claude & ChatGPT connector', path: PATH },
]

const faqs: Faq[] = [
  {
    q: 'Can Claude or ChatGPT delete or complete my tasks?',
    a: 'No. The connector can add items to your Inbox and read your lists. It cannot complete, move, delegate or delete a task. It can only propose a change, such as closing a finished Waiting For item, and you accept or dismiss that proposal in time24.',
  },
  {
    q: 'Do I need an API key?',
    a: `No. You paste the connector URL (${MCP_URL}) and sign in to time24 with OAuth, the same way you would sign in to any app. There is no key to copy, store or rotate.`,
  },
  {
    q: 'What happens if the assistant captures the same email twice?',
    a: 'It lands once. Each capture is keyed to its source, such as the email or meeting it came from, so a repeat capture returns the existing Inbox item instead of creating a duplicate.',
  },
  {
    q: 'How do I know what the assistant did?',
    a: 'Every captured item keeps a link to its source and a short quote that shows the commitment. In Settings you can see when your assistant last connected and how many items it captured in the last 7 days.',
  },
  {
    q: 'Which plans of Claude and ChatGPT support custom connectors?',
    a: 'That is decided by Anthropic and OpenAI and changes over time, so check their current help pages. On team and enterprise plans an admin may need to allow custom connectors before members can add one.',
  },
  {
    q: 'How do I disconnect?',
    a: 'Remove the time24 connector in Claude or ChatGPT. Items it already captured stay in your Inbox until you process them.',
  },
]

const examplePrompts = [
  'Read my email from today and capture every action item I committed to into my time24 Inbox. Include a link and a short quote for each one.',
  'Go through the notes of this morning’s project meeting and capture my action items into time24. Skip anything someone else owns.',
  'Before you capture anything, check my time24 Inbox so you do not add something that is already there.',
  'What is on my Next Actions list for @computer?',
  'Which of my Waiting For items are overdue? For each one, propose a follow-up with a short, polite draft message.',
  'Look at my Waiting For list and the replies in my email. If something was answered, propose closing it.',
]

function Shot({ src, width, height, alt }: { src: string; width: number; height: number; alt: string }) {
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      className="mt-3 h-auto w-full max-w-xl rounded-lg border border-[var(--border-subtle)]"
    />
  )
}

export default function ClaudeChatGPTPage() {
  return (
    <Article>
      <JsonLd
        data={[
          articleLd({ path: PATH, headline: TITLE, description: DESCRIPTION }),
          faqLd(faqs),
          breadcrumbLd(crumbs),
        ]}
      />
      <Breadcrumbs crumbs={crumbs} />
      <Eyebrow>Integration</Eyebrow>
      <H1>Connect time24 to Claude and ChatGPT</H1>
      <Byline />
      <Lead>
        To use time24 with Claude or ChatGPT, add a custom connector with the URL{' '}
        <Code>{MCP_URL}</Code> and sign in to time24 when asked. After that your assistant can put
        action items from your email, meetings and chats into your time24 Inbox and read your lists.
        It cannot complete, move or delete anything: you still process every item yourself.
      </Lead>

      <Callout title="Key facts">
        <UL>
          <li>Connector URL: <Code>{MCP_URL}</Code></li>
          <li>Sign-in: OAuth with your time24 account. No API keys.</li>
          <li>Can do: capture items into your Inbox, read your Inbox, Next Actions and Waiting For lists.</li>
          <li>Cannot do: complete, move, delegate or delete tasks. It can only propose changes you approve.</li>
          <li>Built on MCP (Model Context Protocol), the open standard both assistants use for connectors.</li>
        </UL>
      </Callout>

      <H2 id="what-can-it-do">What can the assistant do in time24?</H2>
      <P>
        The connector follows one rule from Getting Things Done: <Strong>your assistant collects,
        you decide</Strong>. Anything it finds goes to the Inbox, the same place your own captures go,
        and waits there until you clarify it with the{' '}
        <A href="/guides/gtd">GTD processing questions</A>.
      </P>
      <UL>
        <li>
          <Strong>Capture to Inbox.</Strong> One item per concrete action, with the source it came
          from (email, meeting, chat, ticket), a link back to it and a short quote that shows the
          commitment. The assistant can also suggest how to file it, for example as a Waiting For
          with an owner and a due date. The suggestion is shown to you; it is not applied.
        </li>
        <li>
          <Strong>Read your lists.</Strong> Inbox, Next Actions (optionally filtered by one context
          such as @computer), Waiting For, and a single task with its source quote.
        </li>
        <li>
          <Strong>Propose changes.</Strong> Close a task that the evidence shows is done, follow up
          on a stalled Waiting For item with a draft message, or track a task in Jira. Each proposal
          waits in time24 until you accept or dismiss it.
        </li>
      </UL>

      <H2 id="safety">What can it not do?</H2>
      <P>
        It cannot complete, move, delegate or delete a task, and it cannot skip processing. This is
        deliberate: an assistant that tidies your lists for you also decides for you, and then you
        stop trusting the lists. In time24 the decision is always yours.
      </P>
      <UL>
        <li>
          <Strong>Every item is traceable.</Strong> Each capture keeps its source link and a short
          quote, so you can check why it was added.
        </li>
        <li>
          <Strong>No duplicates.</Strong> The same message captured twice lands once.
        </li>
        <li>
          <Strong>You can see what it did.</Strong> Settings shows when your assistant last connected
          and how many items it captured in the last 7 days.
        </li>
      </UL>

      <H2 id="claude-setup">How do I add time24 to Claude?</H2>
      <OL>
        <li>
          Open Claude on the web or in the desktop app and go to <Strong>Settings → Connectors</Strong>.
        </li>
        <li>
          Choose <Strong>Add custom connector</Strong>. Name it <Code>time24</Code> and paste the URL{' '}
          <Code>{MCP_URL}</Code>.
        </li>
        <li>
          Select <Strong>Connect</Strong>. A time24 window opens: sign in (or{' '}
          <A href="/register">create a free account</A>) and allow access.
        </li>
        <li>
          In a chat, make sure the time24 connector is turned on in the tools menu, then ask Claude to
          capture something. The item appears in your time24 Inbox.
        </li>
      </OL>
      <P>
        On team and enterprise plans an admin may need to allow custom connectors before members can
        add one. Menu names can change as Claude is updated; the connector URL stays the same.
      </P>

      <H2 id="chatgpt-setup">How do I add time24 to ChatGPT (Codex desktop app)?</H2>
      <P>
        You connect time24 in <Strong>Codex</Strong>, the OpenAI desktop app, with your ChatGPT
        account. It takes about a minute.
      </P>
      <OL>
        <li>
          Click your account in the bottom-left corner and choose <Strong>Settings</Strong>.
          <Shot src="/guides/chatgpt/1-settings.png" width={377} height={333} alt="Codex account menu with Settings underlined" />
        </li>
        <li>
          Under <Strong>Integrations</Strong>, open <Strong>Plugins</Strong>.
          <Shot src="/guides/chatgpt/2-plugins.png" width={465} height={269} alt="Codex settings sidebar with Plugins selected under Integrations" />
        </li>
        <li>
          Open the <Strong>MCPs</Strong> tab, then choose <Strong>Add → Add MCP server</Strong>.
          <Shot src="/guides/chatgpt/3-add-mcp.png" width={1003} height={306} alt="Plugins page with the MCPs tab and the Add MCP server menu item marked" />
        </li>
        <li>
          Fill in the form:
          <UL>
            <li>Name: <Code>Time24</Code></li>
            <li>Type: <Strong>Streamable HTTP</Strong></li>
            <li>URL: <Code>{MCP_URL}</Code></li>
            <li>Leave the bearer token and header fields empty.</li>
          </UL>
          Then click <Strong>Save</Strong>.
          <Shot src="/guides/chatgpt/4-form.png" width={1125} height={1026} alt="Connect to a custom MCP form filled in with the name Time24, Streamable HTTP and the time24 URL" />
        </li>
        <li>
          Restart Codex. If it asks you to sign in to time24, sign in (or{' '}
          <A href="/register">create a free account</A>) and allow access.
        </li>
        <li>In a chat, ask Codex to capture an item into time24 or read one of your lists.</li>
      </OL>
      <P>
        OpenAI moves these settings from time to time, and availability depends on your plan. On team
        plans an admin may need to allow custom MCP servers first. The connector URL stays the same.
      </P>

      <H2 id="example-prompts">What can I ask the assistant?</H2>
      <P>
        Name time24 in the request so the assistant uses the connector. A few prompts that work well:
      </P>
      <ul className="mt-4 flex flex-col gap-3">
        {examplePrompts.map((p) => (
          <li
            key={p}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-[var(--text-primary)] leading-relaxed"
          >
            &ldquo;{p}&rdquo;
          </li>
        ))}
      </ul>
      <P>
        Then open time24 and process the Inbox as usual. Items from your assistant show their source
        and quote, so each decision takes seconds.
      </P>

      <H3>Why route assistant output through the Inbox?</H3>
      <P>
        An assistant is good at reading a long thread and noticing that you promised to send a file by
        Friday. It is not good at knowing whether that promise still matters, or whether it belongs to
        a project you paused last week. Capturing to the Inbox keeps the fast part automatic and the
        judgment with you. The <A href="/guides/weekly-review">weekly review</A> then catches anything
        that slipped through.
      </P>

      <H2 id="faq">Frequently asked questions</H2>
      <FaqList faqs={faqs} />

      <SignupCta
        title="Let your assistant fill your Inbox"
        text="Create a time24 account, add the connector, and ask Claude or ChatGPT to capture today's action items."
      />

      <RelatedLinks
        links={[
          { href: '/guides/gtd', label: 'What is GTD?', note: 'The capture, clarify, organize, reflect, engage loop in practice.' },
          { href: '/guides/weekly-review', label: 'How to do a GTD weekly review', note: 'A checklist and how the 7-step review in time24 works.' },
          { href: '/compare/todoist', label: 'time24 vs Todoist', note: 'An honest comparison, with prices checked December 2026.' },
          { href: '/compare/things', label: 'time24 vs Things 3', note: 'Where each app is stronger, and who each one suits.' },
        ]}
      />
    </Article>
  )
}
