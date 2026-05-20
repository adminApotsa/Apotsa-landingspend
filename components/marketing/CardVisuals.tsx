'use client'

import { motion } from 'framer-motion'

const cards = [
  { dept: 'Engineering', limit: '₹50,000', masked: '•••• •••• •••• 4521', gradient: 'from-stone-900 to-stone-700' },
  { dept: 'Sales', limit: '₹1,00,000', masked: '•••• •••• •••• 8832', gradient: 'from-blue-900 to-blue-700' },
  { dept: 'Marketing', limit: '₹75,000', masked: '•••• •••• •••• 1247', gradient: 'from-stone-800 to-stone-600' },
]

export function CardVisuals() {
  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-6">
      {cards.map((card, i) => (
        <motion.div
          key={card.dept}
          initial={{ y: 0, rotate: (i - 1) * 4 }}
          whileHover={{ y: -8, rotate: 0, scale: 1.04 }}
          transition={{ duration: 0.2 }}
          className={`relative w-72 rounded-2xl bg-gradient-to-br ${card.gradient} text-white p-6 shadow-xl cursor-pointer`}
          style={{ aspectRatio: '1.586' }}
        >
          <div className="absolute top-4 left-5 text-xs font-semibold tracking-widest opacity-70">APOTSA</div>
          <div className="absolute top-4 right-5 text-xs font-medium opacity-50">VISA</div>

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-semibold tracking-wide opacity-90">{card.dept}</span>
          </div>

          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
            <div>
              <div className="text-xs opacity-50 mb-1">Monthly limit</div>
              <div className="tabular-nums text-sm font-semibold">{card.limit}</div>
            </div>
            <div className="text-right">
              <div className="text-xs opacity-50 mb-1 font-mono">{card.masked}</div>
            </div>
          </div>

          <div className="absolute top-2 right-2 text-[9px] text-white opacity-20 font-medium rotate-12">
            Preview only
          </div>
        </motion.div>
      ))}
    </div>
  )
}
