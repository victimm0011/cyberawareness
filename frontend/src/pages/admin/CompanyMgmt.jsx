import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { useAuth } from '../../context/AuthContext'

const toSlug = (name) =>
  name.toLowerCase()
    .replace(/ə/g,'e').replace(/ı/g,'i').replace(/ü/g,'u').replace(/ö/g,'o')
    .replace(/ş/g,'s').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/[^a-z0-9]/g,'-')
    .replace(/-+/g,'-').replace(/(^-|-$)/g,'')

export default function CompanyMgmt() {
  const { admin } = useAuth()
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [adminUsers, setAdminUsers] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (admin?.role !== 'superadmin') return
    loadCompanies()
    api.get('/admins').then(r => setAdminUsers(r.data)).catch(console.error)
  }, [admin])

  const loadCompanies = () => {
    api.get('/companies')
      .then(r => setCompanies(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  const handleSaveCompany = async (name) => {
    setSaving(true)
    setError('')
    try {
      const slug = toSlug(name)
      if (editing?.id) {
        await api.patch(`/companies/${editing.id}`, { name, slug })
      } else {
        await api.post('/companies', { name, slug })
      }
      setShowModal(false)
      setEditing(null)
      loadCompanies()
    } catch (e) {
      setError(e.response?.data?.error || 'Xəta baş verdi')
    } finally {
      setSaving(false)
    }
  }

  const handleAssignAdmin = async (companyId, adminId) => {
    if (!adminId) return
    try {
      await api.patch(`/admins/${adminId}`, { company_id: companyId })
      api.get('/admins').then(r => setAdminUsers(r.data)).catch(console.error)
      loadCompanies()
    } catch (e) {
      alert('Xəta: ' + e.response?.data?.error)
    }
  }

  const toggleCompanyActive = async (company) => {
    try {
      await api.patch(`/companies/${company.id}`, { name: company.name, slug: company.slug, is_active: !company.is_active })
      loadCompanies()
    } catch (e) {
      alert('Xəta: ' + e.response?.data?.error)
    }
  }

  const handleDeleteCompany = async (company) => {
    if (!confirm(`"${company.name}" şirkətini silmək istəyirsiniz?`)) return
    try {
      await api.delete(`/companies/${company.id}`)
      loadCompanies()
    } catch (e) {
      alert('Xəta: ' + e.response?.data?.error)
    }
  }

  if (admin?.role !== 'superadmin') {
    return <div className="p-6 text-gray-400">Superadmin yetkisi lazımdır</div>
  }

  if (loading) return <div className="p-6 text-gray-400">Yüklənir...</div>

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Şirkətlər</h1>
          <p className="text-gray-400 text-sm mt-1">Şirkətləri idarə edin və adminləri təyin edin</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          + Yeni Şirkət
        </button>
      </div>

      <div className="grid gap-4">
        {companies.map(c => (
          <div key={c.id} className={`card flex items-center gap-4 ${!c.is_active ? 'opacity-60' : ''}`}>
            <div className="w-12 h-12 rounded-xl bg-blue-900/40 flex items-center justify-center text-2xl flex-shrink-0">🏢</div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-white flex items-center gap-2">
                {c.name}
                {!c.is_active && <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded">deaktiv</span>}
              </div>
              {adminUsers.some(a => a.company_id === c.id) && (
                <div className="text-sm text-gray-400">Admin: {adminUsers.find(a => a.company_id === c.id)?.full_name}</div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
              <button onClick={() => { setEditing(c); setShowModal(true) }}
                className="text-xs px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 whitespace-nowrap">
                Düzəliş
              </button>
              <select
                className="input text-sm py-1 min-w-[220px] max-w-xs"
                onChange={e => handleAssignAdmin(c.id, e.target.value)}
                value={adminUsers.find(a => a.company_id === c.id)?.id || ''}
              >
                <option value="">Admin təyin et</option>
                {adminUsers.filter(a => a.role === 'admin').map(a => (
                  <option key={a.id} value={a.id}>{a.full_name} ({a.email})</option>
                ))}
              </select>
              <button onClick={() => toggleCompanyActive(c)}
                className="text-xs px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 whitespace-nowrap">
                {c.is_active ? 'Deaktiv et' : 'Aktiv et'}
              </button>
              <button onClick={() => handleDeleteCompany(c)}
                className="text-xs px-3 py-2 rounded-lg bg-red-900 hover:bg-red-800 text-white whitespace-nowrap">
                Sil
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <CompanyModal
          company={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={handleSaveCompany}
          saving={saving}
          error={error}
        />
      )}
    </div>
  )
}

function CompanyModal({ company, onClose, onSave, saving, error }) {
  const [name, setName] = useState(company?.name || '')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      alert('Şirkət adı vacibdir')
      return
    }
    onSave(name.trim())
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 rounded-2xl w-full max-w-md">
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            {company ? 'Şirkət Düzəliş' : 'Yeni Şirkət'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>
          )}

          <div>
            <label className="label">Şirkət Adı</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)}
              placeholder="Məsələn: ABC Şirkəti" autoFocus />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
            <button type="button" onClick={onClose} className="btn-secondary">Ləğv et</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saxlanılır...' : company ? 'Yadda saxla' : 'Şirkət yarat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
