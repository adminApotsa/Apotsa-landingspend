import { Sora, Questrial, DM_Sans, DM_Mono } from 'next/font/google'
import { SiteNav, SiteFooter } from '@/components/site/SiteChrome'
import '../home.css'
import './landing.css'

// Same font set the home page uses, with the same CSS-variable names, so the
// shared `.h2` chrome (SiteNav/SiteFooter) renders identically here.
const sora = Sora({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-sora', display: 'swap' })
const questrial = Questrial({ subsets: ['latin'], weight: ['400'], variable: '--font-questrial', display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '700'], variable: '--font-dm-sans-h2', display: 'swap' })
const dmMono = DM_Mono({ subsets: ['latin'], weight: ['400'], variable: '--font-dm-mono', display: 'swap' })

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`marketing-landing ${sora.variable} ${questrial.variable} ${dmSans.variable} ${dmMono.variable} min-h-screen flex flex-col`}
    >
      <SiteNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  )
}
