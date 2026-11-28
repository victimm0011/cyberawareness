import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login({ theme }) {
  const isLight = theme === 'light'
  const navigate = useNavigate()
  const { login, logout } = useAuth()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(email.trim().toLowerCase(), password)
      const { role } = data.admin

      if (role === 'superadmin') {
        logout()
        setError('SuperAdmin girişi üçün xüsusi paneldən istifadə edin')
        return
      }
      navigate('/admin')
    } catch (err) {
      if (!err.response) {
        setError('Server ilə əlaqə qurulamadı. Bir az gözləyib yenidən cəhd edin.')
      } else {
        setError(err.response.data?.error || 'Email və ya şifrə yanlışdır')
      }
    } finally {
      setLoading(false)
    }
  }

  const bg   = isLight ? 'bg-slate-100'  : 'bg-[#07090e]'
  const card = isLight
    ? 'bg-white border-slate-200 text-slate-900'
    : 'bg-slate-900/80 border-slate-800 text-slate-100'
  const lbl  = isLight ? 'text-slate-500' : 'text-slate-400'
  const hint = isLight ? 'text-slate-400' : 'text-slate-600'

  return (
    <div className={`min-h-screen flex flex-col ${bg}`}>
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(56,189,248,0.08),transparent_50%),radial-gradient(ellipse_at_80%_80%,rgba(168,85,247,0.08),transparent_50%)]" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-indigo-500 to-fuchsia-500 text-lg text-white shadow-lg">
            🛡️
          </div>
          <span className={`text-sm font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
            CyberAwareness
          </span>
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className={`rounded-full border px-4 py-2 text-xs font-medium transition ${isLight ? 'border-slate-300 text-slate-600 hover:bg-slate-200' : 'border-slate-700 text-slate-400 hover:bg-slate-800'}`}
        >
          Ana səhifə
        </button>
      </header>

      {/* Centered card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-[400px]">
          <div className={`rounded-2xl border p-8 shadow-2xl backdrop-blur-xl ${card}`}>

            <div className="mb-8">
              <h1 className="text-[1.75rem] font-bold leading-tight">Xoş gəlmisiniz</h1>
              <p className={`mt-1.5 text-sm ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                Davam etmək üçün daxil olun
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={`mb-1.5 block text-xs font-medium ${lbl}`}>Email</label>
                <input
                  className="input"
                  type="email"
                  placeholder=""
                  value={email}
                  autoFocus
                  required
                  onChange={e => { setEmail(e.target.value); setError('') }}
                />
              </div>

              <div>
                <label className={`mb-1.5 block text-xs font-medium ${lbl}`}>Şifrə</label>
                <input
                  className="input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  required
                  onChange={e => { setPassword(e.target.value); setError('') }}
                />
              </div>

              {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 active:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Yoxlanılır...
                  </span>
                ) : 'Daxil ol'}
              </button>
            </form>

            <p className={`mt-5 text-center text-xs ${hint}`}>
              CyberAwareness — Kibertəhlükəsizlik məlumatlandırma platforması
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
