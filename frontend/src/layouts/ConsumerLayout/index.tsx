import { Link, Outlet } from 'react-router-dom'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'
import { Home } from 'lucide-react'
import { Button } from '@/components/ui'

export function ConsumerLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/citizen-portal" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-500">
              <img src={swmsLogoIcon} alt="SWMS" className="h-7 w-7 object-contain" />
            </div>
            <span className="font-bold text-slate-900">Citizen Portal</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <Home className="h-4 w-4" /> Home
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="primary" size="sm">Staff Login</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
