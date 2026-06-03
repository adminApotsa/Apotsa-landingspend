import { redirect } from 'next/navigation'

// Self-serve signup is retired — APOTSA is sales-led. Prospects book a demo on the
// landing page; staff provision accounts in /admin. The route is kept (and stays in
// the proxy authRoutes list) so stale/bookmarked links resolve cleanly to the landing.
export default function SignUpPage() {
  redirect('/')
}
