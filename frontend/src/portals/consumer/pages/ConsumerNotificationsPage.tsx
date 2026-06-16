import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Receipt, AlertTriangle, Droplets, CheckCircle2, Wrench, X } from 'lucide-react'
import { getMockBills, getMockComplaints } from '@/mocks/mockData'
import type { Bill, Complaint } from '@/types'

interface Notification {
  id: number
  type: 'bill' | 'payment' | 'complaint' | 'supply' | 'maintenance'
  title: string
  message: string
  time: string
  read: boolean
  link?: string
}

function buildNotifications(bills: Bill[], complaints: Complaint[]): Notification[] {
  const notifs: Notification[] = []

  bills.filter(b => ['unpaid', 'partial', 'overdue'].includes(b.status)).forEach((b, i) => {
    notifs.push({
      id: 1000 + i,
      type: 'bill',
      title: 'New Bill Generated',
      message: `Your bill ${b.bill_number} of Rs. ${b.total_amount.toLocaleString()} is due on ${b.due_date}.`,
      time: b.created_at.slice(0, 10),
      read: false,
      link: '/consumer/bills',
    })
  })

  bills.filter(b => b.status === 'paid').slice(0, 2).forEach((b, i) => {
    notifs.push({
      id: 2000 + i,
      type: 'payment',
      title: 'Payment Received',
      message: `Payment of Rs. ${b.paid_amount.toLocaleString()} for ${b.bill_number} has been recorded.`,
      time: b.paid_at?.slice(0, 10) ?? 'Recently',
      read: true,
      link: '/consumer/payments',
    })
  })

  complaints.forEach((c, i) => {
    notifs.push({
      id: 3000 + i,
      type: 'complaint',
      title: 'Complaint Updated',
      message: `Your ticket ${c.ticket_number} status is now: ${c.status.replace('_', ' ')}.`,
      time: c.created_at.slice(0, 10),
      read: c.status === 'resolved',
      link: `/consumer/complaints/${c.id}`,
    })
  })

  notifs.push({
    id: 9001,
    type: 'supply',
    title: 'Water Supply Notice',
    message: 'Scheduled maintenance on June 18, 2026 from 8AM–2PM. Water supply will be interrupted in your area.',
    time: '2026-06-15',
    read: false,
  })

  return notifs.sort((a, b) => (a.read === b.read ? 0 : a.read ? 1 : -1))
}

const TYPE_ICON: Record<string, { icon: React.ReactNode; bg: string }> = {
  bill:        { icon: <Receipt className="h-5 w-5 text-amber-600" />,       bg: 'bg-amber-100' },
  payment:     { icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />, bg: 'bg-emerald-100' },
  complaint:   { icon: <AlertTriangle className="h-5 w-5 text-rose-600" />,   bg: 'bg-rose-100' },
  supply:      { icon: <Droplets className="h-5 w-5 text-sky-600" />,         bg: 'bg-sky-100' },
  maintenance: { icon: <Wrench className="h-5 w-5 text-violet-600" />,        bg: 'bg-violet-100' },
}

export default function ConsumerNotificationsPage() {
  const bills = getMockBills()
  const complaints = getMockComplaints()
  const [notifs, setNotifs] = useState<Notification[]>(() => buildNotifications(bills, complaints))
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const unreadCount = notifs.filter((n) => !n.read).length

  const markAllRead = () => setNotifs((ns) => ns.map((n) => ({ ...n, read: true })))
  const dismiss = (id: number) => setNotifs((ns) => ns.filter((n) => n.id !== id))
  const markRead = (id: number) => setNotifs((ns) => ns.map((n) => n.id === id ? { ...n, read: true } : n))

  const filtered = filter === 'all' ? notifs : notifs.filter((n) => !n.read)

  const sharedClassName = (read: boolean) =>
    `flex items-start gap-4 px-5 py-4 transition group ${!read ? 'bg-sky-50/40 hover:bg-sky-50' : 'hover:bg-slate-50'}`

  const notifInner = (n: Notification, cfg: { icon: React.ReactNode; bg: string }) => (
    <>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}>
        {cfg.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm font-bold ${!n.read ? 'text-slate-900' : 'text-slate-700'}`}>
            {n.title}
            {!n.read && <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-sky-600 align-middle" />}
          </p>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); dismiss(n.id) }}
            className="shrink-0 flex h-6 w-6 items-center justify-center rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
        <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
      </div>
    </>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Notifications</h1>
          <p className="mt-0.5 text-sm text-slate-500">{unreadCount > 0 ? `${unreadCount} unread notification(s)` : 'All caught up!'}</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition">
            <CheckCircle2 className="h-3.5 w-3.5" /> Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1">
        {(['all', 'unread'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition ${
              filter === f ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f} {f === 'unread' && unreadCount > 0 && `(${unreadCount})`}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.map((n) => {
            const cfg = TYPE_ICON[n.type] ?? TYPE_ICON.supply
            return n.link ? (
              <Link
                key={n.id}
                to={n.link}
                onClick={() => markRead(n.id)}
                className={sharedClassName(n.read)}
              >
                {notifInner(n, cfg)}
              </Link>
            ) : (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={sharedClassName(n.read)}
              >
                {notifInner(n, cfg)}
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div className="py-14 text-center">
              <Bell className="mx-auto mb-3 h-10 w-10 text-slate-200" />
              <p className="text-sm font-semibold text-slate-400">No notifications</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
