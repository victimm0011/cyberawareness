import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../lib/api'

export default function UserChangePassword() {
  const [form, setForm] = useState({ new_password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [slug, setSlug] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const pendingSlug = localStorage.getItem('pending_user_slug')
    if (!pendingSlug) {
      navigate('/user/login')
      return
    }
    setSlug(pendingSlug)
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.new_password.length < 6) {
      setError('Yeni şifrə ən az 6 simvol olmalıdır')
      return
    }
    if (form.new_password !== form.confirm) {
      setError('Şifrələr uyğun gəlmir')
      return
    }
    setLoading(true)
    try {
      const token = localStorage.getItem(`session_${slug}`)
      if (!token) throw new Error('Session tapılmadı')
      await api.post('/participants/change-password', {
        session_token: token,
        new_password: form.new_password,
      })
      localStorage.removeItem('pending_user_slug')
      navigate(`/${slug}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Şifrə dəyişdirilmədi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-sky-500 text-3xl shadow-xl shadow-sky-500/30">🔐</div>
          <h1 className="mt-6 text-3xl font-semibold">Yeni şifrə təyin edin</h1>
          <p className="mt-3 text-sm text-slate-400">İlk giriş zamanı təhlükəsizliyə görə şifrənizi dəyişməyiniz tələb olunur.</p>
        </div>

        <div className="rounded-[2rem] border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-black/30">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Yeni şifrə</label>
              <input
                className="input"
                type="password"
                placeholder="Yeni şifrənizi daxil edin"
                value={form.new_password}
                onChange={e => setForm(f => ({ ...f, new_password: e.target.value }))}
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="label">Şifrəni təsdiq edin</label>
              <input
                className="input"
                type="password"
                placeholder="Yeni şifrənizi təkrar daxil edin"
                value={form.confirm}
                onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                required
                minLength={6}
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? 'Dəyişdirilir...' : 'Şifrəni dəyiş'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
