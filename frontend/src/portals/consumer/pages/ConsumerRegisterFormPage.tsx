import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { register, clearError, getRedirectPath } from '@/store/authSlice'
import { Button, Card, CardContent, CardHeader, Input } from '@/components/ui'

export default function ConsumerRegisterFormPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, error } = useAppSelector((s) => s.auth)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    address: '',
    ward_number: '',
    municipality: '',
    district: '',
  })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    dispatch(clearError())
    const result = await dispatch(register(form))
    if (register.fulfilled.match(result)) {
      navigate(getRedirectPath(result.payload.user.role), { replace: true })
    }
  }

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const field = (key: keyof typeof form, label: string) => (
    <Input
      key={key}
      id={key}
      label={label}
      type={key.includes('password') ? 'password' : key === 'email' ? 'email' : 'text'}
      required
      value={form[key]}
      onChange={(e) => handleChange(key, e.target.value)}
    />
  )

  return (
    <div className="w-full max-w-3xl">
      <Card className="border-none bg-transparent shadow-none">
        <CardContent className="space-y-8 p-0">
          <div className="flex flex-col gap-4 rounded-3xl bg-white p-8 shadow-lg">
            <Link
              to="/consumer/register"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              <ArrowLeft size={16} />
              Back to registration type
            </Link>

            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-slate-900">Consumer registration</h1>
              <p className="max-w-2xl text-sm text-slate-500">
                Enter consumer details in the separate sections below.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <Card className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                <CardHeader className="bg-white px-6 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Consumer details
                    </p>
                    <h2 className="mt-2 text-lg font-semibold text-slate-900">Personal information</h2>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 px-6 py-5 sm:grid-cols-2">
                  {field('name', 'Full Name')}
                  {field('phone', 'Phone Number')}
                  {field('email', 'Email Address')}
                  {field('password', 'Password')}
                  {field('password_confirmation', 'Confirm Password')}
                </CardContent>
              </Card>

              <Card className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                <CardHeader className="bg-white px-6 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      Connection details
                    </p>
                    <h2 className="mt-2 text-lg font-semibold text-slate-900">Address details</h2>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 px-6 py-5 sm:grid-cols-2">
                  {field('district', 'District')}
                  {field('municipality', 'Municipality')}
                  {field('ward_number', 'Ward Number')}
                  {field('address', 'Street Address')}
                </CardContent>
              </Card>

              <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
                Register
              </Button>
            </form>

            <p className="text-center text-sm text-slate-500">
              Already registered?{' '}
              <Link to="/consumer/login" className="font-semibold text-blue-600 hover:text-blue-700">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 text-center text-xs text-slate-400">
        © 2026 Sovryxtech Company. All rights reserved.
      </div>
    </div>
  )
}
