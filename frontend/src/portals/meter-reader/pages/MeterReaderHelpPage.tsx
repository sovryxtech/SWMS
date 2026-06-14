import { useState } from 'react'
import {
  Book, MessageCircle, Video, Headphones, ChevronRight,
  Phone, Mail, Clock, Send, FileText, CheckCircle2,
  X, AlertTriangle, Loader2, Plus, Eye,
} from 'lucide-react'

interface SupportTicket {
  id: string
  issue: string
  category: string
  description: string
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed'
  date: string
  time: string
}

const INITIAL_TICKETS: SupportTicket[] = [
  { id: 'TKT-1025', issue: 'Meter reading not syncing',   category: 'Technical', description: 'My readings are not syncing after taking them offline.',     status: 'Resolved',    date: '15 May, 2026', time: '10:25 AM' },
  { id: 'TKT-1024', issue: 'Payment collection issue',    category: 'Payments',  description: 'Unable to collect payment from consumer CON-2026-0125.',      status: 'In Progress', date: '14 May, 2026', time: '02:10 PM' },
  { id: 'TKT-1023', issue: 'App login problem',           category: 'Account',   description: 'Getting invalid credentials error when logging in.',          status: 'Resolved',    date: '13 May, 2026', time: '09:00 AM' },
]

const CATEGORIES = ['Technical', 'Payments', 'Account', 'App Bug', 'Feature Request', 'Other']

const STATUS_COLOR: Record<string, string> = {
  'Open':        'bg-blue-100 text-blue-700',
  'In Progress': 'bg-amber-100 text-amber-700',
  'Resolved':    'bg-emerald-100 text-emerald-700',
  'Closed':      'bg-slate-100 text-slate-600',
}

const FAQS = [
  { id: '1', q: 'How do I take a meter reading?',    a: 'Navigate to Take Reading, search for the consumer by ID or meter number, enter the current meter reading value, then save.' },
  { id: '2', q: 'How do I collect payment?',         a: 'Go to the Payments section, search for the consumer, enter the amount received and select payment method, then save or print receipt.' },
  { id: '3', q: 'How do I register a complaint?',    a: 'Visit Complaints section, click Register New Complaint, search the consumer and fill in the complaint type and description.' },
  { id: '4', q: 'Why is my data not syncing?',       a: 'Check your internet connection. Go to Sync Data and click Sync Now. If it fails, use Retry Failed option.' },
  { id: '5', q: 'How do I update my profile?',       a: 'Go to Settings, tap Edit Profile button to update your personal information and photo.' },
]

export default function MeterReaderHelpPage() {
  const [tickets,      setTickets]      = useState<SupportTicket[]>(INITIAL_TICKETS)
  const [showForm,     setShowForm]     = useState(false)
  const [viewTicket,   setViewTicket]   = useState<SupportTicket | null>(null)
  const [expandedFaq,  setExpandedFaq]  = useState<string | null>(null)
  const [submitting,   setSubmitting]   = useState(false)
  const [successMsg,   setSuccessMsg]   = useState<string | null>(null)

  // New ticket form state
  const [newIssue,    setNewIssue]    = useState('')
  const [newCat,      setNewCat]      = useState('')
  const [newDesc,     setNewDesc]     = useState('')
  const [attachment,  setAttachment]  = useState<File | null>(null)

  const handleSubmit = () => {
    if (!newIssue.trim() || !newDesc.trim() || !newCat) {
      setSuccessMsg(null)
      return
    }
    setSubmitting(true)
    setTimeout(() => {
      const ticket: SupportTicket = {
        id:          `TKT-${1026 + tickets.length - 3}`,
        issue:       newIssue,
        category:    newCat,
        description: newDesc,
        status:      'Open',
        date:        new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
        time:        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      }
      setTickets((t) => [ticket, ...t])
      setNewIssue(''); setNewCat(''); setNewDesc(''); setAttachment(null)
      setSubmitting(false)
      setShowForm(false)
      setSuccessMsg(`Ticket ${ticket.id} submitted successfully!`)
      setTimeout(() => setSuccessMsg(null), 4000)
    }, 1000)
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Help & Support</h1>
        <p className="mt-0.5 text-sm text-slate-500">We're here to help you</p>
      </div>

      {successMsg && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm font-semibold text-emerald-800">{successMsg}</p>
          <button onClick={() => setSuccessMsg(null)} className="ml-auto text-emerald-500 hover:text-emerald-700"><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Help option cards */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-1">How can we help you?</h2>
        <p className="text-sm text-slate-500 mb-4">Choose an option below</p>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: <Book className="h-6 w-6 text-blue-600" />,        bg: 'bg-blue-100',    label: 'User Guide',       sub: 'Learn how to use the app' },
            { icon: <MessageCircle className="h-6 w-6 text-green-600" />, bg: 'bg-green-100',  label: 'Live Chat',        sub: 'Chat with support team' },
            { icon: <Video className="h-6 w-6 text-amber-600" />,       bg: 'bg-amber-100',   label: 'Video Tutorials',  sub: 'Watch tutorials and learn' },
            { icon: <Headphones className="h-6 w-6 text-purple-600" />, bg: 'bg-purple-100',  label: 'Contact Support',  sub: 'Get help from our team' },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm text-center hover:shadow-md hover:border-slate-300 transition cursor-pointer">
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${c.bg} mx-auto mb-3`}>{c.icon}</div>
              <p className="text-sm font-bold text-slate-900">{c.label}</p>
              <p className="text-xs text-slate-500 mt-1">{c.sub}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Left: FAQs + Contact */}
        <div className="space-y-5">
          {/* FAQs */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">Frequently Asked Questions</h2>
            </div>
            <div className="p-4 space-y-2">
              {FAQS.map((f) => (
                <div key={f.id} className="border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === f.id ? null : f.id)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition"
                  >
                    <span className="text-sm font-semibold text-slate-900 pr-2">{f.q}</span>
                    <ChevronRight className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${expandedFaq === f.id ? 'rotate-90' : ''}`} />
                  </button>
                  {expandedFaq === f.id && (
                    <div className="px-4 pb-4 border-t border-slate-100 pt-3">
                      <p className="text-sm text-slate-600 leading-relaxed">{f.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Support */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-800">Contact Support</h2>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm text-slate-600">Need more help? Contact our support team.</p>
              {[
                { icon: <Phone className="h-5 w-5 text-white" />, bg: 'bg-blue-600',    label: 'Call Us',       val: '01-5971234',             border: 'border-blue-200 bg-blue-50' },
                { icon: <Mail className="h-5 w-5 text-white" />,  bg: 'bg-emerald-600', label: 'Email Us',      val: 'support@swms.com.np',    border: 'border-emerald-200 bg-emerald-50' },
                { icon: <Clock className="h-5 w-5 text-white" />, bg: 'bg-slate-600',   label: 'Support Hours', val: '8:00 AM - 6:00 PM (Sunday - Friday)', border: 'border-slate-200 bg-slate-50' },
              ].map((c) => (
                <div key={c.label} className={`flex items-center gap-3 p-3 rounded-lg border ${c.border}`}>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${c.bg}`}>{c.icon}</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{c.label}</p>
                    <p className="text-sm text-slate-600">{c.val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: New ticket form + ticket list */}
        <div className="space-y-5">
          {/* New Ticket Form */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Report an Issue</h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  showForm ? 'bg-slate-200 text-slate-700' : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {showForm ? <><X className="h-3.5 w-3.5" />Cancel</> : <><Plus className="h-3.5 w-3.5" />New Ticket</>}
              </button>
            </div>

            {showForm ? (
              <div className="p-5 space-y-4">
                <p className="text-sm text-slate-600">Facing a problem? Let us know and we'll help.</p>

                {/* Issue title */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Issue Title <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={newIssue}
                    onChange={(e) => setNewIssue(e.target.value)}
                    placeholder="Brief summary of your issue"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Category <span className="text-red-500">*</span></label>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition cursor-pointer"
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Description <span className="text-red-500">*</span></label>
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Describe your issue in detail..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition resize-none min-h-[100px]"
                  />
                </div>

                {/* Attachment */}
                <label className="flex items-center gap-2 p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition">
                  <input type="file" accept="image/*,.pdf" onChange={(e) => setAttachment(e.target.files?.[0] ?? null)} className="sr-only" />
                  <FileText className="h-5 w-5 text-slate-500" />
                  <span className="text-sm text-slate-600 font-medium">
                    {attachment ? attachment.name : 'Attach Screenshot (Optional)'}
                  </span>
                </label>

                {(!newIssue.trim() || !newDesc.trim() || !newCat) && (
                  <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                    <p className="text-xs text-amber-700">Please fill in all required fields.</p>
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={submitting || !newIssue.trim() || !newDesc.trim() || !newCat}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Submitting...</> : <><Send className="h-4 w-4" />Submit Ticket</>}
                </button>
              </div>
            ) : (
              <div className="p-5">
                <p className="text-sm text-slate-500 text-center py-4">
                  Click <strong>New Ticket</strong> to report an issue or ask for help.
                </p>
              </div>
            )}
          </div>

          {/* Ticket List */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">My Support Tickets</h2>
              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">{tickets.length}</span>
            </div>
            <div className="divide-y divide-slate-100">
              {tickets.map((t) => (
                <div key={t.id} className="flex items-start gap-3 px-5 py-4 hover:bg-slate-50/60 transition">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-mono font-bold text-blue-600">{t.id}</span>
                      <span className="text-[10px] text-slate-400">·</span>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">{t.category}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate">{t.issue}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{t.date} · {t.time}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_COLOR[t.status]}`}>
                      {t.status}
                    </span>
                    <button
                      onClick={() => setViewTicket(t)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <Eye className="h-3 w-3" />View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ticket detail modal */}
      {viewTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">{viewTicket.id}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{viewTicket.date} · {viewTicket.time}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_COLOR[viewTicket.status]}`}>
                  {viewTicket.status}
                </span>
                <button onClick={() => setViewTicket(null)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Issue</p>
                <p className="text-sm font-bold text-slate-900">{viewTicket.issue}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Category</p>
                <p className="text-sm text-slate-700">{viewTicket.category}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Description</p>
                <p className="text-sm text-slate-700 leading-relaxed">{viewTicket.description}</p>
              </div>
            </div>
            <div className="border-t border-slate-100 px-5 py-4">
              <button onClick={() => setViewTicket(null)} className="w-full rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
