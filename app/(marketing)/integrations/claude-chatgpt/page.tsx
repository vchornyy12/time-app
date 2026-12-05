import type { Metadata } from 'next'
import Image from 'next/image'
import {
  A, Article, Breadcrumbs, Byline, Callout, Code, Eyebrow, FaqList, H1, H2, JsonLd, Lead, OL, P,
  RelatedLinks, SignupCta, Strong, articleLd, breadcrumbLd, faqLd, pageMetadata,
  type Crumb, type Faq,
} from '@/components/marketing/content'

const PATH = '/integrations/claude-chatgpt'
const TITLE = 'Connect time24 to Claude and ChatGPT (MCP connector)'
const DESCRIPTION =
  'Connect time24 to Claude, Codex or any MCP assistant in three steps. It captures action items from your email and chats into your GTD Inbox; you decide.'
const MCP_URL = 'https://time24.pro/api/mcp'

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION })

const crumbs: Crumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Claude & ChatGPT connector', path: PATH },
]

const faqs: Faq[] = [
  {
    q: 'Can the assistant delete or complete my tasks?',
    a: 'No. It can add items to your Inbox, read your lists and propose changes. You accept or dismiss every proposal in time24.',
  },
  {
    q: 'Do I need an API key?',
    a: `No. You paste ${MCP_URL} and sign in to time24 when asked. There is no key to copy or rotate.`,
  },
  {
    q: 'Which assistants work?',
    a: 'Any assistant that can add a remote MCP server with sign-in. Claude and Codex are tested. On team and enterprise plans an admin may need to allow custom connectors first.',
  },
  {
    q: 'What if the same email is captured twice?',
    a: 'It lands once. Each capture is keyed to its source, so a repeat returns the existing Inbox item.',
  },
  {
    q: 'How do I disconnect?',
    a: 'Remove the time24 connector in your assistant. Items it already captured stay in your Inbox.',
  },
]

const CAPTURE_PROMPT =
  'Check my email, chats and Jira from the last day. Capture every action item I own or someone is waiting on from me into my time24 Inbox.'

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
        Connect time24 to your AI assistant once. It then reads your email, chats and tickets and puts
        action items into your time24 Inbox, each with a link and a quote. It cannot complete, move or
        delete anything: you still decide.
      </Lead>

      <Callout title="Three steps">
        <OL>
          <li>Add time24 to your assistant: <Code>{MCP_URL}</Code>, then sign in. No API key.</li>
          <li>Connect your sources (Gmail, Slack, Jira, meeting notes) in the same assistant.</li>
          <li>Ask it to collect, or schedule it to run every morning.</li>
        </OL>
      </Callout>

      <H2 id="claude-setup">1. Add time24 to Claude</H2>
      <OL>
        <li>On the web or in the desktop app open <Strong>Settings → Connectors → Add custom connector</Strong>.</li>
        <li>Name it <Code>time24</Code>, paste <Code>{MCP_URL}</Code> and leave the advanced fields empty.</li>
        <li>Select <Strong>Connect</Strong>, sign in to time24 (or <A href="/register">create a free account</A>) and allow access.</li>
      </OL>
      <P>
        In Claude Code: <Code>claude mcp add --transport http time24 {MCP_URL}</Code>, then run{' '}
        <Code>/mcp</Code> and sign in.
      </P>

      <H2 id="chatgpt-setup">1. Add time24 to Codex (ChatGPT account)</H2>
      <OL>
        <li>
          Click your account in the bottom-left corner → <Strong>Settings</Strong> → <Strong>Plugins</Strong>.
          <Shot src="/guides/chatgpt/2-plugins.png" width={465} height={269} alt="Codex settings sidebar with Plugins selected under Integrations" />
        </li>
        <li>
          Open the <Strong>MCPs</Strong> tab → <Strong>Add → Add MCP server</Strong>.
          <Shot src="/guides/chatgpt/3-add-mcp.png" width={1003} height={306} alt="Plugins page with the MCPs tab and the Add MCP server menu item marked" />
        </li>
        <li>
          Name <Code>time24</Code>, type <Strong>Streamable HTTP</Strong>, URL <Code>{MCP_URL}</Code>.
          Leave token and headers empty and click <Strong>Save</Strong>.
          <Shot src="/guides/chatgpt/4-form.png" width={1125} height={1026} alt="Connect to a custom MCP form filled in with the name time24, Streamable HTTP and the time24 URL" />
        </li>
        <li>Restart Codex. When asked, sign in to time24 and allow access.</li>
      </OL>
      <P>
        In the Codex CLI: <Code>codex mcp add time24 --url {MCP_URL}</Code>, then{' '}
        <Code>codex mcp login time24</Code>.
      </P>

      <H2 id="other-assistants">1. Add time24 to another assistant</H2>
      <P>
        time24 is a standard MCP server, so any assistant that can add a remote MCP server works. Add a
        server with the URL <Code>{MCP_URL}</Code> (Streamable HTTP, no API key) and sign in to time24
        when asked. Menu names differ between apps; the URL stays the same.
      </P>

      <H2 id="sources">2. Connect your sources</H2>
      <P>
        time24 does not read your email or chats itself. Connect Gmail, Slack, Jira, Google Chat or your
        meeting notes in the <Strong>same assistant</Strong>, so it can read them and write to time24.
      </P>

      <H2 id="collect">3. Ask it to collect</H2>
      <P>Paste this into a chat:</P>
      <p className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-[var(--text-primary)] leading-relaxed">
        &ldquo;{CAPTURE_PROMPT}&rdquo;
      </p>
      <P>
        To skip even that, make it a scheduled task in your assistant (for example every weekday at 8:00).
        It remembers what it has already checked, so nothing is captured twice. Then open time24 and
        process your Inbox as usual.
      </P>

      <H2 id="faq">Frequently asked questions</H2>
      <FaqList faqs={faqs} />

      <SignupCta
        title="Let your assistant fill your Inbox"
        text="Create a time24 account, add the connector, and ask your assistant to capture today's action items."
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
