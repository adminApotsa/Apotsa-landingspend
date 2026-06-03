'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { createCustomer, type AdminActionState } from '../../actions'
import { CredentialReveal } from '../../CredentialReveal'

const initial: AdminActionState = { ok: false }

const inputCls =
  'w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

export function NewCustomerForm({
  products,
}: {
  products: { slug: string; name: string; status: string }[]
}) {
  const [state, formAction, pending] = useActionState(createCustomer, initial)

  if (state.ok && state.tempPassword && state.email) {
    return (
      <div className="min-h-screen bg-stone-50">
        <main className="max-w-xl mx-auto px-6 py-12">
          <h1 className="text-2xl font-semibold text-stone-900">Customer created</h1>
          <p className="text-stone-600 mt-1 text-sm">The org and its first admin are ready.</p>
          <div className="mt-6">
            <CredentialReveal email={state.email} tempPassword={state.tempPassword} />
          </div>
          <div className="mt-8 flex gap-3">
            {state.companyId && (
              <Link
                href={`/admin/customers/${state.companyId}`}
                className="h-10 px-4 inline-flex items-center rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Manage customer
              </Link>
            )}
            <Link
              href="/admin"
              className="h-10 px-4 inline-flex items-center rounded-lg border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Back to customers
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const extraProducts = products.filter((p) => p.slug !== 'spend')

  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-xl mx-auto px-6 py-12">
        <Link href="/admin" className="text-sm text-stone-500 hover:text-stone-700">
          ← Customers
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-stone-900">New customer</h1>
        <p className="text-stone-600 mt-1 text-sm">
          Create the org, its first admin, and a temp password to read out on the call.
        </p>

        <form action={formAction} className="mt-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Company name</label>
            <input name="companyName" required placeholder="Acme Pvt Ltd" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">GSTIN (optional)</label>
              <input name="gstin" placeholder="29ABCDE1234F1Z5" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">PAN (optional)</label>
              <input name="pan" placeholder="ABCDE1234F" className={inputCls} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Admin name</label>
            <input name="adminName" required placeholder="Rahul Sharma" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Admin email</label>
            <input name="adminEmail" type="email" required placeholder="rahul@acme.com" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Temp password (optional)
            </label>
            <input name="password" minLength={8} placeholder="Leave blank to auto-generate" className={inputCls} />
          </div>

          <fieldset>
            <legend className="block text-sm font-medium text-stone-700 mb-2">Products</legend>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-stone-600">
                <input type="checkbox" checked disabled className="rounded border-stone-300" />
                Spend <span className="text-stone-400">(always included)</span>
              </label>
              {extraProducts.map((p) => (
                <label key={p.slug} className="flex items-center gap-2 text-sm text-stone-700">
                  <input type="checkbox" name="products" value={p.slug} className="rounded border-stone-300" />
                  {p.name}
                  {p.status === 'coming_soon' && (
                    <span className="text-stone-400">(coming soon)</span>
                  )}
                </label>
              ))}
            </div>
          </fieldset>

          {state.error && <p className="text-sm text-red-600">{state.error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pending ? 'Creating…' : 'Create customer'}
          </button>
        </form>
      </main>
    </div>
  )
}
