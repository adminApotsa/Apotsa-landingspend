import Link from 'next/link'
import Image from 'next/image'

const footerLinks = [
  {
    title: 'Products',
    links: [
      { label: 'Spend Management', href: '/products/spend-management' },
      { label: 'Corporate Cards', href: '/products/cards' },
      { label: 'Employee CRM', href: '#', muted: true },
      { label: 'Travel Management', href: '#', muted: true },
      { label: 'Pricing', href: '/pricing' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Customers', href: '/customers' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Help Center', href: '/help' },
      { label: 'API Reference', href: '/api-reference' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Security', href: '/security' },
      { label: 'DPA', href: '/dpa' },
    ],
  },
]

export function MarketingFooter() {
  return (
    <footer className="bg-white/70 border-t border-[rgba(21,28,42,0.09)] pt-20 pb-12 backdrop-blur-sm">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row gap-12 md:gap-24">
          <div className="md:w-52 shrink-0">
            <Link href="/">
              <Image
                src="/Apotsalogowithwordmark-blue.svg"
                alt="APOTSA"
                width={120}
                height={30}
                className="h-7 w-auto"
              />
            </Link>
            <p className="mt-4 text-sm text-[#b0aba6]" style={{ fontWeight: 300, lineHeight: 1.6 }}>
              Finance controls for modern teams. Spend, cards, reimbursements, and GST in one place.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 flex-1">
            {footerLinks.map((col) => (
              <div key={col.title}>
                <p className="text-xs uppercase tracking-widest text-[#b0aba6] mb-5">{col.title}</p>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm transition-colors"
                        style={{ color: link.muted ? '#e8e4e0' : '#6b6560' }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-[#f0ede9] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#b0aba6]" style={{ fontWeight: 300 }}>
            © 2026 APOTSA Technologies Pvt Ltd. Built in Bangalore.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-xs text-[#b0aba6] hover:text-[#6b6560] transition-colors">Privacy</Link>
            <Link href="/terms" className="text-xs text-[#b0aba6] hover:text-[#6b6560] transition-colors">Terms</Link>
            <Link href="/security" className="text-xs text-[#b0aba6] hover:text-[#6b6560] transition-colors">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
