import type { Metadata } from 'next'
import { UserPlus } from 'lucide-react'
import { api } from '@/lib/api'
import { can, getMe } from '@/lib/session'
import { ago, titleCase } from '@/lib/format'
import { Badge, Empty, NoAccess, PageHeader, Section, StatusBadge } from '@/components/ui/Page'
import { ActionButton } from '@/components/ui/Action'
import { Pagination, Toolbar } from '@/components/ui/Toolbar'
import type { Paged, Role, StaffUser } from '@/lib/types'
import { changeRole, inviteUser, reinstateUser, resetUserPassword, resetUserTwoFactor, suspendUser } from './actions'

export const metadata: Metadata = { title: 'Team' }

function RoleSelect({ roles, id, defaultValue }: { roles: Role[]; id: string; defaultValue?: string }) {
  return (
    <select id={id} name="role" className="field" defaultValue={defaultValue ?? roles.find(r => r.id !== 'admin')?.id}>
      {roles.map(r => (
        <option key={r.id} value={r.id}>
          {r.label} ({r.areas.includes('*') ? 'everything' : r.areas.join(', ')})
        </option>
      ))}
    </select>
  )
}

export default async function UsersPage({ searchParams }: PageProps<'/users'>) {
  const me = await getMe()
  if (!can(me, 'users')) return <NoAccess />
  const sp = await searchParams
  const [{ data, meta }, { data: roles }] = await Promise.all([
    api<Paged<StaffUser>>('/users', { query: { q: sp.q as string, status: sp.status as string, page: sp.page as string } }),
    api<{ data: Role[] }>('/roles')
  ])
  const roleLabel = (id: string) => roles.find(r => r.id === id)?.label ?? id

  return (
    <>
      <PageHeader
        title="Team"
        description="Who can sign in to the back office, and what each role can see."
        actions={
          <ActionButton
            size="md"
            variant="primary"
            action={inviteUser}
            confirm={{ title: 'Invite a team member', body: 'They get an email with a link to set their password.' }}
            confirmLabel="Send invite"
            fields={
              <div className="grid gap-3">
                <div>
                  <label className="label" htmlFor="inv-name">
                    Full name
                  </label>
                  <input id="inv-name" name="name" className="field" required />
                </div>
                <div>
                  <label className="label" htmlFor="inv-email">
                    Work email
                  </label>
                  <input id="inv-email" name="email" type="email" className="field" required />
                </div>
                <div>
                  <label className="label" htmlFor="inv-role">
                    Role
                  </label>
                  <RoleSelect id="inv-role" roles={roles} />
                </div>
                <div>
                  <label className="label" htmlFor="inv-phone">
                    Phone (optional)
                  </label>
                  <input id="inv-phone" name="phone" type="tel" className="field" />
                </div>
              </div>
            }
          >
            <UserPlus className="size-4" aria-hidden /> Invite
          </ActionButton>
        }
      />
      <Section>
        <Toolbar base="/users" params={sp} placeholder="Name or email" tabs={[['', 'All'], ['active', 'Active'], ['invited', 'Invited'], ['suspended', 'Suspended']]} />
        {data.length ? (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Two-factor</th>
                  <th>Last sign-in</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map(u => {
                  const self = u.id === me.id
                  return (
                    <tr key={u.id}>
                      <td>
                        <span className="font-semibold">{u.name}</span> {self ? <Badge tone="info">you</Badge> : null}
                        <span className="block text-xs text-muted">{u.email}</span>
                      </td>
                      <td>{roleLabel(u.role)}</td>
                      <td>
                        <StatusBadge status={u.status} />
                      </td>
                      <td>{u.twoFactorEnabled ? <Badge tone="ok">On</Badge> : u.twoFactorRequired ? <Badge tone="warn">Required</Badge> : <Badge>Off</Badge>}</td>
                      <td className="whitespace-nowrap text-muted">{u.lastLoginAt ? ago(u.lastLoginAt) : 'Never'}</td>
                      <td>
                        {self ? null : (
                          <div className="flex flex-wrap justify-end gap-2">
                            <ActionButton
                              action={changeRole.bind(null, u.id)}
                              confirm={{ title: `Change ${u.name}’s role`, body: 'Takes effect on their next page load.' }}
                              confirmLabel="Change role"
                              fields={
                                <div>
                                  <label className="label" htmlFor={`role-${u.id}`}>
                                    Role
                                  </label>
                                  <RoleSelect id={`role-${u.id}`} roles={roles} defaultValue={u.role} />
                                </div>
                              }
                            >
                              Role
                            </ActionButton>
                            <ActionButton
                              action={resetUserPassword.bind(null, u.id)}
                              confirm={{ title: u.status === 'invited' ? 'Resend invite?' : `Reset ${u.name}’s password?`, body: u.status === 'invited' ? 'A fresh invite link is emailed.' : 'They get a reset link by email and are signed out everywhere.' }}
                              confirmLabel={u.status === 'invited' ? 'Resend invite' : 'Send reset link'}
                            >
                              {u.status === 'invited' ? 'Resend invite' : 'Reset password'}
                            </ActionButton>
                            {u.twoFactorEnabled ? (
                              <ActionButton
                                action={resetUserTwoFactor.bind(null, u.id)}
                                confirm={{ title: `Reset ${u.name}’s two-factor?`, body: 'Use this when they have lost their phone. They are signed out and set it up again at their next sign-in. Check it is really them first.' }}
                                confirmLabel="Reset two-factor"
                              >
                                Reset 2FA
                              </ActionButton>
                            ) : null}
                            {u.status === 'suspended' ? (
                              <ActionButton action={reinstateUser.bind(null, u.id)}>Reinstate</ActionButton>
                            ) : (
                              <ActionButton variant="danger" action={suspendUser.bind(null, u.id)} confirm={{ title: `Suspend ${u.name}?`, body: 'They are signed out immediately and cannot sign in until reinstated.' }} confirmLabel="Suspend">
                                Suspend
                              </ActionButton>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Nobody matches" />
        )}
        <Pagination base="/users" params={sp} meta={meta} />
      </Section>
      <Section title="What each role can see" className="mt-6">
        <ul className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map(r => (
            <li key={r.id} className="rounded-xl border border-line p-4">
              <p className="font-semibold">{r.label}</p>
              <p className="mt-1 text-sm text-muted">{r.areas.includes('*') ? 'Everything, including the team and audit log' : r.areas.map(titleCase).join(', ')}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
