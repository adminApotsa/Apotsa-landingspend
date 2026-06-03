// Shows a freshly-provisioned credential exactly once. Presentational only —
// the temp password is never stored anywhere on our side (Supabase holds the hash).
export function CredentialReveal({ email, tempPassword }: { email: string; tempPassword: string }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-semibold text-amber-900">Temporary password — shown once</p>
      <p className="mt-1 text-xs text-amber-800 leading-relaxed">
        Read this to the customer now. They&apos;ll be forced to set a new password on first
        login, and you won&apos;t see this again.
      </p>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-stone-500">Email</dt>
          <dd className="font-mono text-stone-900 break-all">{email}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-stone-500">Temp password</dt>
          <dd className="font-mono text-stone-900 break-all">{tempPassword}</dd>
        </div>
      </dl>
    </div>
  )
}
