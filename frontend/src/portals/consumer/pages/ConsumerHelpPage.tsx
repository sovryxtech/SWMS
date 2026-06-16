import { useState } from 'react'
import { HelpCircle, Phone, Mail, ChevronDown, ChevronUp, MessageSquare, CheckCircle2, X } from 'lucide-react'

interface FAQ { id: number; q: string; a: string }
const FAQS: FAQ[] = [
  { id: 1, q: 'How do I pay my water bill?', a: 'Go to the Payments section and choose Pay Online or Pay via QR. Select your payment method (eSewa, Khalti, etc.) and confirm payment.' },
  { id: 2, q: 'How do I register a complaint?', a: 'Go to the Complaints section, click "Register Complaint", select the complaint type, fill in the details, and submit.' },
  { id: 3, q: 'How long does it take to resolve a complaint?', a: 'Most complaints are addressed within 3–5 business days. You will receive a notification when your complaint status changes.' },
  { id: 4, q: 'Can I download my bill?', a: 'Yes. In the Bills section, click the "Download PDF" button next to any bill to download it.' },
  { id: 5, q: 'How do I update my profile information?', a: 'Go to the Profile section and click "Edit Profile" to update your name, phone, email, and address.' },
]

const CATEGORIES = ['Billing', 'Water Supply', 'Account', 'Technical', 'Other']

export default function ConsumerHelpPage() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [issue, setIssue] = useState('')
  const [category, setCategory] = useState('Billing')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setSuccess(true)
      setIssue('')
      setDescription('')
      setShowForm(false)
      setTimeout(() => setSuccess(false), 4000)
    }, 800)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Help & Support</h1>
        <p className="mt-0.5 text-sm text-slate-500">Find answers or contact our support team</p>
      </div>

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm font-semibold text-emerald-800">Support ticket submitted! We'll get back to you shortly.</p>
        </div>
      )}

      {/* Quick contact */}
      <div className="grid gap-4 sm:grid-cols-2">
        <a href="tel:+977-1-4567890" className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-100">
            <Phone className="h-6 w-6 text-sky-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Call Support</p>
            <p className="text-xs text-sky-600 font-semibold">+977-1-4567890</p>
            <p className="text-[10px] text-slate-400">Mon–Fri, 9AM–5PM</p>
          </div>
        </a>
        <a href="mailto:support@swms.gov.np" className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100">
            <Mail className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Email Support</p>
            <p className="text-xs text-emerald-600 font-semibold">support@swms.gov.np</p>
            <p className="text-[10px] text-slate-400">Response within 24 hours</p>
          </div>
        </a>
      </div>

      {/* Submit a ticket */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-800">Submit a Support Ticket</h2>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 transition"
            >
              New Ticket
            </button>
          )}
        </div>
        {showForm ? (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100"
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">Issue <span className="text-rose-500">*</span></label>
              <input
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100 transition"
                placeholder="Briefly describe your issue"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">Description <span className="text-rose-500">*</span></label>
              <textarea
                required
                rows={4}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100 transition resize-none"
                placeholder="Provide more details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit Ticket'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="p-5 text-sm text-slate-500">
            Can't find an answer in the FAQ? Submit a support ticket and our team will assist you.
          </div>
        )}
      </div>

      {/* FAQ */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-800">Frequently Asked Questions</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {FAQS.map((faq) => (
            <div key={faq.id}>
              <button
                onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 transition"
              >
                <p className="text-sm font-semibold text-slate-900 pr-4">{faq.q}</p>
                {expandedFaq === faq.id
                  ? <ChevronUp className="h-4 w-4 text-sky-600 shrink-0" />
                  : <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />}
              </button>
              {expandedFaq === faq.id && (
                <div className="px-5 pb-4">
                  <p className="text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
