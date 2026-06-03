import Link from 'next/link'
import { Receipt, CreditCard, Users, Plane } from 'lucide-react'
import { ProductCard } from '@/components/marketing/ProductCard'
import { BookDemoButton } from '@/components/BookDemoButton'

export default function ProductsPage() {
  return (
    <>
      {/* Hero */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm font-medium tracking-wide text-blue-600 uppercase">Products</p>
          <h1 className="text-5xl font-semibold text-stone-900 mt-3 max-w-3xl mx-auto leading-tight">
            Run every financial workflow on one platform
          </h1>
          <p className="text-xl text-stone-600 mt-6 max-w-2xl mx-auto leading-relaxed">
            From expense management to corporate cards. APOTSA replaces 5 tools with one.
          </p>
        </div>
      </section>

      {/* Product grid */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ProductCard
              icon={<Receipt className="h-8 w-8" />}
              name="Spend Management"
              description="The complete expense management solution for Indian companies. Submit, approve, and reimburse in minutes."
              status="Available now"
              statusColor="green"
              href="/products/spend-management"
              large
              features={[
                'AI-powered receipt extraction',
                'Multi-level approval workflows',
                'GSTR-2B reconciliation',
                'Instant UPI reimbursements',
              ]}
              ctaLabel="Learn more →"
              ctaHref="/products/spend-management"
            />
            <ProductCard
              icon={<CreditCard className="h-8 w-8" />}
              name="Corporate Cards"
              description="Issue physical and virtual cards with real-time controls. No personal guarantee. Coming Q2 2026."
              status="Coming Q2 2026"
              statusColor="amber"
              href="/products/cards"
              large
              features={[
                'Vendor-specific spending limits',
                'Category-based controls',
                'Real-time notifications',
                'Auto-categorization',
              ]}
              ctaLabel="Join waitlist →"
              ctaHref="/products/cards"
            />
            <ProductCard
              icon={<Users className="h-8 w-8" />}
              name="Employee CRM"
              description="Onboarding, payroll integration, and HR analytics. Manage your entire workforce in one place."
              status="Coming Q3 2026"
              statusColor="gray"
              disabled
              large
              features={[
                'Employee onboarding flows',
                'Payroll integration',
                'HR analytics dashboard',
                'Document management',
              ]}
            />
            <ProductCard
              icon={<Plane className="h-8 w-8" />}
              name="Travel Management"
              description="Policy-based booking with automatic expense linking. Travel smarter, spend less."
              status="Coming Q4 2026"
              statusColor="gray"
              disabled
              large
              features={[
                'Policy-based approvals',
                'Auto expense linking',
                'Preferred vendor rates',
                'Trip reporting',
              ]}
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-stone-900 text-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-semibold">Start with Spend Management today</h2>
          <p className="text-stone-300 mt-4">Free for teams under 10. No credit card required.</p>
          <BookDemoButton className="mt-8 inline-flex items-center bg-white text-stone-900 text-sm font-medium px-8 h-12 rounded-lg hover:bg-stone-100 transition-colors">
            See a demo
          </BookDemoButton>
        </div>
      </section>
    </>
  )
}
