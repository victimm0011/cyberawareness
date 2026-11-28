import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../lib/api'

export default function AdminSetup() {
  const navigate = useNavigate()
  const [form, setForm]         = useState({ email: '', password: '', full_name: '' })
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [checking, setChecking] = useState(true)
  const [exists, setExists]     = useState(false)

  useEffect(() => {
    api.get('/auth/admin-exists')
      .then(r => { setExists(r.data.exists) })
      .catch(() => {})
      .finally(() => setChecking(false))
  }, [])

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { data } = await api.post('/auth/setup', form)
      sessionStorage.setItem('admin_token', data.token)
      sessionStorage.setItem('admin_data', JSON.stringify(data.admin))
      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.error || 'Xəta baş verdi')
    } finally { setLoading(false) }
  }

  if (checking) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-gray-400">Yüklənir...</div>
    </div>
  )

  if (exists) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-slide-up text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-xl font-bold text-white mb-2">Admin hesabı mövcuddur</h1>
        <p className="text-gray-400 text-sm mb-6">Sistem artıq qurulmuşdur. Mövcud hesabınızla daxil olun.</p>
        <Link to="/admin/login" className="btn-primary inline-block px-8 py-3">
          Daxil ol →
        </Link>
        <p className="text-gray-600 text-xs mt-4">
          Giriş məlumatlarını unutmusunuzsa, verilənlər bazasında admins cədvəlini yoxlayın.
        </p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-slide-up">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">⚙️</div>
          <h1 className="text-xl font-bold text-white">İlk Admin Hesabı</h1>
          <p className="text-gray-500 text-sm mt-1">Sistemi ilk dəfə qurursunuz</p>
        </div>
        <div className="card">
          <form onSubmit={handle} className="space-y-4">
            <div>
              <label className="label">Ad Soyad</label>
              <input className="input" placeholder="Əli Əliyev"
                value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="admin@sirket.az"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Şifrə</label>
              <input className="input" type="password" placeholder="Minimum 6 simvol"
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                minLength={6} required />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Yaradılır...' : 'SuperAdmin yarat'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
