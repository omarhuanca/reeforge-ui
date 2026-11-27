import { describe, expect, it } from 'vitest'
import type { Me, Role } from './api/types'
import { can, canCreateCompanies, canRemove, describeMe, initials, inviteRoles } from './permissions'

const admin: Role = { id: 1, key: 'admin', name: 'Company admin' }
const accountant: Role = { id: 2, key: 'accountant', name: 'Accountant' }
const superAdmin: Me = { id: 1, name: 'Ops', email: 'ops@w.test', is_platform_admin: true, companies: [] }
const companyAdmin: Me = { id: 2, name: 'Boss Lady', email: 'b@a.test', is_platform_admin: false, companies: [{ id: 3, business_name: 'Acme', channel: 'taxcore', role: admin }] }

describe('can', () => {
  it('follows the abilities the API sent for the company', () => {
    expect(can({ abilities: ['fiscalize'] }, 'fiscalize')).toBe(true)
    expect(can({ abilities: ['fiscalize'] }, 'changeChannel')).toBe(false)
    expect(can(undefined, 'fiscalize')).toBe(false)
  })
})

describe('roles', () => {
  it('only the Super Admin registers companies', () => {
    expect(canCreateCompanies(superAdmin)).toBe(true)
    expect(canCreateCompanies(companyAdmin)).toBe(false)
    expect(canCreateCompanies(undefined)).toBe(false)
  })

  it('a company Admin can only invite Accountants', () => {
    expect(inviteRoles([admin, accountant], superAdmin)).toEqual([admin, accountant])
    expect(inviteRoles([admin, accountant], companyAdmin)).toEqual([accountant])
  })

  it('a company Admin removes Accountants only, and only with manageUsers', () => {
    const company = { abilities: ['manageUsers' as const] }
    expect(canRemove({ role: accountant }, companyAdmin, company)).toBe(true)
    expect(canRemove({ role: admin }, companyAdmin, company)).toBe(false)
    expect(canRemove({ role: admin }, superAdmin, company)).toBe(true)
    expect(canRemove({ role: accountant }, companyAdmin, { abilities: [] })).toBe(false)
  })
})

describe('account menu', () => {
  it('says who is signed in', () => {
    expect(describeMe(superAdmin)).toBe('Super Admin')
    expect(describeMe(companyAdmin)).toBe('Company admin')
    expect(describeMe({ ...companyAdmin, companies: [] })).toBe('No company yet')
    expect(initials('Boss Lady')).toBe('BL')
    expect(initials('Ops')).toBe('OP')
  })
})
