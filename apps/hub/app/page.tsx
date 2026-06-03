'use client'

import { useEffect, useRef, useState } from 'react'
import { Sora, Questrial, DM_Sans, DM_Mono } from 'next/font/google'
import { BookDemoButton } from '@/components/BookDemoButton'
import './home.css'

/**
 * /home2 — faithful React port of the Apotsa Landing prototype
 * (design-bundle/test/project/Apotsa Landing.html).
 *
 * Single client component so the three interactive bits (accordion,
 * cycling card stack, scroll effects) stay co-located. All styling
 * lives in home2.css, scoped under `.h2`.
 */

const sora = Sora({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--font-sora', display: 'swap' })
const questrial = Questrial({ subsets: ['latin'], weight: ['400'], variable: '--font-questrial', display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '700'], variable: '--font-dm-sans-h2', display: 'swap' })
const dmMono = DM_Mono({ subsets: ['latin'], weight: ['400'], variable: '--font-dm-mono', display: 'swap' })

const BrandMark = () => (
  <svg className="brand-mark" viewBox="0 0 26 22" fill="#1747FF" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 5 L16 0 L16 22 L0 18 Z" />
    <rect x="17.8" y="0.5" width="1.8" height="21" rx="0.4" />
    <rect x="21.6" y="1" width="1.7" height="20.5" rx="0.4" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 8 6" fill="none">
    <path d="M1 3l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const accordionItems = [
  {
    title: 'Spend Management',
    when: 'Available now',
    sub: 'Set policy once, then let the system route the rest.',
    bullets: [
      'AI receipt capture from photo, email, or WhatsApp',
      'Amount- and department-based approval routing',
      'GSTR-2B reconciliation with auto-match suggestions',
      'Bulk UPI payouts with 10-second settlement',
      'One-click export into accounting tools',
    ],
    learnMore: true,
  },
  {
    title: 'Corporate Cards',
    when: 'Q2 2026',
    sub: 'Issue, freeze, and reconcile cards from the same place spend policy lives.',
    bullets: [
      'Physical and virtual issuance in minutes',
      'Per-card and per-merchant limits',
      'Auto-categorised statements with receipts attached',
    ],
    learnMore: false,
  },
  {
    title: 'Employee CRM',
    when: 'Available now',
    sub: 'One employee record, used by every finance workflow.',
    bullets: [
      'HRIS sync with role-based spend policy',
      'Onboarding and offboarding automations',
      'Bank, KYC, and tax details in one secure vault',
    ],
    learnMore: false,
  },
  {
    title: 'Travel Management',
    when: 'Q4 2026',
    sub: 'Bookings, policy and reimbursements stitched into one trip.',
    bullets: [
      'Self-serve booking inside policy guardrails',
      'Per-diem rules with auto reimbursement',
      'Trip-level reporting back to GL',
    ],
    learnMore: false,
  },
]

export default function Home2Page() {
  // accordion: spend management open by default
  const [openItem, setOpenItem] = useState<number>(0)

  // visibility cards: cycle offset 0..2 every 3.2s, pause on hover, click swaps to front
  const [offset, setOffset] = useState(0)
  const pausedRef = useRef(false)
  const positions = ['pos-back', 'pos-middle', 'pos-front'] as const
  const cardPos = (i: number) => positions[(i + offset) % 3]

  useEffect(() => {
    const id = setInterval(() => {
      if (pausedRef.current) return
      setOffset((o) => (o + 1) % 3)
    }, 3200)
    return () => clearInterval(id)
  }, [])

  // scroll progress bar
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const update = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      const p = max > 0 ? (h.scrollTop / max) * 100 : 0
      setProgress(p)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  // scroll reveal — fade-up on intersection
  useEffect(() => {
    const items = document.querySelectorAll('.h2 .reveal')
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const swapToFront = (i: number) => {
    if (cardPos(i) === 'pos-front') return
    // we want positions[(i + offset) % 3] === 'pos-front' (index 2)
    setOffset((2 - i + 3) % 3)
  }

  const accordionToggle = (i: number) => setOpenItem(openItem === i ? -1 : i)

  return (
    <div className={`h2 ${sora.variable} ${questrial.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <div className="scrollbar" style={{ width: `${progress}%` }} />
      <div className="page">
        {/* NAV */}
        <nav className="nav">
          <div className="inner">
            <a className="brand" href="/">
              <BrandMark />
              Apotsa
            </a>
            <div className="nav-menu">
              <div className="nav-item has-mega">
                <a href="/products">
                  Products <span className="caret" />
                </a>
                <div className="mega" role="menu">
                  <div className="mega-grid">
                    <div className="mega-col">
                      <div className="mega-col-lbl">Spend</div>
                      <a className="mega-item" href="/products/spend-management">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="12" height="10" rx="1.5" />
                            <path d="M3 8h12" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">Spend Management</div>
                          <div className="mega-s">Capture, route and pay in one flow</div>
                        </div>
                      </a>
                      <a className="mega-item" href="/products/cards">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2.5" y="5" width="13" height="8" rx="1.5" />
                            <path d="M2.5 8h13" />
                            <path d="M5 11h2" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">
                            Corporate Cards <span className="when">Q2 2026</span>
                          </div>
                          <div className="mega-s">Issue, freeze, reconcile in one place</div>
                        </div>
                      </a>
                      <a className="mega-item" href="/products">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 9a6 6 0 0 1 10-4.5" />
                            <path d="M13 2v3h-3" />
                            <path d="M15 9a6 6 0 0 1-10 4.5" />
                            <path d="M5 16v-3h3" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">Reimbursements</div>
                          <div className="mega-s">Same-day UPI payouts</div>
                        </div>
                      </a>
                    </div>
                    <div className="mega-col">
                      <div className="mega-col-lbl">Compliance</div>
                      <a className="mega-item" href="/products">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3.5" y="2.5" width="11" height="13" rx="1.5" />
                            <path d="M6 7l1.5 1.5L11 5.5" />
                            <path d="M6 11h6" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">GST Reconciliation</div>
                          <div className="mega-s">Auto-match GSTR-2B, recover ITC</div>
                        </div>
                      </a>
                      <a className="mega-item" href="/products">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="9" cy="9" r="6.5" />
                            <path d="M6 9l2 2 4-4" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">Approvals</div>
                          <div className="mega-s">Policy-based routing &amp; exceptions</div>
                        </div>
                      </a>
                      <a className="mega-item" href="/products">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 3h5l3 3v9H5z" />
                            <path d="M7 8h5" />
                            <path d="M7 11h3" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">Audit Trails</div>
                          <div className="mega-s">Every action, exportable</div>
                        </div>
                      </a>
                    </div>
                    <div className="mega-col">
                      <div className="mega-col-lbl">Workforce</div>
                      <a className="mega-item" href="/products">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="9" cy="6.5" r="2.5" />
                            <path d="M4 15c.6-2.5 2.6-4 5-4s4.4 1.5 5 4" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">
                            Employee CRM <span className="when">Q3 2026</span>
                          </div>
                          <div className="mega-s">One record across every workflow</div>
                        </div>
                      </a>
                      <a className="mega-item" href="/products">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2.5 11l13-6-3 11-3-4.5z" />
                            <path d="M9.5 11.5L13 8" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">
                            Travel Management <span className="when">Q4 2026</span>
                          </div>
                          <div className="mega-s">Bookings, per-diem, GL in one trip</div>
                        </div>
                      </a>
                      <a className="mega-item" href="/products">
                        <span className="mega-ic">
                          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="12" height="12" rx="1.5" />
                            <path d="M3 7h12" />
                            <path d="M7 3v12" />
                          </svg>
                        </span>
                        <div>
                          <div className="mega-t">Integrations</div>
                          <div className="mega-s">ERPs, payroll, accounting</div>
                        </div>
                      </a>
                    </div>
                    <a className="mega-feat" href="/products/cards">
                      <div>
                        <div className="mega-feat-tag">Featured · Q2 2026</div>
                        <div className="mega-feat-title">Corporate Cards are coming.</div>
                        <div className="mega-feat-sub">Issue cards in minutes with the same policy engine that runs your spend.</div>
                      </div>
                      <span className="mega-feat-cta">
                        Join the waitlist <span className="btn-arrow" />
                      </span>
                    </a>
                  </div>
                </div>
              </div>
              <a href="/pricing">Pricing</a>
              <a href="/customers">Customers</a>
              <a href="/demo">Demo</a>
            </div>
            <div className="nav-ctas">
              <a className="signin" href="/sign-in">Sign in</a>
              <BookDemoButton className="btn btn-primary">
                See a demo <span className="btn-arrow" />
              </BookDemoButton>
            </div>
          </div>
        </nav>

        {/* HERO */}
        <section className="hero">
          <div className="hero-grid">
            <span className="tag reveal">FINANCE OPERATIONS, SIMPLIFIED</span>
            <h1 className="headline reveal delay-1">
              The finance stack<br />
              that keeps pace with<br />
              how teams move.
            </h1>
            <p className="lede reveal delay-2">
              APOTSA brings spend policy, approvals, cards, reimbursements, and GST reconciliation into one operating layer, so finance can move faster
              without losing control.
            </p>
            <div className="hero-ctas reveal delay-3">
              <BookDemoButton className="btn btn-primary btn-lg">
                See a demo <span className="btn-arrow" />
              </BookDemoButton>
              <a className="btn btn-ghost btn-lg" href="/demo">Book a demo</a>
            </div>
            <div className="hero-note reveal delay-4">A 30-minute walkthrough on your own workflows · No card required</div>
          </div>
        </section>

        {/* STRIP */}
        <div className="strip">
          <div className="strip-track">
            <span>
              Policy Controls<i className="dot" />Fast Reimbursements<i className="dot" />GST Ready Workflows<i className="dot" />Bulk UPI Payouts<i className="dot" />Audit Trails<i className="dot" />Corporate Cards<i className="dot" />
            </span>
            <span>
              Policy Controls<i className="dot" />Fast Reimbursements<i className="dot" />GST Ready Workflows<i className="dot" />Bulk UPI Payouts<i className="dot" />Audit Trails<i className="dot" />Corporate Cards<i className="dot" />
            </span>
          </div>
        </div>

        {/* NEWSLETTER */}
        <section className="news">
          <div className="news-card reveal">
            <div>
              <h2>
                See the rollout, pricing<br />
                and product updates first.
              </h2>
              <p>Early access to new modules, launch announcements, and implementation notes.</p>
            </div>
            <form
              className="news-form"
              onSubmit={(e) => {
                e.preventDefault()
                const btn = e.currentTarget.querySelector('button')
                if (btn) btn.textContent = 'Thanks'
              }}
            >
              <input className="news-input" placeholder="Enter work email" type="email" required />
              <button className="news-submit" type="submit">Get access</button>
            </form>
          </div>
        </section>

        {/* VISIBILITY */}
        <section className="visibility">
          <div className="section-rail">—— 01 / Visibility</div>
          <div className="visibility-inner">
            <div className="vis-copy reveal">
              <span className="tag lower">Visibility</span>
              <h3>
                See every rupee<br />
                before it moves.
              </h3>
              <p>
                Set limits, route exceptions, and keep the full approval trail visible. Finance stays in control without asking for screenshots or status
                updates.
              </p>
              <div className="vis-stat">
                <div className="num">₹2.4L</div>
                <div className="lbl">avg ITC recovered per company per year</div>
              </div>
            </div>

            <div
              className="vis-cards reveal delay-2"
              onMouseEnter={() => {
                pausedRef.current = true
              }}
              onMouseLeave={() => {
                pausedRef.current = false
              }}
            >
              {/* approval queue */}
              <div className={`vcard card-queue ${cardPos(0)}`} onClick={() => swapToFront(0)}>
                <div className="inner">
                  <div className="row">
                    <span>Approval Queue</span>
                    <span>95% matched</span>
                  </div>
                  <div className="queue-rows">
                    <div className="queue-row"><span>AWS India</span><span className="amt">₹48,200</span></div>
                    <div className="queue-row"><span>Razorpay</span><span className="amt">₹48,200</span></div>
                    <div className="queue-row"><span>Swiggy Biz</span><span className="amt">₹48,200</span></div>
                    <div className="queue-row"><span>Airtel Corp</span><span className="amt">₹48,200</span></div>
                  </div>
                </div>
              </div>
              {/* payout */}
              <div className={`vcard card-payout ${cardPos(1)}`} onClick={() => swapToFront(1)}>
                <div className="inner">
                  <div className="row">
                    <span>Bulk Payout · May 2026</span>
                    <span className="green">
                      Settled
                      <span className="check"><CheckIcon /></span>
                    </span>
                  </div>
                  <div className="payout-lbl">Total disbursed</div>
                  <div className="payout-amt">₹18.4L</div>
                  <div className="payout-bar">
                    <span>438 employees</span>
                    <span>10 seconds</span>
                  </div>
                </div>
              </div>
              {/* dinner */}
              <div className={`vcard card-dinner ${cardPos(2)}`} onClick={() => swapToFront(2)}>
                <div className="inner">
                  <div className="row">
                    <span>Client dinner</span>
                    <span>Step 3 of 4</span>
                  </div>
                  <div style={{ textAlign: 'right', marginTop: 4 }}>
                    <span className="pill">Pending</span>
                  </div>
                  <div className="dinner-lbl">Expense Amount</div>
                  <div className="dinner-amt">Rs12,400</div>
                  <div className="steps">
                    <div className="step">
                      <span className="step-dot done"><CheckIcon /></span>
                      <span className="step-label">Expense submitted</span>
                    </div>
                    <div className="step">
                      <span className="step-dot done"><CheckIcon /></span>
                      <span className="step-label">Manager review</span>
                    </div>
                    <div className="step">
                      <span className="step-dot next"><i /></span>
                      <span className="step-label muted">Finance review</span>
                    </div>
                    <div className="step">
                      <span className="step-dot next" />
                      <span className="step-label muted">UPI payout</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT SUITE */}
        <section className="suite">
          <div className="section-rail">—— 02 / Product Suite</div>
          <div className="suite-header">
            <div className="suite-header-inner reveal">
              <span className="tag">PRODUCT SUITE</span>
              <h2>
                One system for spend,<br />
                cards, approvals, and<br />
                close.
              </h2>
              <p>Use one operating layer to keep policy, payments, and reconciliation aligned as the company scales.</p>
            </div>
          </div>

          <div className="container">
            <div className="suite-card reveal delay-2">
              <div className="suite-card-inner">
                <div className="accordion">
                  {accordionItems.map((item, i) => (
                    <div key={item.title} className={`acc-item ${openItem === i ? 'open' : ''}`}>
                      <div className="acc-head" onClick={() => accordionToggle(i)}>
                        <div className="acc-title">
                          {item.title} <span className="when">{item.when}</span>
                        </div>
                        <button className="acc-toggle" aria-label="toggle" />
                      </div>
                      <div className="acc-body">
                        <div className="acc-body-inner">
                          <div className="left">
                            <div className="sub">{item.sub}</div>
                            <ul className="acc-list">
                              {item.bullets.map((b) => <li key={b}>{b}</li>)}
                            </ul>
                            {item.learnMore && <a className="learn" href="/products/spend-management">Learn more →</a>}
                          </div>
                          <div className="right">
                            <div className="acc-image" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ENTERPRISE */}
        <section className="ent">
          <div className="section-rail">—— 03 / Enterprise</div>
          <div className="ent-inner">
            <div className="ent-head reveal">
              <div>
                <span className="tag lower">Enterprise</span>
                <h2>
                  Controls for every stage of<br />
                  finance ops.
                </h2>
              </div>
              <div className="right">For teams that need permissions, auditability, and rollout support without slowing the business down.</div>
            </div>

            <div className="ent-grid">
              {[
                { t: 'SSO / SAML', d: 'Connect to Okta, Google Workspace, or Azure AD with one login for the whole finance stack.' },
                { t: 'Custom integrations', d: 'REST API and webhooks for ERP, payroll, accounting, and internal workflows.' },
                { t: 'Dedicated support', d: 'Named CSM, implementation help, and direct access to the engineering team.' },
                { t: 'Audit logs', d: 'Every action, approver, and payout recorded in a clean exportable audit trail.' },
                { t: 'Advanced analytics', d: 'Spend by department, vendor, category, and GL code with dashboards on request.' },
                { t: '99.9% uptime SLA', d: "Month-end won't wait. Guaranteed uptime, with credits if we miss the mark." },
              ].map((c, i) => (
                <div key={c.t} className={`ent-cell reveal delay-${i + 1}`}>
                  <h4>{c.t}</h4>
                  <p>{c.d}</p>
                </div>
              ))}
            </div>

            <div className="ent-ctas">
              <BookDemoButton className="btn btn-primary btn-lg">Talk to sales</BookDemoButton>
              <a className="link" href="/pricing">
                View Pricing <span className="btn-arrow" />
              </a>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="testim">
          <div className="section-rail">—— 04 / Field Notes</div>
          <h2 className="reveal">From the Field</h2>
          <div className="testim-grid">
            {[
              {
                stat: '3 days → 4 hrs',
                lbl: 'month-end close',
                quote: '“We cut our month-end close from 3 days to 4 hours. The new approval flow keeps our finance team focused on exceptions, not admin.”',
                name: 'Priya Sharma',
                role: 'CFO · Techvantage Pvt Ltd',
              },
              {
                stat: 'Same day',
                lbl: 'reimbursments',
                quote: '“Employees forward the bill once and the workflow does the rest. Reimbursements now happen the same day without chasing anyone.”',
                name: 'Rahul Mehta',
                role: 'Finance Manager · GrowthPeak Solutions',
              },
              {
                stat: '₹3.2L',
                lbl: 'ITC recovered',
                quote: '“The GST matching surfaced credits we would have missed. It paid for the rollout in the first quarter.”',
                name: 'Anjali Patel',
                role: 'Co-founder · ScaleUp India',
              },
            ].map((t, i) => (
              <div key={t.name} className={`tcard reveal delay-${i + 1}`}>
                <div>
                  <div className="stat">{t.stat}</div>
                  <div className="stat-lbl">{t.lbl}</div>
                </div>
                <div>
                  <blockquote>{t.quote}</blockquote>
                  <div className="who">
                    <div className="name">{t.name}</div>
                    <div className="role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="cta">
          <div className="cta-inner reveal">
            <span className="tag lower">get started</span>
            <h2>
              Move finance forward<br />
              without the handoffs.
            </h2>
            <p>
              Start with a tighter workflow, cleaner audit trail,<br />
              and faster payouts.
            </p>
            <div className="cta-ctas">
              <BookDemoButton className="btn btn-primary btn-lg">
                See a demo <span className="btn-arrow" />
              </BookDemoButton>
              <a className="btn btn-ghost btn-lg" href="/demo">Book a demo</a>
            </div>
            <div className="cta-meta">Spend policy · Approvals · Cards · GST · Built in Bangalore</div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="foot">
          <div className="foot-inner">
            <div>
              <a className="brand" href="/">
                <BrandMark />
                Apotsa
              </a>
              <p className="about">Finance controls for modern teams. Spend, cards, reimbursements, and GST in one place.</p>
            </div>
            <div>
              <h5>Products</h5>
              <ul>
                <li><a href="/products/spend-management">Spend Management</a></li>
                <li><a href="/products/cards">Corporate Cards</a></li>
                <li><a className="soon" href="#">Employee CRM</a></li>
                <li><a className="soon" href="#">Travel Management</a></li>
                <li><a href="/pricing">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h5>Company</h5>
              <ul>
                <li><a href="/about">About</a></li>
                <li><a href="/customers">Customers</a></li>
                <li><a href="/careers">Careers</a></li>
                <li><a href="/contact">Contact</a></li>
              </ul>
            </div>
            <div>
              <h5>Resources</h5>
              <ul>
                <li><a href="/docs">Documentation</a></li>
                <li><a href="/help">Help Center</a></li>
                <li><a href="/api-reference">API Reference</a></li>
                <li><a href="/changelog">Changelog</a></li>
              </ul>
            </div>
            <div>
              <h5>Legal</h5>
              <ul>
                <li><a href="/privacy">Privacy Policy</a></li>
                <li><a href="/terms">Terms of Service</a></li>
                <li><a href="/security">Security</a></li>
                <li><a href="/dpa">DPA</a></li>
              </ul>
            </div>
          </div>
          <div className="foot-bottom">
            <div>© 2026 APOTSA Technologies Pvt Ltd. Built in Bangalore.</div>
            <div className="links">
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
              <a href="/security">Security</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
