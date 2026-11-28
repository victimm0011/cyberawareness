import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function SuperAdminLogin() {
  const { login }  = useAuth()
  const navigate   = useNavigate()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const data = await login(form.email.trim().toLowerCase(), form.password)
      if (data.admin.role !== 'superadmin') {
        sessionStorage.removeItem('admin_token')
        sessionStorage.removeItem('admin_data')
        setError('Giriş icazəniz yoxdur')
        setLoading(false)
        return
      }
      navigate('/admin')
    } catch {
      setError('Email və ya şifrə yanlışdır')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07090e] px-6">
      <div className="w-full max-w-[360px]">

        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 border border-slate-700/60 text-lg">
            🛡️
          </div>
          <span className="text-slate-300 font-medium text-sm">CyberAwareness</span>
        </div>

        <div className="mb-8">
          <h1 className="text-[1.75rem] font-bold text-white leading-tight">Xoş gəlmisiniz</h1>
          <p className="mt-1.5 text-sm text-slate-500">Davam etmək üçün daxil olun</p>
        </div>

        <form onSubmit={handle} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
            <input
              className="input"
              type="email"
              placeholder=""
              value={form.email}
              onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setError('') }}
              autoFocus
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Şifrə</label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setError('') }}
              required
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-3.5 py-2.5 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full py-3 rounded-xl font-semibold text-sm bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Yoxlanılır...
              </span>
            ) : 'Daxil ol'}
          </button>
        </form>

      </div>
    </div>
  )
}
