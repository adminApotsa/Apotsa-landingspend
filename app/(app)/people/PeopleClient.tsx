'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { invitePerson, updatePersonRole, removePerson, resendInvite, cancelInvite } from '@/app/actions/people'
import { UserPlus, Loader2, Trash2 } from 'lucide-react'

interface Person {
  id: string; name: string; email: string; role: string;
  departmentName: string | null; createdAt: Date; isYou: boolean;
}

interface Invite {
  id: string; email: string; role: string; expiresAt: Date; createdAt: Date; inviteUrl: string;
}

interface Dept { id: string; name: string }

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin', finance_manager: 'Finance Manager',
  department_head: 'Manager', employee: 'Employee',
}

const ROLES = ['employee', 'department_head', 'finance_manager', 'admin']

export function PeopleClient({ people, pendingInvites, departments }: {
  people: Person[]; pendingInvites: Invite[]; departments: Dept[]
}) {
  const router = useRouter()
  const [showInvite, setShowInvite] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('employee')
  const [inviteDept, setInviteDept] = useState('')
  const [inviteUrl, setInviteUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleInvite() {
    setError(null)
    startTransition(async () => {
      try {
        const result = await invitePerson({
          email: inviteEmail,
          role: inviteRole as 'employee' | 'department_head' | 'finance_manager' | 'admin',
          departmentId: inviteDept || null,
        })
        setInviteUrl(result.inviteUrl)
        setInviteEmail('')
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to invite')
      }
    })
  }

  function handleRemove(id: string) {
    if (!confirm('Remove this person? They will lose access immediately.')) return
    startTransition(async () => {
      try {
        await removePerson(id)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to remove')
      }
    })
  }

  function handlePendingAction(id: string, action: 'resend' | 'cancel') {
    setError(null)
    setBusyInviteId(id)
    startTransition(async () => {
      try {
        if (action === 'resend') {
          await resendInvite(id)
        } else {
          await cancelInvite(id)
        }
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to ${action} invite`)
      } finally {
        setBusyInviteId(null)
      }
    })
  }

  return (
    <>
      {/* Invite modal */}
      {showInvite && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-stone-900 mb-5">Invite team member</h3>

            {inviteUrl ? (
              <div>
                <p className="text-sm text-stone-600 mb-3">Share this invite link:</p>
                <div className="flex items-center gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200 break-all text-sm font-mono text-stone-700">
                  <span className="flex-1 text-xs">{inviteUrl}</span>
                </div>
                <p className="text-xs text-stone-400 mt-2">Link expires in 7 days</p>
                <button
                  onClick={() => { setShowInvite(false); setInviteUrl(null) }}
                  className="mt-4 w-full h-10 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                {error && <div className="mb-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1.5">Email address</label>
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      placeholder="colleague@company.com"
                      className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1.5">Role</label>
                    <select
                      value={inviteRole}
                      onChange={e => setInviteRole(e.target.value)}
                      className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
                  </div>
                  {departments.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1.5">Department (optional)</label>
                      <select
                        value={inviteDept}
                        onChange={e => setInviteDept(e.target.value)}
                        className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">— None —</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex gap-3 mt-5">
                  <button
                    onClick={handleInvite}
                    disabled={!inviteEmail || isPending}
                    className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                    Send invite
                  </button>
                  <button
                    onClick={() => { setShowInvite(false); setError(null) }}
                    className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-end mb-6">
        <button
          onClick={() => setShowInvite(true)}
          className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <UserPlus className="h-4 w-4" /> Invite person
        </button>
      </div>

      {error && !showInvite && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900">Team members ({people.length})</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-stone-100">
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Role</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Department</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Joined</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50">
            {people.map(p => (
              <tr key={p.id} className="hover:bg-stone-50">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-stone-900">{p.name} {p.isYou && <span className="text-xs text-stone-400">(you)</span>}</p>
                  <p className="text-xs text-stone-400">{p.email}</p>
                </td>
                <td className="px-4 py-3">
                  {p.isYou ? (
                    <span className="text-sm text-stone-600">{ROLE_LABELS[p.role]}</span>
                  ) : (
                    <select
                      defaultValue={p.role}
                      onChange={e => {
                        startTransition(async () => {
                          try { await updatePersonRole(p.id, e.target.value) } catch { }
                        })
                      }}
                      className="h-8 px-2 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                    </select>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-stone-600">{p.departmentName ?? '—'}</td>
                <td className="px-4 py-3 text-sm text-stone-500">
                  {new Date(p.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                </td>
                <td className="px-4 py-3 text-right">
                  {!p.isYou && (
                    <button
                      onClick={() => handleRemove(p.id)}
                      disabled={isPending}
                      className="h-7 w-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 ml-auto"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pendingInvites.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Pending invites ({pendingInvites.length})</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Expires</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {pendingInvites.map(i => (
                <tr key={i.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3 text-sm text-stone-900">{i.email}</td>
                  <td className="px-4 py-3 text-sm text-stone-600">{ROLE_LABELS[i.role]}</td>
                  <td className="px-4 py-3 text-sm text-stone-500">
                    {new Date(i.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handlePendingAction(i.id, 'resend')}
                        disabled={isPending && busyInviteId === i.id}
                        className="h-7 px-3 rounded-lg text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 disabled:opacity-50"
                      >
                        {isPending && busyInviteId === i.id ? 'Resending…' : 'Resend'}
                      </button>
                      <button
                        onClick={() => handlePendingAction(i.id, 'cancel')}
                        disabled={isPending && busyInviteId === i.id}
                        className="h-7 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-50"
                      >
                        {isPending && busyInviteId === i.id ? 'Cancelling…' : 'Cancel'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
