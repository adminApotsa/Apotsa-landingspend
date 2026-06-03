import { BookDemoButton } from '@/components/BookDemoButton'

// Shared site chrome (nav + footer) that reuses the home page's exact styling.
// Each is wrapped in `.h2` so the `.h2 .nav` / `.h2 .foot` rules in app/home.css
// apply — giving marketing pages chrome identical to the home page. The body
// content stays outside `.h2`, so home.css's `.h2 a`/`.h2 button` resets don't
// touch Tailwind-styled page bodies.

const BrandMark = () => (
  <svg className="brand-mark" viewBox="0 0 26 22" fill="#1747FF" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 5 L16 0 L16 22 L0 18 Z" />
    <rect x="17.8" y="0.5" width="1.8" height="21" rx="0.4" />
    <rect x="21.6" y="1" width="1.7" height="20.5" rx="0.4" />
  </svg>
)

export function SiteNav() {
  return (
    <div className="h2">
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
    </div>
  )
}

export function SiteFooter() {
  return (
    <div className="h2">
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
  )
}
