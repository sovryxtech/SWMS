/** Demo logins — frontend only until backend is wired. */
export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@swms.gov.np', password: 'admin123', label: 'Admin' },
  meterReader: { email: 'reader@swms.gov.np', password: 'reader123', label: 'Meter Reader' },
  consumer: { email: 'consumer@swms.gov.np', password: 'consumer123', label: 'Consumer' },
} as const

export const DEMO_HINT =
  'Demo: admin@swms.gov.np / admin123 · reader@swms.gov.np / reader123 · consumer@swms.gov.np / consumer123'
