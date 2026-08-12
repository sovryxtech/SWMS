/** Demo logins — frontend only until backend is wired. */
export const DEMO_CREDENTIALS = {
  platform: { email: 'superadmin@swms.gov.np', password: 'superadmin123', label: 'Platform (Super Admin)' },
  admin: { email: 'admin@swms.gov.np', password: 'admin123', label: 'Office Staff' },
  meterReader: { email: 'reader@swms.gov.np', password: 'reader123', label: 'Meter Reader' },
  consumer: { email: 'consumer@swms.gov.np', password: 'consumer123', label: 'Citizen' },
} as const

export const DEMO_HINT =
  'Demo: superadmin@swms.gov.np / superadmin123 · admin@swms.gov.np / admin123 · reader@swms.gov.np / reader123 · consumer@swms.gov.np / consumer123'
