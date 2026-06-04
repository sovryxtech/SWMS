export const ADMIN_ROLES = ['super_admin', 'admin', 'billing_staff', 'accountant', 'technician'] as const
export const METER_READER_ROLES = ['meter_reader'] as const
export const CONSUMER_ROLES = ['citizen'] as const

export type AppRole = (typeof ADMIN_ROLES)[number] | (typeof METER_READER_ROLES)[number] | 'citizen'

export function isAdminRole(role: string) {
  return (ADMIN_ROLES as readonly string[]).includes(role)
}

export function isMeterReaderRole(role: string) {
  return role === 'meter_reader'
}

export function isConsumerRole(role: string) {
  return role === 'citizen'
}
