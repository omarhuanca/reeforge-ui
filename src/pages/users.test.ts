import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/client'
import type { CompanyUser } from '../api/types'
import { readJoinLink, safeNext, sortUsers, userErrorMessage } from './users'

const role = { id: 2, key: 'accountant' as const, name: 'Accountant' }
const user = (name: string, status: CompanyUser['status']): CompanyUser => ({ id: name.length, name, email: `${name}@a.test`, role, password_set: false, status })

describe('users', () => {
  it('explains the invitation limit and keeps the API message otherwise', () => {
    expect(userErrorMessage(new ApiError(429, 'Too Many Attempts.'))).toBe('Too many invitations in a minute. Wait a moment and try again.')
    expect(userErrorMessage(new ApiError(409, 'jane@a.test is the only Admin of Acme and cannot be removed.'))).toBe('jane@a.test is the only Admin of Acme and cannot be removed.')
  })

  it('lists accepted members before pending invitations', () => {
    expect(sortUsers([user('Zoe', 'pending'), user('Bob', 'accepted'), user('Amy', 'accepted')]).map((u) => u.name)).toEqual(['Amy', 'Bob', 'Zoe'])
  })

  it('reads the join link', () => {
    expect(readJoinLink(new URLSearchParams('company=7&token=abc'))).toEqual({ companyId: 7, token: 'abc' })
    for (const q of ['', 'company=7', 'token=abc', 'company=x&token=abc', 'company=0&token=abc']) expect(readJoinLink(new URLSearchParams(q))).toBeNull()
  })

  it('only follows ?next= inside the app', () => {
    expect(safeNext('/invitation/join?company=7&token=abc')).toBe('/invitation/join?company=7&token=abc')
    for (const n of [null, '', 'https://evil.test', '//evil.test/x']) expect(safeNext(n)).toBe('/')
  })
})
