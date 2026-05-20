'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'

interface ProductCardProps {
  icon: React.ReactNode
  name: string
  description: string
  status: string
  statusColor: 'green' | 'amber' | 'gray'
  href?: string
  disabled?: boolean
  footer?: string
  large?: boolean
  features?: string[]
  ctaLabel?: string
  ctaHref?: string
}

const statusStyles = {
  green: 'bg-green-50 text-green-700',
  amber: 'bg-amber-50 text-amber-700',
  gray: 'bg-stone-100 text-stone-500',
}

export function ProductCard({
  icon,
  name,
  description,
  status,
  statusColor,
  href,
  disabled,
  footer,
  large,
  features,
  ctaLabel,
  ctaHref,
}: ProductCardProps) {
  const card = (
    <div
      className={`relative p-8 border border-stone-200 rounded-2xl bg-white h-full flex flex-col ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="text-blue-600">{icon}</div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[statusColor]}`}>
          {status}
        </span>
      </div>

      <h3 className={`font-semibold text-stone-900 mt-6 ${large ? 'text-2xl' : 'text-xl'}`}>{name}</h3>
      <p className="text-stone-600 mt-2 leading-relaxed flex-1">{description}</p>

      {features && features.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-stone-600">
              <span className="text-green-500 mt-0.5">✓</span>
              {f}
            </li>
          ))}
        </ul>
      )}

      {(footer || ctaLabel) && (
        <div className="mt-6">
          {ctaLabel && ctaHref ? (
            href ? (
              <span className="text-sm font-medium text-blue-600">{ctaLabel}</span>
            ) : (
              <Link
                href={ctaHref}
                className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                {ctaLabel}
              </Link>
            )
          ) : footer ? (
            <span className="text-sm text-stone-500">{footer}</span>
          ) : null}
        </div>
      )}
    </div>
  )

  if (disabled) return card

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
      transition={{ duration: 0.15 }}
      className="h-full"
    >
      {href ? <Link href={href} className="block h-full">{card}</Link> : card}
    </motion.div>
  )
}
