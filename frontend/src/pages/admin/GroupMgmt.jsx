import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { useAuth } from '../../context/AuthContext'

export default function GroupMgmt() {
  const { admin } = useAuth()
  const [groups, setGroups]       = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]     = useState(null)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    try {
      const [gRes, eRes] = await Promise.all([
        api.get('/groups'),
        api.get('/employees'),
      ])
      setGroups(gRes.data)
      setEmployees(eRes.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Qrupu silmək istəyirsiniz? Əməkdaşlar silinməyəcək.')) return
    try { await api.delete(`/groups/${id}`); load() }
    catch (e) { alert('Xəta: ' + (e.response?.data?.error || e.message)) }
  }

  if (loading) return <div className="p-6 text-gray-400">Yüklənir...</div>

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Qruplar</h1>
          <p className="text-gray-400 text-sm mt-1">Əməkdaşları qruplara bölün, kampaniyaları qruplara göndərin</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          + Yeni Qrup
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">👥</div>
          <h3 className="text-lg font-medium text-white mb-2">Hələ qrup yoxdur</h3>
          <p className="text-gray-400 mb-4">Əməkdaşları qruplara bölün (Hüquq, IT, Maliyyə...)</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">Qrup Yarat</button>
        </div>
      ) : (
        <div className="grid gap-4">
          {groups.map(g => (
            <div key={g.id} className="card">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-900/40 flex items-center justify-center text-xl flex-shrink-0">
                    👥
                  </div>
                  <div>
                    <div className="font-medium text-white">{g.name}</div>
                    {g.description && (
                      <div className="text-sm text-gray-400 mt-0.5">{g.description}</div>
                    )}
                    <div className="text-xs text-gray-500 mt-1">{g.employee_count} əməkdaş</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => { setEditing(g); setShowModal(true) }}
                    className="btn-secondary text-sm py-1.5"
                  >
                    Düzəliş
                  </button>
                  <button
                    onClick={() => handleDelete(g.id)}
                    className="text-red-400 hover:text-red-300 text-sm py-1.5 px-2"
                  >
                    🗑
                  </button>
                </div>
              </div>

              {/* Əməkdaşlar */}
              {g.employees?.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-800">
                  {g.employees.map(e => (
                    <div key={e.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800/60 border border-gray-700">
                      <div className="w-5 h-5 rounded-full bg-indigo-900/60 flex items-center justify-center text-indigo-300 text-xs font-bold flex-shrink-0">
                        {e.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs text-white font-medium">{e.full_name}</div>
                        {e.position && <div className="text-xs text-gray-500">{e.position}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="pt-3 border-t border-gray-800 text-sm text-gray-600 italic">
                  Bu qrupda hələ əməkdaş yoxdur
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <GroupModal
          group={editing}
          allEmployees={employees}
          isSuperAdmin={admin?.role === 'superadmin'}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); load() }}
        />
      )}
    </div>
  )
}

function GroupModal({ group, allEmployees, isSuperAdmin, onClose, onSave }) {
  const [name, setName]           = useState(group?.name || '')
  const [description, setDesc]    = useState(group?.description || '')
  const [selectedEmps, setSelected] = useState(
    group?.employees?.map(e => e.id) || []
  )
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [search, setSearch]       = useState('')

  const toggle = (id) => setSelected(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  )

  const filteredEmps = allEmployees.filter(e =>
    e.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (e.position || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) { setError('Qrup adı vacibdir'); return }
    setSaving(true); setError('')
    try {
      if (group?.id) {
        await api.patch(`/groups/${group.id}`, {
          name: name.trim(), description: description.trim(), employee_ids: selectedEmps
        })
      } else {
        const { data: newGroup } = await api.post('/groups', {
          name: name.trim(), description: description.trim()
        })
        if (selectedEmps.length > 0) {
          await api.patch(`/groups/${newGroup.id}`, { name: name.trim(), employee_ids: selectedEmps })
        }
      }
      onSave()
    } catch (e) {
      setError(e.response?.data?.error || 'Xəta baş verdi')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="p-5 border-b border-gray-800 flex items-center justify-between flex-shrink-0">
          <h2 className="text-base font-semibold text-white">
            {group ? 'Qrupu Düzəliş Et' : 'Yeni Qrup'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-5 space-y-4 flex-shrink-0">
            {error && (
              <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>
            )}
            <div>
              <label className="label">Qrup Adı *</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)}
                placeholder="Məsələn: Hüquq şöbəsi, IT departamenti..." required />
            </div>
            <div>
              <label className="label">Təsvir</label>
              <input className="input" value={description} onChange={e => setDesc(e.target.value)}
                placeholder="Qısa izahat (istəyə bağlı)" />
            </div>
          </div>

          {/* Əməkdaş seçimi */}
          <div className="px-5 flex-1 overflow-hidden flex flex-col">
            <label className="label mb-2">
              Əməkdaşlar ({selectedEmps.length} seçilib)
            </label>
            <input
              className="input mb-3 flex-shrink-0"
              placeholder="Əməkdaş axtar..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <div className="overflow-y-auto flex-1 space-y-1 pr-1 mb-4">
              {filteredEmps.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                  {allEmployees.length === 0 ? 'Əvvəlcə əməkdaş əlavə edin' : 'Nəticə tapılmadı'}
                </p>
              ) : filteredEmps.map(emp => (
                <div
                  key={emp.id}
                  onClick={() => toggle(emp.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                    selectedEmps.includes(emp.id)
                      ? 'bg-indigo-900/30 border border-indigo-600/40'
                      : 'bg-gray-800/40 border border-gray-700/50 hover:border-gray-600'
                  }`}
                >
                  <div className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center ${
                    selectedEmps.includes(emp.id)
                      ? 'bg-indigo-600 border-indigo-600'
                      : 'border-gray-600'
                  }`}>
                    {selectedEmps.includes(emp.id) && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-indigo-900/50 flex items-center justify-center text-indigo-300 text-xs font-bold flex-shrink-0">
                    {emp.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white font-medium truncate">{emp.full_name}</div>
                    <div className="text-xs text-gray-500 truncate">{emp.email}{emp.position ? ` · ${emp.position}` : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="px-5 pb-5 flex gap-3 flex-shrink-0 border-t border-gray-800 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Ləğv et</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saxlanır...' : group ? 'Yadda Saxla' : 'Qrup Yarat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
