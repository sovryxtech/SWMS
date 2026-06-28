import { useState } from 'react'
import { Link } from 'react-router-dom'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'
import { Menu, Bell, X } from 'lucide-react'
import { useAppSelector } from '@/hooks'
import { getMockBills, getMockComplaints } from '@/mocks/mockData'

interface ConsumerMobileHeaderProps {
  onMenuClick: () => void
  title?: string
}

export function ConsumerMobileHeader({ onMenuClick }: ConsumerMobileHeaderProps) {
  const user = useAppSelector((s) => s.auth.user)
  const [showNotif, setShowNotif] = useState(false)

  const bills = getMockBills()
  const openBills = bills.filter((b) => ['unpaid', 'partial', 'overdue'].includes(b.status))
  const complaints = getMockComplaints()
  const openComplaints = complaints.filter((c) => !['closed', 'resolved'].includes(c.status))
  const notifCount = openBills.length + openComplaints.length

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return '🌅 Good morning'
    if (h < 17) return '☀️ Good afternoon'
    return '🌙 Good evening'
  })()

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuClick}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:bg-slate-200 transition"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
              <img src={swmsLogoIcon} alt="SWMS" className="h-7 w-7 object-contain" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:bg-slate-200 transition"
            >
              <Bell className="h-5 w-5" />
              {notifCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white">
                  {notifCount}
                </span>
              )}
            </button>
            <Link
              to="/consumer/profile"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-sm font-bold text-white shadow-sm"
            >
              {user?.name?.charAt(0)?.toUpperCase() ?? 'C'}
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-gradient-to-r from-blue-50 to-teal-50 px-4 py-3">
          <p className="text-xs text-slate-600">{greeting}</p>
          <h2 className="text-lg font-bold text-slate-900">{user?.name ?? 'Consumer'} 👋</h2>
        </div>
      </header>

      {showNotif && (
        <>
          <div className="fixed inset-0 z-50 bg-black/20" onClick={() => setShowNotif(false)} />
          <div className="fixed right-4 top-24 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                <p className="text-xs text-slate-500">{notifCount} alert(s)</p>
              </div>
              <button onClick={() => setShowNotif(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {openBills.map((b) => (
                <Link key={b.id} to="/consumer/bills" onClick={() => setShowNotif(false)} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-600">₹</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Bill Due: Rs. {b.due_amount.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">Due by {b.due_date}</p>
                  </div>
                </Link>
              ))}
              {openComplaints.map((c) => (
                <Link key={c.id} to={`/consumer/complaints/${c.id}`} onClick={() => setShowNotif(false)} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-600">!</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{c.subject}</p>
                    <p className="text-xs text-slate-500 capitalize">{c.status.replace('_', ' ')}</p>
                  </div>
                </Link>
              ))}
              {notifCount === 0 && (
                <div className="px-4 py-8 text-center text-sm text-slate-500">No new notifications ✅</div>
              )}
            </div>
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
              <Link to="/consumer/notifications" onClick={() => setShowNotif(false)} className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                View all notifications →
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  )
}
