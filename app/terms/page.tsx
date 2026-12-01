import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalShell, Section } from '@/components/legal/LegalShell'
import { CONTROLLER, PRIVACY_EMAIL } from '@/lib/legal/controller'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms for using time24: who provides it, your account, your content, AI assistants and integrations, liability and governing law.',
  alternates: { canonical: '/terms' },
}

const mail = (
  <a href={`mailto:${PRIVACY_EMAIL}`} className="text-[#3ECF8E] hover:underline">{PRIVACY_EMAIL}</a>
)

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service">
      <Section title="1. Who provides time24">
        <p>
          time24 (the &ldquo;Service&rdquo;) is provided by <strong className="text-zinc-100">{CONTROLLER.name}</strong>,{' '}
          {CONTROLLER.address} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). Contact: {mail}.
        </p>
        <p>
          By creating an account or using the Service you agree to these Terms. Our{' '}
          <Link href="/privacy" className="text-[#3ECF8E] hover:underline">Privacy Policy</Link>{' '}
          explains how we handle personal data.
        </p>
      </Section>

      <Section title="2. The Service">
        <p>
          time24 is a personal task manager built on the Getting Things Done methodology. You can
          capture, process and organise tasks, projects and notes; review them weekly; keep a Success
          Diary; and, if you choose, connect Google Calendar, Google Chat and AI assistants such as
          Claude or ChatGPT. The Service is in public beta and is currently free. Features may change
          while we improve it.
        </p>
      </Section>

      <Section title="3. Who can use it">
        <p>
          You must be at least 16 years old. You confirm that the information you give us is
          accurate.
        </p>
      </Section>

      <Section title="4. Your account">
        <ul className="list-disc list-inside flex flex-col gap-1.5 text-zinc-400">
          <li>Keep your sign-in details safe; you are responsible for activity in your account.</li>
          <li>Tell us at {mail} if you suspect someone else has access.</li>
          <li>You can download your data and delete your account at any time in Settings.</li>
        </ul>
      </Section>

      <Section title="5. Acceptable use">
        <p>Do not use the Service to:</p>
        <ul className="list-disc list-inside flex flex-col gap-1.5 text-zinc-400">
          <li>break the law or infringe anyone&apos;s rights;</li>
          <li>try to access other users&apos; data or our systems without permission;</li>
          <li>upload malware or anything meant to cause harm;</li>
          <li>scrape or overload the Service, or use it to send spam;</li>
          <li>resell the Service without our written agreement;</li>
          <li>impersonate another person.</li>
        </ul>
      </Section>

      <Section title="6. Your content">
        <p>
          Everything you create stays yours. You give us a limited licence to store and process it
          only as needed to run the Service for you. You are responsible for the content you add,
          including information about other people: only capture what you are allowed to use.
        </p>
      </Section>

      <Section title="7. AI assistants and other integrations">
        <p>
          Integrations are optional. When you connect Google services or an AI assistant, you also
          use that provider&apos;s service under its own terms, and you instruct us to exchange the
          data described in the Privacy Policy with it. An AI assistant can add items to your Inbox,
          read your lists and propose changes; it cannot change or delete your tasks without your
          approval. AI output can be wrong: review what it captures and proposes. We are not
          responsible for third-party services, their availability or what they do with data you
          send them.
        </p>
      </Section>

      <Section title="8. Our rights">
        <p>
          The Service, its software and design belong to us and our licensors. These Terms do not
          give you rights to our name or logo.
        </p>
      </Section>

      <Section title="9. No warranty">
        <p>
          The Service is free and in beta, and is provided &ldquo;as is&rdquo;. We work to keep it
          available and your data safe, but we cannot promise it will be uninterrupted or error-free.
          Keep your own copy of anything critical; the export in Settings makes that easy.
        </p>
      </Section>

      <Section title="10. Liability">
        <p>
          To the extent the law allows, we are not liable for indirect or consequential loss, or for
          loss of data or profit, and our total liability is limited to USD 10, since the Service is
          free. Nothing in these Terms limits liability that cannot be limited by law, such as for
          intent or gross negligence, or your mandatory rights as a consumer.
        </p>
      </Section>

      <Section title="11. Ending the agreement">
        <p>
          You can stop at any time by deleting your account in Settings. Your data is then deleted
          as described in the Privacy Policy (backups within 30 days). We may suspend or close an
          account that seriously or repeatedly breaks these Terms; where reasonable we will warn you
          first and let you export your data.
        </p>
      </Section>

      <Section title="12. Law and disputes">
        <p>
          These Terms are governed by the law of Ukraine. If you are a consumer in the EU or
          elsewhere, you also keep the protection of the mandatory laws of the country where you
          live, and you may bring a claim in its courts.
        </p>
      </Section>

      <Section title="13. Changes">
        <p>
          If we change these Terms in a meaningful way, we update the date above and ask you to
          review and accept them the next time you open the app. If you do not agree, you can export
          your data and delete your account.
        </p>
      </Section>
    </LegalShell>
  )
}
