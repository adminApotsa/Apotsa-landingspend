'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronDown, X } from 'lucide-react'
import { BookDemoButton } from '@/components/BookDemoButton'

const products = [
  { name: 'Spend Management', href: '/products/spend-management', status: 'Available now', disabled: false },
  { name: 'Corporate Cards', href: '/products/cards', status: 'Coming Q2 2026', disabled: false },
  { name: 'Employee CRM', href: '#', status: 'Coming Q3 2026', disabled: true },
  { name: 'Travel Management', href: '#', status: 'Coming Q4 2026', disabled: true },
]

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <>
      <nav
        className="sticky top-0 z-50 h-16 transition-all duration-200"
        style={{
          borderBottom: scrolled ? '1px solid rgba(21, 28, 42, 0.09)' : '1px solid transparent',
          background: scrolled ? 'rgba(251, 250, 248, 0.84)' : 'rgba(251, 250, 248, 0.72)',
          backdropFilter: 'blur(18px)',
        }}
      >
        <div className="max-w-screen-2xl mx-auto px-6 md:px-10 h-full flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/Apotsalogowithwordmark-blue.svg"
              alt="APOTSA"
              width={128}
              height={32}
              className="h-7 w-auto"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-7">
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setProductsOpen((v) => !v)}
                className="flex items-center gap-1 text-sm text-[#6b6560] hover:text-[#0c0a08] transition-colors"
              >
                Products
                <ChevronDown
                  className="w-3.5 h-3.5 transition-transform duration-200"
                  style={{ transform: productsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </button>

              {productsOpen && (
                <div
                  className="absolute top-full mt-3 left-0 w-56 rounded-2xl p-2 bg-white"
                  style={{ border: '1px solid rgba(21, 28, 42, 0.09)', boxShadow: '0 20px 50px rgba(16,21,34,0.12)' }}
                >
                  {products.map((p) =>
                    p.disabled ? (
                      <div
                        key={p.name}
                        className="flex items-center justify-between px-3 py-2.5 rounded-lg opacity-40 cursor-not-allowed"
                      >
                        <span className="text-sm text-[#0c0a08]">{p.name}</span>
                        <span className="text-xs text-[#b0aba6]">{p.status}</span>
                      </div>
                    ) : (
                      <Link
                        key={p.name}
                        href={p.href}
                        onClick={() => setProductsOpen(false)}
                        className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#f7f5f2] transition-colors"
                      >
                        <span className="text-sm text-[#0c0a08]">{p.name}</span>
                        <span className="text-xs text-[#b0aba6]">{p.status}</span>
                      </Link>
                    )
                  )}
                  <div className="my-1 h-px bg-[#f0ede9]" />
                  <Link
                    href="/products"
                    onClick={() => setProductsOpen(false)}
                    className="flex items-center px-3 py-2.5 rounded-lg hover:bg-[#f7f5f2] transition-colors text-sm text-[#2D2DF1]"
                  >
                    View all products →
                  </Link>
                </div>
              )}
            </div>

            <Link href="/pricing" className="text-sm text-[#6b6560] hover:text-[#0c0a08] transition-colors">Pricing</Link>
            <Link href="/customers" className="text-sm text-[#6b6560] hover:text-[#0c0a08] transition-colors">Customers</Link>
            <Link href="/demo" className="text-sm text-[#6b6560] hover:text-[#0c0a08] transition-colors">Demo</Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/sign-in" className="text-sm text-[#6b6560] hover:text-[#0c0a08] transition-colors">Sign in</Link>
            <BookDemoButton className="text-sm font-medium px-4 h-9 rounded-full flex items-center bg-[#1747ff] text-white hover:bg-[#143ee0] transition-colors">
              See a demo
            </BookDemoButton>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-[#6b6560] hover:text-[#0c0a08]"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : (
              <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
                <path d="M0 1h18M0 7h18M0 13h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 pt-16 bg-white overflow-y-auto">
          <div className="px-6 py-8 flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <p className="text-xs uppercase tracking-widest text-[#b0aba6]">Products</p>
              {products.map((p) => (
                <Link
                  key={p.name}
                  href={p.disabled ? '#' : p.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between"
                  style={{ opacity: p.disabled ? 0.4 : 1, pointerEvents: p.disabled ? 'none' : 'auto' }}
                >
                  <span className="text-base text-[#0c0a08]">{p.name}</span>
                  <span className="text-xs text-[#b0aba6]">{p.status}</span>
                </Link>
              ))}
            </div>
            <div className="h-px bg-[#f0ede9]" />
            <div className="flex flex-col gap-4">
              {['Pricing', 'Customers', 'Demo'].map((label) => (
                <Link key={label} href={`/${label.toLowerCase()}`} onClick={() => setMobileOpen(false)}
                  className="text-base text-[#6b6560]">{label}</Link>
              ))}
            </div>
            <div className="h-px bg-[#f0ede9]" />
            <div className="flex flex-col gap-3">
              <Link href="/sign-in" onClick={() => setMobileOpen(false)}
                className="h-12 rounded-full border border-[rgba(21,28,42,0.09)] flex items-center justify-center text-sm text-[#0c0a08]">
                Sign in
              </Link>
              <BookDemoButton
                onClick={() => setMobileOpen(false)}
                className="h-12 w-full rounded-full flex items-center justify-center text-sm font-medium bg-[#1747ff] text-white"
              >
                See a demo
              </BookDemoButton>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
