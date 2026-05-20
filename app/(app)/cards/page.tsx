import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { cardWaitlist } from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { CardsWaitlist } from './CardsWaitlist'

export default async function CardsPage() {
  const user = await requireUser()

  let alreadyJoined = false
  try {
    const [entry] = await db
      .select({ id: cardWaitlist.id })
      .from(cardWaitlist)
      .where(and(eq(cardWaitlist.companyId, user.companyId), eq(cardWaitlist.email, user.email)))
      .limit(1)
    alreadyJoined = !!entry
  } catch {}

  return (
    <div>
      <div className="mb-8">
        <div className="inline-flex items-center h-6 px-3 bg-amber-100 text-amber-700 rounded-full text-xs font-medium mb-4">
          Coming Q2 2026
        </div>
        <h1 className="text-2xl font-semibold text-stone-900">Corporate Cards</h1>
        <p className="text-stone-500 mt-1 text-sm">Issue virtual and physical cards with department-level controls</p>
      </div>

      {/* Card visuals */}
      <div className="flex gap-4 mb-12 overflow-x-auto pb-2">
        {[
          { dept: 'Engineering', limit: '₹50,000', last4: '4821', gradient: 'from-stone-900 to-stone-700' },
          { dept: 'Sales', limit: '₹1,00,000', last4: '3917', gradient: 'from-blue-900 to-blue-700' },
          { dept: 'Marketing', limit: '₹75,000', last4: '2204', gradient: 'from-purple-900 to-purple-700' },
        ].map((card, i) => (
          <div
            key={i}
            className={`shrink-0 w-72 aspect-[1.586/1] rounded-2xl bg-gradient-to-br ${card.gradient} text-white p-5 flex flex-col justify-between shadow-lg select-none relative overflow-hidden`}
          >
            <div className="absolute top-3 right-4 text-xs font-light opacity-60">Preview only</div>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-light opacity-70">APOTSA</p>
                <p className="text-sm font-semibold mt-0.5">{card.dept}</p>
              </div>
              <span className="text-xs font-mono opacity-60">VISA</span>
            </div>
            <div>
              <p className="font-mono text-sm tracking-widest opacity-80">•••• •••• •••• {card.last4}</p>
              <p className="text-xs opacity-60 mt-1">Limit: {card.limit} / mo</p>
            </div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { title: 'Vendor-specific limits', desc: 'Lock cards to specific merchants or categories. No surprise charges.' },
          { title: 'Real-time notifications', desc: 'Every transaction triggers an instant notification. Full visibility.' },
          { title: 'Auto-categorization', desc: 'Transactions are categorized automatically. GST captured at source.' },
          { title: 'Department-level cards', desc: 'Issue separate cards per department. Budget enforcement built-in.' },
          { title: 'No personal liability', desc: 'Corporate cards linked to your company, not personal credit.' },
          { title: 'Virtual cards instant', desc: 'Issue virtual cards in seconds for online purchases.' },
        ].map(f => (
          <div key={f.title} className="bg-white rounded-2xl border border-stone-200 p-5">
            <h3 className="font-semibold text-stone-900 text-sm">{f.title}</h3>
            <p className="text-stone-500 text-sm mt-1">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Waitlist */}
      <div className="bg-white rounded-2xl border border-stone-200 p-8 max-w-md">
        <h2 className="font-semibold text-stone-900 mb-2">Join the waitlist</h2>
        <p className="text-stone-500 text-sm mb-6">Be the first to know when corporate cards launch.</p>
        <CardsWaitlist companyId={user.companyId} email={user.email} alreadyJoined={alreadyJoined} />
      </div>
    </div>
  )
}
