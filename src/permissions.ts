import type { Ability, Company, Me, Role } from './api/types'

// The UI only shows what the API allows: each company says what the signed-in
// user can do there (abilities). The API still checks every request.

export const can = (company: Pick<Company, 'abilities'> | undefined, ability: Ability): boolean =>
  !!company?.abilities?.includes(ability)

/** Only Worth It (the Super Admin) registers companies. */
export const canCreateCompanies = (me: Me | undefined): boolean => !!me?.is_platform_admin

/** The roles the user may give when inviting: the Super Admin any, a company Admin only Accountants. */
export function inviteRoles(roles: Role[], me: Me | undefined): Role[] {
  return me?.is_platform_admin ? roles : roles.filter((r) => r.key === 'accountant')
}

/** A company Admin removes Accountants; the Super Admin anyone (the API keeps the last Admin). */
export function canRemove(target: { role: Role }, me: Me | undefined, company: Pick<Company, 'abilities'>): boolean {
  if (!can(company, 'manageUsers')) return false
  return !!me?.is_platform_admin || target.role.key === 'accountant'
}

/** Who the signed-in user is, in a few words for the account menu. */
export function describeMe(me: Me | undefined): string {
  if (!me) return ''
  if (me.is_platform_admin) return 'Super Admin'
  const roles = [...new Set(me.companies.map((c) => c.role.name))]
  return roles.length ? roles.join(' · ') : 'No company yet'
}

/** Initials for the avatar: "Jane Doe" → "JD". */
export function initials(name: string | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '?').slice(0, 2)).toUpperCase()
}
