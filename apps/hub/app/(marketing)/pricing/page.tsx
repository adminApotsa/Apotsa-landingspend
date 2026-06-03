import Link from 'next/link'
import React from 'react'
import { BookDemoButton } from '@/components/BookDemoButton'

export const metadata = {
  title: 'Pricing — APOTSA',
  description: 'Simple pricing for every team. Start free, scale when ready.',
}

const plans = [
  { id: 'starter', name: 'Starter', price: '₹0', per: '/ month', tagline: 'For teams under 10' },
  { id: 'growth', name: 'Growth', price: '₹499', per: '/ user / month', tagline: 'For growing companies', featured: true },
  { id: 'enterprise', name: 'Enterprise', price: 'Custom', per: '', tagline: 'For 100+ employees' },
]

type FeatureValue = string | boolean | 'coming_soon'

interface FeatureRow {
  label: string
  starter: FeatureValue
  growth: FeatureValue
  enterprise: FeatureValue
}

interface FeatureGroup {
  group: string
  rows: FeatureRow[]
}

const featureGroups: FeatureGroup[] = [
  {
    group: 'Team & Usage',
    rows: [
      { label: 'Employees', starter: 'Up to 10', growth: 'Unlimited', enterprise: 'Unlimited' },
      { label: 'Expenses per month', starter: '50', growth: 'Unlimited', enterprise: 'Unlimited' },
      { label: 'Storage', starter: '5 GB', growth: '50 GB', enterprise: 'Unlimited' },
    ],
  },
  {
    group: 'Expense Management',
    rows: [
      { label: 'Expense submission', starter: true, growth: true, enterprise: true },
      { label: 'AI receipt extraction', starter: '10/month', growth: true, enterprise: true },
      { label: 'Draft saving', starter: true, growth: true, enterprise: true },
      { label: 'Category management', starter: true, growth: true, enterprise: true },
      { label: 'Bulk import (CSV)', starter: false, growth: true, enterprise: true },
    ],
  },
  {
    group: 'Approvals',
    rows: [
      { label: 'Basic approvals', starter: true, growth: true, enterprise: true },
      { label: 'Multi-level approvals', starter: false, growth: true, enterprise: true },
      { label: 'Auto-approve rules', starter: false, growth: true, enterprise: true },
      { label: 'Custom approval chains', starter: false, growth: false, enterprise: true },
    ],
  },
  {
    group: 'GST Reconciliation',
    rows: [
      { label: 'GSTR-2B upload', starter: false, growth: true, enterprise: true },
      { label: 'Auto-matching', starter: false, growth: true, enterprise: true },
      { label: 'Section 17(5) blocking', starter: false, growth: true, enterprise: true },
      { label: 'Tally export', starter: false, growth: true, enterprise: true },
    ],
  },
  {
    group: 'Cards (Coming Q2)',
    rows: [
      { label: 'Virtual cards', starter: 'coming_soon', growth: 'coming_soon', enterprise: 'coming_soon' },
      { label: 'Physical cards', starter: false, growth: 'coming_soon', enterprise: 'coming_soon' },
      { label: 'Card controls', starter: false, growth: 'coming_soon', enterprise: 'coming_soon' },
    ],
  },
  {
    group: 'Support',
    rows: [
      { label: 'Email support', starter: true, growth: true, enterprise: true },
      { label: 'Priority support', starter: false, growth: true, enterprise: true },
      { label: 'Dedicated account manager', starter: false, growth: false, enterprise: true },
      { label: 'SLA guarantee', starter: false, growth: false, enterprise: true },
    ],
  },
  {
    group: 'Integrations',
    rows: [
      { label: 'Tally integration', starter: false, growth: true, enterprise: true },
      { label: 'Cashfree payouts', starter: true, growth: true, enterprise: true },
      { label: 'SSO (SAML)', starter: false, growth: false, enterprise: true },
      { label: 'API access', starter: false, growth: false, enterprise: true },
      { label: 'Custom integrations', starter: false, growth: false, enterprise: true },
    ],
  },
]

function FeatureCell({ value }: { value: FeatureValue }) {
  if (value === true) return <span className="text-green-500 text-base">✓</span>
  if (value === false) return <span className="text-stone-300 text-base">✗</span>
  if (value === 'coming_soon') return <span className="text-xs text-amber-600 font-medium">Coming soon</span>
  return <span className="text-sm text-stone-600">{value}</span>
}

const faq = [
  {
    q: 'Can I switch plans?',
    a: 'Yes. You can upgrade or downgrade at any time. Changes take effect immediately. We\'ll prorate the difference.',
  },
  {
    q: 'What happens when I exceed the Starter limits?',
    a: 'You\'ll get a notification when you approach your limits. You can upgrade to Growth at any time to remove them.',
  },
  {
    q: 'Is there a free trial for Growth?',
    a: 'Yes. Growth includes a 14-day free trial with full access. No credit card required.',
  },
  {
    q: 'How does per-user pricing work?',
    a: 'You\'re billed for active users (employees who submitted at least one expense that month). Inactive users are not counted.',
  },
  {
    q: 'Do you offer annual discounts?',
    a: 'Yes. Annual plans get 2 months free (effectively ~17% off). Contact us for Enterprise annual pricing.',
  },
]

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h1 className="text-5xl font-semibold text-stone-900">Simple pricing. Scale when ready.</h1>
          <p className="text-xl text-stone-600 mt-6 max-w-xl mx-auto">Start free. Upgrade when you need GST automation.</p>
        </div>
      </section>

      {/* Plan cards */}
      <section className="pb-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`p-8 rounded-2xl relative ${
                  plan.featured
                    ? 'border-2 border-blue-600'
                    : 'border border-stone-200'
                }`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                    Most popular
                  </span>
                )}
                <div className="text-sm font-medium text-stone-900">{plan.name}</div>
                <div className="tabular-nums text-4xl font-semibold text-stone-900 mt-4">{plan.price}</div>
                {plan.per && <div className="text-sm text-stone-500 mt-1">{plan.per}</div>}
                <div className="text-sm text-stone-600 mt-2">{plan.tagline}</div>

                <div className="mt-8">
                  {plan.id === 'starter' && (
                    <BookDemoButton className="w-full h-10 border border-stone-200 rounded-lg text-sm font-medium text-stone-700 hover:border-stone-300 transition-colors flex items-center justify-center">
                      See a demo
                    </BookDemoButton>
                  )}
                  {plan.id === 'growth' && (
                    <BookDemoButton className="w-full h-10 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center">
                      See a demo
                    </BookDemoButton>
                  )}
                  {plan.id === 'enterprise' && (
                    <Link href="/demo" className="w-full h-10 border border-stone-200 rounded-lg text-sm font-medium text-stone-700 hover:border-stone-300 transition-colors flex items-center justify-center">
                      Book a demo
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-16 bg-white border-y border-stone-100">
        <div className="max-w-6xl mx-auto px-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-stone-200">
                <th className="text-left py-4 pr-6 text-stone-500 font-medium w-64">Feature</th>
                <th className="text-center py-4 px-6 text-stone-700 font-semibold">Starter</th>
                <th className="text-center py-4 px-6 text-blue-600 font-semibold">Growth</th>
                <th className="text-center py-4 px-6 text-stone-700 font-semibold">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {featureGroups.map((group) => (
                <React.Fragment key={group.group}>
                  <tr className="border-t border-stone-100">
                    <td colSpan={4} className="py-4 pr-6">
                      <span className="text-xs font-semibold text-stone-900 uppercase tracking-wide">{group.group}</span>
                    </td>
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.label} className="border-t border-stone-50 hover:bg-stone-50">
                      <td className="py-3 pr-6 text-stone-700">{row.label}</td>
                      <td className="text-center py-3 px-6"><FeatureCell value={row.starter} /></td>
                      <td className="text-center py-3 px-6 bg-blue-50/40"><FeatureCell value={row.growth} /></td>
                      <td className="text-center py-3 px-6"><FeatureCell value={row.enterprise} /></td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-semibold text-stone-900 text-center">Frequently asked questions</h2>
          <div className="mt-12 space-y-8">
            {faq.map(({ q, a }) => (
              <div key={q} className="border-b border-stone-100 pb-8 last:border-0">
                <h3 className="font-semibold text-stone-900">{q}</h3>
                <p className="text-stone-600 mt-3 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-stone-900 text-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-semibold">Start free today</h2>
          <p className="text-stone-300 mt-4">Free for teams under 10. No credit card required.</p>
          <BookDemoButton className="mt-8 inline-flex items-center bg-white text-stone-900 text-sm font-medium px-8 h-12 rounded-lg hover:bg-stone-100 transition-colors">
            See a demo
          </BookDemoButton>
        </div>
      </section>
    </>
  )
}
