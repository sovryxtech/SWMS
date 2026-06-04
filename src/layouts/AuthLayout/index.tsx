import { Link, Outlet } from 'react-router-dom'
import { Droplets } from 'lucide-react'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1548407260-da850faa41e3?w=1200&q=80"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-sky-950/95 via-sky-900/85 to-cyan-800/70" />
        <div className="absolute inset-0 flex flex-col justify-end p-12 text-white">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
            <Droplets className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold leading-tight">
            Smart Water Management System
          </h2>
          <p className="mt-3 max-w-md text-sm text-sky-100/90">
            Manage consumers, billing, meter readings, complaints, and field operations from one unified platform.
          </p>
        </div>
      </div>

      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
        <Link to="/" className="mb-10 flex items-center gap-2 text-sky-700 lg:hidden">
          <Droplets className="h-7 w-7" />
          <span className="font-bold">SWMS</span>
        </Link>
        <Outlet />
      </div>
    </div>
  )
}
