import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { register, clearError, getRedirectPath } from '@/store/authSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function ConsumerRegisterPage() {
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

  const field = (key: keyof typeof form, label: string) => (
    <div key={key}>
      <label className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</label>
      <Input
        type={key.includes('password') ? 'password' : key === 'email' ? 'email' : 'text'}
        required
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  )

  return (
    <div className="w-full max-w-md">
      <h1 className="text-2xl font-bold text-slate-900">Create consumer account</h1>
      <p className="mt-1 text-sm text-slate-500">
        Register for a new water connection account (demo — saved in browser only).
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}
        {field('name', 'Full name')}
        {field('email', 'Email')}
        {field('phone', 'Phone')}
        {field('password', 'Password')}
        {field('password_confirmation', 'Confirm password')}
        {field('address', 'Address')}
        {field('ward_number', 'Ward number')}
        {field('municipality', 'Municipality')}
        {field('district', 'District')}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
          Register
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already registered?{' '}
        <Link to="/consumer/login" className="font-semibold text-sky-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
