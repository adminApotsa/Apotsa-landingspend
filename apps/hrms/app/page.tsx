import { redirect } from 'next/navigation'

// HRMS is a product app (hrms.apotsa.com) — the marketing landing lives on the
// hub (apotsa.com). Hitting the product root sends you into the app (or to the
// hub's sign-in via the auth gate when unauthenticated).
export default function HrmsRoot() {
  redirect('/dashboard')
}
