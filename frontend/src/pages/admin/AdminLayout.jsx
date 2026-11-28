import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const ROLE_LABELS = { superadmin: 'SuperAdmin', admin: 'Admin', user: 'İstifadəçi' }

const navItems = [
  { to: '/admin',              label: 'Dashboard',     icon: '📊', exact: true, roles: ['superadmin','admin','user'], permission: 'dashboard'    },
  { to: '/admin/modules',      label: 'Modullar',      icon: '📚',              roles: ['superadmin','admin','user'], permission: 'modules'      },
  { to: '/admin/campaigns',    label: 'Kampaniyalar',  icon: '🎯',              roles: ['superadmin','admin','user'], permission: 'campaigns'    },
  { to: '/admin/results',      label: 'Nəticələr',     icon: '📈',              roles: ['superadmin','admin','user'], permission: 'results'      },
  { to: '/admin/certificates', label: 'Sertifikatlar', icon: '🎓',              roles: ['superadmin','admin','user'], permission: 'certificates' },
  { to: '/admin/employees',    label: 'Əməkdaşlar',    icon: '👤',              roles: ['superadmin','admin','user'], permission: 'employees'   },
  { to: '/admin/groups',       label: 'Qruplar',       icon: '👥',              roles: ['superadmin','admin','user'], permission: 'groups'      },
  { to: '/admin/admins',       label: 'İstifadəçilər', icon: '⚙️',              roles: ['superadmin','admin','user'], permission: 'admins'       },
  { to: '/admin/companies',    label: 'Şirkətlər',     icon: '🏢',              roles: ['superadmin'] },
  { to: '/admin/phishing',    label: 'Phishing Sim',  icon: '🎣',              roles: ['superadmin','admin'] },
]

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const navigate = useNavigate()
  const [showPwd,     setShowPwd]     = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const visibleNav = navItems.filter(item => {
    if (!item.roles.includes(admin?.role)) return false
    if (admin?.role === 'superadmin') return true
    if (!item.permission) return true
    // null permissions = full access (no restrictions set)
    if (admin?.permissions === null || admin?.permissions === undefined) return true
    return admin.permissions.includes(item.permission)
  })

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-60 bg-gray-900 border-r border-gray-800 flex flex-col flex-shrink-0
        transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-lg">
              🛡️
            </div>
            <div>
              <div className="font-bold text-white text-sm">CyberAwareness</div>
              <div className="text-xs text-gray-500">Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Naviqasiya */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {visibleNav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                 ${isActive
                   ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
                   : 'text-gray-400 hover:text-white hover:bg-gray-800'}`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* İstifadəçi */}
        <div className="px-4 py-4 border-t border-gray-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-indigo-900/60 flex items-center justify-center text-indigo-300 text-sm font-bold flex-shrink-0">
              {admin?.full_name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs text-white font-medium truncate">{admin?.full_name}</div>
              <div className="text-xs text-gray-500">{ROLE_LABELS[admin?.role] || admin?.role}</div>
            </div>
          </div>
          <div className="space-y-1">
            <button
              onClick={() => setShowPwd(true)}
              className="w-full text-left text-xs text-gray-500 hover:text-indigo-400 transition-colors px-1 py-1"
            >
              🔑 Şifrəni dəyiş
            </button>
            <button
              onClick={handleLogout}
              className="w-full text-left text-xs text-gray-500 hover:text-red-400 transition-colors px-1 py-1"
            >
              → Çıxış et
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 bg-gray-900 border-b border-gray-800 sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-400 hover:text-white text-xl leading-none"
          >
            ☰
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-sm">🛡️</div>
            <span className="text-white font-semibold text-sm">CyberAwareness</span>
          </div>
        </div>

        <main className="flex-1 overflow-auto min-w-0">
          <Outlet />
        </main>
      </div>

      {showPwd && <ChangePasswordModal onClose={() => setShowPwd(false)} />}
    </div>
  )
}

function ChangePasswordModal({ onClose }) {
  const [form, setForm]     = useState({ current_password: '', new_password: '', confirm: '' })
  const [error, setError]   = useState('')
  const [ok, setOk]         = useState(false)
  const [saving, setSaving] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    if (form.new_password !== form.confirm) { setError('Yeni şifrələr uyğun gəlmir'); return }
    if (form.new_password.length < 6) { setError('Şifrə ən az 6 simvol olmalıdır'); return }
    setSaving(true); setError('')
    try {
      await api.post('/auth/change-password', {
        current_password: form.current_password,
        new_password: form.new_password
      })
      setOk(true)
    } catch (err) {
      setError(err.response?.data?.error || 'Xəta baş verdi')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-sm">
        <div className="p-5 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Şifrəni dəyiş</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>
        <div className="p-5">
          {ok ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-3">✅</div>
              <p className="text-green-400 font-medium mb-4">Şifrə uğurla dəyişdirildi</p>
              <button onClick={onClose} className="btn-primary w-full">Bağla</button>
            </div>
          ) : (
            <form onSubmit={handle} className="space-y-4">
              <div>
                <label className="label">Cari şifrə</label>
                <input className="input" type="password"
                  value={form.current_password}
                  onChange={e => setForm(f => ({ ...f, current_password: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Yeni şifrə</label>
                <input className="input" type="password" minLength={6}
                  value={form.new_password}
                  onChange={e => setForm(f => ({ ...f, new_password: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Yeni şifrəni təsdiqlə</label>
                <input className="input" type="password"
                  value={form.confirm}
                  onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} required />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="btn-secondary flex-1">Ləğv et</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saxlanır...' : 'Dəyiş'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
