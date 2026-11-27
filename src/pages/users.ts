import { ApiError, errorMessage } from '../api/client'
import type { CompanyUser } from '../api/types'

/** A refused user action in words: the API explains 403/409/503; 429 is the invitation limit. */
export function userErrorMessage(e: unknown): string {
  if (e instanceof ApiError && e.status === 429) return 'Too many invitations in a minute. Wait a moment and try again.'
  return errorMessage(e)
}

/** Accepted members first, then pending invitations; each group by name. */
export function sortUsers(users: CompanyUser[]): CompanyUser[] {
  return [...users].sort((a, b) => (a.status === b.status ? a.name.localeCompare(b.name) : a.status === 'accepted' ? -1 : 1))
}

/** The company and token of a join link: /invitation/join?company=7&token=…, or null if incomplete. */
export function readJoinLink(params: URLSearchParams): { companyId: number; token: string } | null {
  const companyId = Number(params.get('company'))
  const token = params.get('token')?.trim() ?? ''
  return Number.isInteger(companyId) && companyId > 0 && token ? { companyId, token } : null
}

/** Where to go after signing in: a path inside the app given in ?next=, never another site. */
export function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/'
}
