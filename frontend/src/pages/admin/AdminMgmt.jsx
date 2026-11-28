import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'

const ROLE_LABELS = { superadmin: 'SuperAdmin', admin: 'Admin', user: 'İstifadəçi' }
const ROLE_COLORS = {
  superadmin: 'bg-purple-900/40 text-purple-300 border border-purple-800/50',
  admin:      'bg-indigo-900/40 text-indigo-300 border border-indigo-800/50',
  user:       'bg-emerald-900/40 text-emerald-300 border border-emerald-800/50',
}

// All tabs that can be assigned (companies is superadmin-only, not assignable)
const ALL_TABS = [
  { key: 'dashboard',    label: 'Dashboard',     icon: '📊' },
  { key: 'modules',      label: 'Modullar',       icon: '📚' },
  { key: 'campaigns',    label: 'Kampaniyalar',   icon: '🎯' },
  { key: 'employees',    label: 'Əməkdaşlar',    icon: '👤' },
  { key: 'groups',       label: 'Qruplar',        icon: '👥' },
  { key: 'results',      label: 'Nəticələr',      icon: '📈' },
  { key: 'certificates', label: 'Sertifikatlar',  icon: '🎓' },
  { key: 'admins',       label: 'İstifadəçilər',  icon: '⚙️' },
]

function getAllowedRoles(myRole) {
  if (myRole === 'superadmin') return ['superadmin', 'admin', 'user']
  if (myRole === 'admin')      return ['admin', 'user']
  return []
}

// Tabs the current user can assign — limited to what they themselves can see
function getAssignableTabs(me) {
  if (me.role === 'superadmin') return ALL_TABS
  // null permissions = full access
  const myPerms = me.permissions === null ? ALL_TABS.map(t => t.key) : (me.permissions || [])
  return ALL_TABS.filter(t => myPerms.includes(t.key))
}

const initialForm = {
  email: '', full_name: '', password: '', role: 'admin', company_id: '', permissions: null
}

export default function AdminMgmt() {
  const { admin: me } = useAuth()
  const [users, setUsers]         = useState([])
  const [companies, setCompanies] = useState([])
  const [showForm, setShowForm]   = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(initialForm)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  const canManage = me?.role === 'superadmin' || me?.role === 'admin'

  const load = () => api.get('/admins').then(r => setUsers(r.data)).catch(() => {})
  const loadCompanies = () => api.get('/companies').then(r => setCompanies(r.data)).catch(() => {})

  useEffect(() => { load(); loadCompanies() }, [])

  // Build default permissions — all assignable tabs pre-selected
  const defaultPerms = (targetRole) => {
    if (targetRole === 'superadmin') return null
    return getAssignableTabs(me).map(t => t.key)
  }

  const openCreate = () => {
    setEditing(null)
    const role = me?.role === 'admin' ? 'admin' : 'admin'
    const def = {
      ...initialForm,
      role,
      company_id: me?.role === 'admin' ? (me.company_id || '') : '',
      permissions: defaultPerms(role),
    }
    setForm(def); setError(''); setShowForm(true)
  }

  const openEdit = (user) => {
    setEditing(user)
    setForm({
      email:       user.email,
      full_name:   user.full_name,
      password:    '',
      role:        user.role,
      company_id:  user.company_id || '',
      permissions: user.role === 'superadmin' ? null : (user.permissions ?? defaultPerms(user.role)),
    })
    setError(''); setShowForm(true)
  }

  const togglePermission = (key) => {
    setForm(f => {
      const current = f.permissions || []
      return {
        ...f,
        permissions: current.includes(key) ? current.filter(p => p !== key) : [...current, key]
      }
    })
  }

  const handleRoleChange = (newRole) => {
    setForm(f => ({
      ...f,
      role: newRole,
      company_id: newRole === 'superadmin' ? '' : f.company_id,
      permissions: defaultPerms(newRole),
    }))
  }

  const saveUser = async (e) => {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      if (!form.email || !form.full_name || (!editing && !form.password))
        throw new Error('Email, ad və şifrə doldurulmalıdır')
      if (form.password && form.password.length < 6)
        throw new Error('Şifrə ən az 6 simvol olmalıdır')
      if (form.role !== 'superadmin' && Array.isArray(form.permissions) && form.permissions.length === 0)
        throw new Error('Ən az bir tab seçilməlidir')

      const payload = {
        email:      form.email,
        full_name:  form.full_name,
        role:       form.role,
        company_id: form.role === 'superadmin' ? null : (form.company_id || null),
        permissions: form.role === 'superadmin' ? null : form.permissions,
      }
      if (form.password) payload.password = form.password

      if (editing) await api.patch(`/admins/${editing.id}`, payload)
      else         await api.post('/admins', payload)

      setShowForm(false); setEditing(null); setForm(initialForm); load()
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Xəta baş verdi')
    } finally { setSaving(false) }
  }

  const toggleActive = async (user) => {
    if (user.id === me.id) return
    try { await api.patch(`/admins/${user.id}`, { is_active: !user.is_active }); load() }
    catch (err) { alert(err.response?.data?.error || 'Xəta') }
  }

  const deleteUser = async (user) => {
    if (user.id === me.id) return
    if (!confirm(`"${user.full_name}" istifadəçisini birdəfəlik silmək istəyirsiniz?\nBu əməliyyat geri qaytarıla bilməz.`)) return
    try { await api.delete(`/admins/${user.id}`); load() }
    catch (err) { alert(err.response?.data?.error || 'Xəta baş verdi') }
  }

  if (!canManage) return (
    <div className="p-8 text-center">
      <div className="text-4xl mb-4">🔒</div>
      <p className="text-gray-400">Bu səhifəyə giriş icazəniz yoxdur</p>
    </div>
  )

  const allowedRoles = getAllowedRoles(me?.role)
  const assignableTabs = form.role !== 'superadmin' ? getAssignableTabs(me) : []

  return (
    <div className="p-4 lg:p-8 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">İstifadəçilər</h1>
          <p className="text-gray-400 mt-1 text-sm">
            {me?.role === 'superadmin'
              ? 'Bütün sistem istifadəçilərini idarə edin'
              : 'Şirkət daxili istifadəçiləri idarə edin'}
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">+ Yeni istifadəçi</button>
      </div>

      {showForm && (
        <div className="card mb-6 animate-fade-in">
          <h2 className="font-semibold text-white mb-5">
            {editing ? 'İstifadəçi Redaktə' : 'Yeni İstifadəçi'}
          </h2>
          <form onSubmit={saveUser} className="space-y-4">
            {/* Name + Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Ad Soyad</label>
                <input className="input" value={form.full_name}
                  onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
            </div>

            {/* Password + Role */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Şifrə {editing ? '(istəyə bağlı)' : '*'}</label>
                <input className="input" type="password" minLength={6}
                  placeholder={editing ? 'Dəyişmək üçün daxil edin' : 'Ən az 6 simvol'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
              </div>
              <div>
                <label className="label">Rol</label>
                <select className="input" value={form.role} onChange={e => handleRoleChange(e.target.value)}>
                  {allowedRoles.map(r => (
                    <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Company */}
            {form.role !== 'superadmin' && (
              <div>
                <label className="label">Şirkət</label>
                {me?.role === 'admin' ? (
                  <input className="input opacity-60" disabled
                    value={companies.find(c => c.id === me.company_id)?.name || ''} />
                ) : (
                  <select className="input" value={form.company_id}
                    onChange={e => setForm(f => ({ ...f, company_id: e.target.value }))} required>
                    <option value="">– Şirkət seçin –</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                )}
              </div>
            )}

            {/* Permissions — for admin and user roles */}
            {form.role !== 'superadmin' && assignableTabs.length > 0 && (
              <div className="rounded-xl border border-gray-700 bg-gray-800/40 p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="label mb-0">Görünəcək tablar</label>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setForm(f => ({ ...f, permissions: assignableTabs.map(t => t.key) }))}
                      className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                      Hamısı
                    </button>
                    <span className="text-gray-700">·</span>
                    <button type="button" onClick={() => setForm(f => ({ ...f, permissions: [] }))}
                      className="text-xs text-gray-500 hover:text-gray-400 transition-colors">
                      Heç biri
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {assignableTabs.map(tab => {
                    const active = (form.permissions || []).includes(tab.key)
                    return (
                      <button key={tab.key} type="button" onClick={() => togglePermission(tab.key)}
                        className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                          active
                            ? 'border-indigo-500/60 bg-indigo-600/20 text-indigo-300'
                            : 'border-gray-700 bg-gray-800 text-gray-500 hover:border-gray-600 hover:text-gray-400'
                        }`}>
                        <span>{tab.icon}</span>
                        <span>{tab.label}</span>
                        {active && (
                          <svg className="h-3 w-3 text-indigo-400 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-2.5 text-xs text-gray-600">
                  {ROLE_LABELS[form.role]} yalnız seçilmiş tabları görəcək · Seçilməyənlər gizlənir
                </p>
              </div>
            )}

            {form.role === 'superadmin' && (
              <div className="rounded-xl border border-purple-800/30 bg-purple-900/10 px-4 py-3">
                <p className="text-xs text-purple-400">SuperAdmin bütün tablara avtomatik çıxış əldə edir</p>
              </div>
            )}

            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t border-gray-800">
              <button type="button" className="btn-secondary w-full sm:w-auto"
                onClick={() => { setShowForm(false); setEditing(null); setError('') }}>
                Ləğv et
              </button>
              <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">
                {saving
                  ? (editing ? 'Yenilənir...' : 'Əlavə edilir...')
                  : (editing ? 'Yadda saxla' : 'İstifadəçi əlavə et')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* User list */}
      <div className="space-y-2.5">
        {users.map(u => (
          <div key={u.id}
            className={`card flex flex-col sm:flex-row items-start sm:items-center gap-4 ${!u.is_active ? 'opacity-50' : ''}`}>
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-full bg-indigo-900/50 flex items-center justify-center text-indigo-300 font-semibold flex-shrink-0">
                {u.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-medium text-white flex flex-wrap gap-2 items-center">
                  {u.full_name}
                  {u.id === me.id && <span className="text-xs text-gray-500 font-normal">(siz)</span>}
                  {!u.is_active && <span className="text-xs text-red-400 font-normal">deaktiv</span>}
                </div>
                <div className="text-sm text-gray-400 truncate">
                  {u.email}{u.company_name ? ` · ${u.company_name}` : ''}
                </div>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <span className="text-xs text-gray-600">
                    {u.last_login
                      ? `Son giriş: ${new Date(u.last_login).toLocaleDateString('ru')}`
                      : 'Hələ giriş yoxdur'}
                  </span>
                  {u.role !== 'superadmin' && Array.isArray(u.permissions) && (
                    <span className="text-xs text-gray-600 flex items-center gap-1">
                      {ALL_TABS.filter(t => u.permissions.includes(t.key)).map(t => (
                        <span key={t.key} title={t.label}>{t.icon}</span>
                      ))}
                    </span>
                  )}
                  {u.role !== 'superadmin' && u.permissions === null && (
                    <span className="text-xs text-gray-600">Tam giriş</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${ROLE_COLORS[u.role] || ROLE_COLORS.user}`}>
                {ROLE_LABELS[u.role] || u.role}
              </span>
              {u.id !== me.id && (
                <>
                  <button onClick={() => openEdit(u)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors">
                    Düzəliş
                  </button>
                  <button onClick={() => toggleActive(u)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors">
                    {u.is_active ? 'Deaktiv' : 'Aktiv'}
                  </button>
                  <button onClick={() => deleteUser(u)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-red-900/50 hover:bg-red-800/70 text-red-300 border border-red-800/50 transition-colors">
                    Sil
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
        {users.length === 0 && (
          <div className="card text-center py-12 text-gray-500">Hələ istifadəçi yoxdur</div>
        )}
      </div>
    </div>
  )
}
