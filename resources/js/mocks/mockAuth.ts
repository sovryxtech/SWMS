import type { User } from '@/types'
import { MOCK_CONSUMER, MOCK_USERS, getMockUsers, saveMockUsers } from './mockData'

export type PortalType = 'admin' | 'platform' | 'meter_reader' | 'citizen'

const SUPER_ADMIN_ROLES = ['super_admin']
const ADMIN_ROLES = ['super_admin', 'admin', 'billing_staff', 'accountant', 'technician']
const READER_ROLES = ['meter_reader']

export function getPortalForRole(role: string): PortalType | null {
  if (role === 'citizen') return 'citizen'
  if (READER_ROLES.includes(role)) return 'meter_reader'
  if (SUPER_ADMIN_ROLES.includes(role)) return 'platform'
  if (ADMIN_ROLES.includes(role)) return 'admin'
  return null
}

export function getRedirectPath(role: string): string {
  const portal = getPortalForRole(role)
  if (portal === 'citizen') return '/consumer/dashboard'
  if (portal === 'meter_reader') return '/meter-reader'
  if (portal === 'platform') return '/platform'
  return '/dashboard'
}

export function mockLogin(
  email: string,
  password: string,
  expectedPortal?: PortalType
): { user: User; token: string } | { error: string } {
  const users = getMockUsers()
  const entry = users[email.toLowerCase()]

  if (!entry || entry.password !== password) {
    return { error: 'Invalid email or password. Use demo credentials shown below.' }
  }

  const portal = getPortalForRole(entry.user.role)
  if (expectedPortal && portal !== expectedPortal) {
    return {
      error: `This account is for the ${portal === 'citizen' ? 'consumer' : portal?.replace('_', ' ')} portal. Use the correct login page.`,
    }
  }

  return {
    user: entry.user,
    token: `mock-token-${entry.user.id}-${Date.now()}`,
  }
}

export interface RegisterInput {
  name: string
  email: string
  phone: string
  password: string
  password_confirmation: string
  address: string
  ward_number: string
  municipality: string
  district: string
}

export function mockRegister(input: RegisterInput): { user: User; token: string } | { error: string } {
  if (input.password !== input.password_confirmation) {
    return { error: 'Passwords do not match' }
  }

  const users = getMockUsers()
  const email = input.email.toLowerCase()

  if (users[email]) {
    return { error: 'An account with this email already exists' }
  }

  const user: User = {
    id: Date.now(),
    name: input.name,
    email,
    phone: input.phone,
    role: 'citizen',
    is_active: true,
    created_at: new Date().toISOString(),
  }

  users[email] = { password: input.password, user }
  saveMockUsers(users)

  Object.assign(MOCK_CONSUMER, {
    name: input.name,
    email,
    phone: input.phone,
    address: input.address,
    ward_number: input.ward_number,
    municipality: input.municipality,
    district: input.district,
  })

  return { user, token: `mock-token-${user.id}-${Date.now()}` }
}

export { MOCK_USERS }
