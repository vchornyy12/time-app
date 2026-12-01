import type { Metadata } from 'next'
import { CookieSettingsButton } from '@/components/consent/CookieConsent'
import { LegalShell, Section, Subsection, Code, Table } from '@/components/legal/LegalShell'
import { CONTROLLER, PRIVACY_EMAIL } from '@/lib/legal/controller'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How time24 collects, uses, shares and protects your data, your GDPR rights, cookies, and how to contact us.',
  alternates: { canonical: '/privacy' },
}

const mail = (
  <a href={`mailto:${PRIVACY_EMAIL}`} className="text-[#3ECF8E] hover:underline">{PRIVACY_EMAIL}</a>
)

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <Section title="1. Who we are">
        <p>
          time24 (the &ldquo;Service&rdquo;) is a Getting Things Done task manager available at
          time24.pro and as an Android app. The controller of your personal data is{' '}
          <strong className="text-zinc-100">{CONTROLLER.name}</strong>, {CONTROLLER.address}{' '}
          (&ldquo;we&rdquo;, &ldquo;us&rdquo;). For anything about your data, write to {mail}.
        </p>
        <p>
          This policy explains what we collect, why, on what legal basis, who receives it, how
          long we keep it, and your rights under the EU and UK General Data Protection Regulation
          (GDPR) and similar laws.
        </p>
      </Section>

      <Section title="2. What we collect and why">
        <Table
          head={['Data', 'Purpose', 'Legal basis (GDPR Art. 6)']}
          rows={[
            ['Account: email, password stored only as a hash, or a Google account identifier; sign-up date; the date you accepted these terms', 'Create and secure your account', 'Contract (6(1)(b)); record of acceptance: legal obligation and legitimate interest (6(1)(c), (f))'],
            ['Your content: tasks, projects, notes, attachments, contexts, preferences, weekly reviews, Success Diary entries, Clarity Protocol sessions', 'Provide the Service you asked for', 'Contract (6(1)(b))'],
            ['Integration data: Google Calendar events we create, Google Chat data you connect, AI assistant activity (see sections 4–5)', 'Run the integrations you turn on', 'Contract (6(1)(b))'],
            ['Technical logs: IP address, browser, pages requested, time, errors', 'Security, abuse prevention, debugging', 'Legitimate interest (6(1)(f))'],
            ['Analytics (Microsoft Clarity): clicks, scrolling, page views, masked session replays', 'Understand and improve the product', 'Consent (6(1)(a)), only if you click Accept'],
          ]}
        />
        <p>
          <strong className="text-zinc-100">Diary and Clarity Protocol entries</strong> are free text.
          If you choose to write about your health or other sensitive matters there, we process that
          text only to store it and show it back to you, on the basis of your explicit choice to
          enter it (Art. 9(2)(a)). These entries are never sent to AI assistants through the
          connector. Delete them at any time.
        </p>
        <p>We do not sell personal data, show ads, or use your content to train AI models.</p>
      </Section>

      <Section title="3. Data about other people">
        <p>
          Your tasks can contain information about other people: a name you are waiting on, or a
          link and a short quote (up to 1,000 characters) from an email, meeting note or chat
          message that you or your AI assistant captured. We store this only inside your account,
          to give you the context of the task, on the basis of legitimate interest (Art. 6(1)(f)).
          It is deleted with the task (Trash empties after 30 days) or with your account. If you
          are such a person and want to exercise your rights, write to {mail}.
        </p>
      </Section>

      <Section title="4. Google services">
        <Subsection title="4.1 Google sign-in and Google Calendar">
          <p>
            If you sign in with Google we receive your name, email and Google account identifier.
            If you allow Calendar access we request the{' '}
            <Code>https://www.googleapis.com/auth/calendar.events</Code> scope and use it only to
            create, update and delete events for items you schedule in time24 (and follow-up
            reminders for Waiting For items). We do not read your other events.
          </p>
        </Subsection>
        <Subsection title="4.2 Google Chat (optional)">
          <p>
            If you connect Google Chat for your AI assistant, we request read-only access:{' '}
            <Code>chat.spaces.readonly</Code>, <Code>chat.messages.readonly</Code>,{' '}
            <Code>chat.memberships.readonly</Code> and <Code>directory.readonly</Code> (to show
            people&apos;s names instead of IDs). Messages are read only when your assistant asks for
            them, to find commitments for your Inbox. We keep the identifiers of messages already
            checked (90 days) and the items that were captured; we do not keep copies of your
            conversations. If you add a Google Chat incoming webhook, we post your digest and
            urgent notices to that space only.
          </p>
          <p>
            Reading Google Chat through time24 is currently limited to a small group of test
            accounts while we complete Google&apos;s verification. Most users connect their AI
            assistant&apos;s own Google Chat connector instead: that connector is provided by the
            assistant&apos;s maker under its own terms, it does not use time24&apos;s Google access,
            and time24 receives only the items the assistant adds to your Inbox.
          </p>
        </Subsection>
        <Subsection title="4.3 Google API Services User Data Policy">
          <p>
            time24&apos;s use and transfer of information received from Google APIs adheres to the{' '}
            <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="text-[#3ECF8E] hover:underline">
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. We use Google user data only to provide
            features you can see and turned on; we do not use it for advertising, do not sell it,
            do not let humans read it except with your consent, for security or where the law
            requires, and do not use it to develop, improve or train generalised AI or machine
            learning models. When you connect an AI assistant, Google Chat content is passed to it
            only when that assistant requests it on your behalf.
          </p>
        </Subsection>
      </Section>

      <Section title="5. AI assistants (Claude, ChatGPT) and messaging integrations">
        <p>
          You can connect time24 to an AI assistant such as Anthropic&apos;s Claude or OpenAI&apos;s
          ChatGPT through our connector (MCP) at <Code>https://time24.pro/api/mcp</Code>. You sign
          in with OAuth and can disconnect at any time in Settings or in the assistant.
        </p>
        <ul className="list-disc list-inside flex flex-col gap-1.5 text-zinc-400">
          <li>The assistant can add items to your Inbox and read your task lists, projects, suggestions and assistant settings.</li>
          <li>It cannot complete, move or delete your tasks; it can only propose changes that you approve or dismiss.</li>
          <li>If you connected Google Chat, it can read Chat messages through time24 as described in 4.2.</li>
          <li>It never receives your Success Diary or Clarity Protocol entries, attachments, or passwords.</li>
          <li>We log each connector action (time, tool, client) so you can see what it did; logs are kept for 90 days.</li>
        </ul>
        <p>
          Data that the assistant reads is sent to the AI provider you chose. That provider
          processes it under its own terms and privacy policy as an independent controller, because
          you have a direct agreement with it; we do not control how it stores or uses data. Check
          the settings of your assistant account before connecting.
        </p>
        <p>
          We plan to add more messaging sources (such as Slack, Telegram, Viber and WhatsApp). Each
          one will be optional, and we will describe it here before it becomes available.
        </p>
      </Section>

      <Section title="6. Who receives your data">
        <p>We share personal data only with these service providers (processors), under data processing terms:</p>
        <Table
          head={['Provider', 'What for', 'Location']}
          rows={[
            ['Supabase Inc.', 'Database, authentication, file storage, encrypted secrets', 'Cloud hosting in the EU or USA'],
            ['Netlify Inc.', 'Website hosting and server functions', 'USA and global edge network'],
            ['Google LLC', 'Sign-in, Calendar and Chat integrations you turn on', 'USA and global'],
            ['Microsoft Corporation (Clarity)', 'Analytics, only with your consent', 'USA and global'],
          ]}
        />
        <p>
          AI providers you connect (section 5) receive data on your instruction, not as our
          processors. We may also disclose data where the law requires it.
        </p>
      </Section>

      <Section title="7. International transfers">
        <p>
          We are based in Ukraine and our providers process data in the United States and other
          countries. Where a country does not have an EU adequacy decision, transfers rely on the
          EU–US Data Privacy Framework for certified providers or on the European Commission&apos;s
          Standard Contractual Clauses. You can ask us for a copy of the relevant safeguards at {mail}.
        </p>
      </Section>

      <Section title="8. How long we keep data">
        <ul className="list-disc list-inside flex flex-col gap-1.5 text-zinc-400">
          <li>Account and content: until you delete them or your account.</li>
          <li>Trash: items are permanently deleted 30 days after you move them there.</li>
          <li>AI assistant logs and lists of already-checked messages: 90 days.</li>
          <li>Technical logs at our hosting providers: up to 30 days.</li>
          <li>Backups: deleted data may remain in encrypted backups for up to 30 days.</li>
          <li>Analytics cookies: see section 10.</li>
        </ul>
        <p>
          Deleting your account (Settings → Account) removes your data and attachments and revokes
          the Google Calendar and Google Chat access you granted.
        </p>
      </Section>

      <Section title="9. Your rights">
        <p>You have the right to:</p>
        <ul className="list-disc list-inside flex flex-col gap-1.5 text-zinc-400">
          <li>access your data and get a copy of it — download it any time in Settings (JSON, or CSV for tasks);</li>
          <li>correct it, or delete it (in the app, or by deleting your account);</li>
          <li>restrict or object to processing based on legitimate interest;</li>
          <li>withdraw consent at any time, for example through <CookieSettingsButton className="text-[#3ECF8E] hover:underline" />, without affecting earlier processing;</li>
          <li>lodge a complaint with a data protection authority, for example where you live or work. In Poland that is the President of the Personal Data Protection Office (UODO, uodo.gov.pl).</li>
        </ul>
        <p>Write to {mail}. We answer within one month.</p>
      </Section>

      <Section title="10. Cookies and similar technologies" id="cookies">
        <Table
          head={['Name', 'Purpose', 'Kept for', 'Type']}
          rows={[
            ['sb-…-auth-token', 'Keeps you signed in', 'Session, refreshed while you use time24', 'Strictly necessary'],
            ['Google OAuth state cookie', 'Protects the Google connection step', '10 minutes', 'Strictly necessary'],
            ['t24_terms', 'Remembers that you accepted the terms while signing up', '1 day', 'Strictly necessary'],
            ['t24_analytics', 'Remembers your analytics choice', '6 months', 'Strictly necessary'],
            ['theme, onboarding and review progress (browser storage)', 'Your display preferences and unsaved progress', 'Until you clear them', 'Strictly necessary'],
            ['_clck, _clsk, CLID, MUID (Microsoft Clarity)', 'Analytics and masked session replays', 'Up to 1 year', 'Analytics, only with consent'],
          ]}
        />
        <p>
          Clarity runs only after you click Accept. Inside the app, all text on screen is masked
          before it reaches Clarity, so it never sees your tasks or email. <CookieSettingsButton className="text-[#3ECF8E] hover:underline" />
        </p>
      </Section>

      <Section title="11. Security">
        <p>
          Data is encrypted in transit (TLS) and at rest. Database row-level security limits every
          normal request to your own data. Google and messaging tokens are stored encrypted in a
          secrets vault and are never sent to your browser. A small number of server functions use
          an administrative key for tasks that need it (account deletion, storing integration
          tokens, recording your acceptance of these terms); they act only on your own account.
        </p>
      </Section>

      <Section title="12. Children">
        <p>
          time24 is for people aged 16 and over. We do not knowingly collect data from children
          under 16. If you believe a child has given us data, write to {mail} and we will delete it.
        </p>
      </Section>

      <Section title="13. Changes">
        <p>
          When we change this policy in a meaningful way we update the date below and ask you to
          review and accept the new version the next time you open the app.
        </p>
      </Section>
    </LegalShell>
  )
}
