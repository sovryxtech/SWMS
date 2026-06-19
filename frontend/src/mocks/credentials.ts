/** Demo logins — frontend only until backend is wired. */
export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@swms.com', password: 'password', label: 'Admin' },
  meterReader: { email: 'reader@swms.com', password: 'password', label: 'Meter Reader' },
  consumer: { email: 'consumer@swms.com', password: 'password', label: 'Consumer' },
} as const

export const DEMO_HINT =
  'Demo: admin@swms.com / password · reader@swms.com / password · consumer@swms.com / password'
