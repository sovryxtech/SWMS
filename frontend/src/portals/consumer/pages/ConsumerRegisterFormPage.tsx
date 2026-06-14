import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { register, clearError, getRedirectPath } from '@/store/authSlice'
import { Button } from '@/components/ui'
import { Input } from '@/components/ui'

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

  const field = (key: keyof typeof form, label: string) => (
    <div key={key}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
        {label}
      </label>
      <Input
        type={key.includes('password') ? 'password' : key === 'email' ? 'email' : 'text'}
        required
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  )

  return (
    <div style={{ width: '100%', maxWidth: 560 }}>
      <div
        style={{
          background: '#fff',
          borderRadius: 24,
          border: '1px solid #E2E8F0',
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
          padding: '48px 48px',
        }}
      >
        <Link
          to="/consumer/register"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            color: '#64748B',
            textDecoration: 'none',
            marginBottom: 28,
            fontWeight: 500,
          }}
        >
          <ArrowLeft size={14} />
          Back to registration type
        </Link>

        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0F172A' }}>Create consumer account</h1>
        <p style={{ fontSize: 13, color: '#64748B', marginTop: 6 }}>
          Register for a new water connection account.
        </p>

        <form onSubmit={handleSubmit} style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {error && (
            <div
              style={{
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 13,
                color: '#B91C1C',
              }}
            >
              {error}
            </div>
          )}
          {field('name', 'Full Name')}
          {field('email', 'Email Address')}
          {field('phone', 'Phone Number')}
          {field('password', 'Password')}
          {field('password_confirmation', 'Confirm Password')}
          {field('address', 'Address')}
          {field('ward_number', 'Ward Number')}
          {field('municipality', 'Municipality')}
          {field('district', 'District')}
          <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading}>
            Register
          </Button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#64748B', marginTop: 20 }}>
          Already registered?{' '}
          <Link to="/consumer/login" style={{ fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>

      <div style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: '#94A3B8' }}>
        <p>© 2026 Sovryxtech Company. All rights reserved.</p>
      </div>
    </div>
  )
}
