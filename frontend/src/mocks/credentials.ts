/** Demo logins — frontend only until backend is wired. */
export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@swms.gov.np', password: 'password', label: 'Admin' },
  meterReader: { email: 'meterreader@swms.gov.np', password: 'password', label: 'Meter Reader' },
  consumer: { email: 'sital@demo.com', password: 'password', label: 'Consumer' },
} as const

export const DEMO_HINT =
  'Demo: admin@swms.gov.np / password · meterreader@swms.gov.np / password · sital@demo.com / password'
