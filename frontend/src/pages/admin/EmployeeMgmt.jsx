import { useState, useEffect, useRef } from 'react'
import api from '../../lib/api'
import { useAuth } from '../../context/AuthContext'

export default function EmployeeMgmt() {
  const { admin } = useAuth()
  const [employees, setEmployees] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [search, setSearch]       = useState('')
  const [importModal, setImportModal] = useState(false)

  useEffect(() => {
    load()
    if (admin?.role === 'superadmin') {
      api.get('/companies').then(r => setCompanies(r.data)).catch(console.error)
    }
  }, [])

  const load = () => {
    setLoading(true)
    api.get('/employees')
      .then(r => setEmployees(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  const handleDelete = async (id) => {
    if (!confirm('Əməkdaşı silmək istəyirsiniz?')) return
    try { await api.delete(`/employees/${id}`); load() }
    catch (e) { alert('Xəta: ' + (e.response?.data?.error || e.message)) }
  }

  const filtered = employees.filter(e =>
    e.full_name.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase()) ||
    (e.position || '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="p-6 text-gray-400">Yüklənir...</div>

  return (
    <div className="p-6">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Əməkdaşlar</h1>
          <p className="text-gray-400 text-sm mt-1">Şirkətin işçi heyəti və kampaniya iştirakçıları</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setImportModal(true)} className="btn-secondary text-sm py-2 px-4">
            📥 Excel İdxal
          </button>
          <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
            + Yeni Əməkdaş
          </button>
        </div>
      </div>

      {/* Axtarış */}
      <div className="mb-4">
        <input
          className="input max-w-sm"
          placeholder="Ad, email və ya vəzifə axtar..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">👤</div>
          <h3 className="text-lg font-medium text-white mb-2">
            {search ? 'Nəticə tapılmadı' : 'Hələ əməkdaş yoxdur'}
          </h3>
          {!search && (
            <p className="text-gray-400 mb-4">İlk əməkdaşı əlavə edin və ya Excel ilə toplu idxal edin</p>
          )}
          {!search && (
            <div className="flex gap-3 justify-center">
              <button onClick={() => setImportModal(true)} className="btn-secondary">📥 Excel İdxal</button>
              <button onClick={() => setShowModal(true)} className="btn-primary">Əməkdaş Əlavə Et</button>
            </div>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ad Soyad</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Vəzifə</th>
                {admin?.role === 'superadmin' && (
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Şirkət</th>
                )}
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Qruplar</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-900/60 flex items-center justify-center text-indigo-300 text-sm font-bold flex-shrink-0">
                        {emp.full_name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-white text-sm font-medium">{emp.full_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400">{emp.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{emp.position || '—'}</td>
                  {admin?.role === 'superadmin' && (
                    <td className="px-4 py-3 text-sm text-gray-400">{emp.company_name || '—'}</td>
                  )}
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {emp.groups?.length > 0 ? emp.groups.map(g => (
                        <span key={g.id} className="text-xs px-2 py-0.5 rounded-full bg-indigo-900/40 text-indigo-300 border border-indigo-800">
                          {g.name}
                        </span>
                      )) : <span className="text-xs text-gray-600">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      emp.is_active ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-500'
                    }`}>
                      {emp.is_active ? 'Aktiv' : 'Deaktiv'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => { setEditing(emp); setShowModal(true) }}
                        className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-700 transition-colors"
                      >
                        Düzəliş
                      </button>
                      <button
                        onClick={() => handleDelete(emp.id)}
                        className="text-xs text-red-500 hover:text-red-400 px-2 py-1 rounded hover:bg-red-900/20 transition-colors"
                      >
                        Sil
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 border-t border-gray-800 text-xs text-gray-500">
            Cəmi: {filtered.length} əməkdaş
          </div>
        </div>
      )}

      {showModal && (
        <EmployeeModal
          employee={editing}
          companies={companies}
          isSuperAdmin={admin?.role === 'superadmin'}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); load() }}
        />
      )}

      {importModal && (
        <ImportModal
          companies={companies}
          isSuperAdmin={admin?.role === 'superadmin'}
          onClose={() => setImportModal(false)}
          onDone={() => { setImportModal(false); load() }}
        />
      )}
    </div>
  )
}

function ImportModal({ companies, isSuperAdmin, onClose, onDone }) {
  const fileRef             = useRef(null)
  const [file, setFile]     = useState(null)
  const [companyId, setCompanyId] = useState('')
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError]   = useState('')

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (!f.name.match(/\.xlsx?$/i)) { setError('Yalnız .xlsx faylı qəbul edilir'); return }
    setFile(f); setError(''); setResult(null)
  }

  const handleImport = async () => {
    if (!file) { setError('Fayl seçin'); return }
    if (isSuperAdmin && !companyId) { setError('Şirkət seçin'); return }
    setUploading(true); setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      if (isSuperAdmin) fd.append('company_id', companyId)
      const { data } = await api.post('/employees/import', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(data)
    } catch (e) {
      setError(e.response?.data?.error || 'Xəta baş verdi')
    } finally { setUploading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md">
        <div className="p-5 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">📥 Excel ilə Toplu İdxal</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>

        <div className="p-5 space-y-4">
          {!result ? (
            <>
              <div className="bg-gray-800/60 rounded-xl p-4 text-sm text-gray-400 space-y-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-gray-300 mb-2">Fayl formatı:</p>
                    <p>• <span className="text-white">A sütunu:</span> Ad Soyad</p>
                    <p>• <span className="text-white">B sütunu:</span> E-poçt</p>
                    <p>• <span className="text-white">C sütunu:</span> Vəzifə (istəğe bağlı)</p>
                    <p>• <span className="text-white">D sütunu:</span> Şöbə (istəğe bağlı)</p>
                    <p className="text-xs text-gray-500 mt-2">İlk sətir başlıq olmalıdır. Mövcud emaillər ötürüləcək.</p>
                  </div>
                  <button
                    onClick={async () => {
                      const res = await api.get('/employees/import-template', { responseType: 'blob' })
                      const url = URL.createObjectURL(res.data)
                      const a = document.createElement('a'); a.href = url
                      a.download = 'employee_template.xlsx'; a.click()
                      URL.revokeObjectURL(url)
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 whitespace-nowrap flex items-center gap-1 mt-1 shrink-0"
                  >
                    ⬇ Şablon
                  </button>
                </div>
              </div>

              {isSuperAdmin && (
                <div>
                  <label className="label">Şirkət *</label>
                  <select className="input" value={companyId} onChange={e => setCompanyId(e.target.value)}>
                    <option value="">— Şirkət seçin —</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="label">Excel faylı (.xlsx) *</label>
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-700 hover:border-indigo-600 rounded-xl p-6 text-center cursor-pointer transition-colors"
                >
                  {file ? (
                    <div>
                      <div className="text-2xl mb-1">📄</div>
                      <p className="text-white text-sm font-medium">{file.name}</p>
                      <p className="text-gray-500 text-xs">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  ) : (
                    <div>
                      <div className="text-3xl mb-2">📂</div>
                      <p className="text-gray-400 text-sm">Faylı buraya sürükləyin və ya <span className="text-indigo-400">seçin</span></p>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFile} />
              </div>

              {error && (
                <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>
              )}

              <div className="flex gap-3 pt-1">
                <button onClick={onClose} className="btn-secondary flex-1">Ləğv et</button>
                <button onClick={handleImport} disabled={uploading || !file} className="btn-primary flex-1">
                  {uploading ? 'İdxal edilir...' : 'İdxal Et'}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-900/30 border border-green-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-green-400">{result.added}</div>
                  <div className="text-sm text-gray-400 mt-1">Əlavə edildi</div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 text-center">
                  <div className="text-3xl font-bold text-gray-300">{result.skipped}</div>
                  <div className="text-sm text-gray-400 mt-1">Ötürüldü</div>
                </div>
              </div>
              <div className="bg-gray-800/60 rounded-xl p-3 text-center">
                <p className="text-sm text-gray-400">Fayldakı ümumi sətir: <span className="text-white">{result.total}</span></p>
              </div>
              {result.skippedEmails?.length > 0 && (
                <div className="bg-amber-900/20 border border-amber-800/50 rounded-xl p-3">
                  <p className="text-xs text-amber-400 font-medium mb-2">Ötürülən emaillər (dublikat):</p>
                  <div className="space-y-0.5 max-h-24 overflow-y-auto">
                    {result.skippedEmails.map(e => (
                      <p key={e} className="text-xs text-gray-400 font-mono">{e}</p>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={onDone} className="btn-primary w-full">Bağla</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function EmployeeModal({ employee, companies, isSuperAdmin, onClose, onSave }) {
  const [form, setForm]     = useState({
    full_name:  employee?.full_name  || '',
    email:      employee?.email      || '',
    position:   employee?.position   || '',
    company_id: employee?.company_id || '',
    is_active:  employee?.is_active  ?? true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.full_name.trim()) { setError('Ad soyad vacibdir'); return }
    if (!form.email.trim())     { setError('Email vacibdir'); return }
    if (isSuperAdmin && !form.company_id) { setError('Şirkət seçin'); return }
    setSaving(true); setError('')
    try {
      if (employee?.id) await api.patch(`/employees/${employee.id}`, form)
      else              await api.post('/employees', form)
      onSave()
    } catch (e) {
      setError(e.response?.data?.error || 'Xəta baş verdi')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md">
        <div className="p-5 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {employee ? 'Əməkdaşı Düzəliş Et' : 'Yeni Əməkdaş'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>
          )}
          <div>
            <label className="label">Ad Soyad *</label>
            <input className="input" value={form.full_name}
              onChange={e => set('full_name', e.target.value)} placeholder="Məsələn: Əli Əliyev" required />
          </div>
          <div>
            <label className="label">Email *</label>
            <input className="input" type="email" value={form.email}
              onChange={e => set('email', e.target.value)} placeholder="ali@company.az" required />
          </div>
          <div>
            <label className="label">Vəzifə</label>
            <input className="input" value={form.position}
              onChange={e => set('position', e.target.value)} placeholder="Məsələn: Mühasib, Sysadmin..." />
          </div>
          {isSuperAdmin && (
            <div>
              <label className="label">Şirkət *</label>
              <select className="input" value={form.company_id} onChange={e => set('company_id', e.target.value)}>
                <option value="">— Şirkət seçin —</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          <div className="flex items-center gap-3">
            <input type="checkbox" id="emp-active" checked={form.is_active}
              onChange={e => set('is_active', e.target.checked)}
              className="w-4 h-4 rounded bg-gray-800 border-gray-700 text-indigo-500" />
            <label htmlFor="emp-active" className="text-gray-300 text-sm">Aktiv</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Ləğv et</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saxlanır...' : employee ? 'Yadda Saxla' : 'Əlavə Et'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
