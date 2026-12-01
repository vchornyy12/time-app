import type { Metadata } from 'next'
import { Logo } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Sign in',
  // Sign-in screens are not search results.
  robots: { index: false, follow: true },
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#181715] overflow-hidden px-4 py-12">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-72 left-1/2 -translate-x-1/2 w-[720px] h-[560px] rounded-full bg-[#3ECF8E]/10 blur-[130px]" />
      <div className="w-full max-w-md flex flex-col items-center gap-6">
        <Logo size="lg" />
        {children}
      </div>
    </div>
  )
}
