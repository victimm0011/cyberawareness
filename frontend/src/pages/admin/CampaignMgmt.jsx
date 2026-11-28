import { useState, useEffect } from 'react'
import api from '../../lib/api'

export default function CampaignMgmt() {
  const [campaigns, setCampaigns]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [editing, setEditing]       = useState(null)
  const [modules, setModules]       = useState([])
  const [companies, setCompanies]   = useState([])
  const [groups, setGroups]         = useState([])
  const [employees, setEmployees]   = useState([])

  useEffect(() => {
    loadCampaigns()
    api.get('/modules/admin/all').then(r => setModules(r.data)).catch(console.error)
    api.get('/companies').then(r => setCompanies(r.data)).catch(console.error)
    api.get('/groups').then(r => setGroups(r.data)).catch(console.error)
    api.get('/employees').then(r => setEmployees(r.data)).catch(console.error)
  }, [])

  const loadCampaigns = () => {
    api.get('/campaigns')
      .then(r => setCampaigns(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  const handleDelete = async (id) => {
    if (!confirm('Kampaniyanı silmək istəyirsiniz?')) return
    try { await api.delete(`/campaigns/${id}`); loadCampaigns() }
    catch (e) { alert('Xəta: ' + e.response?.data?.error) }
  }

  const toggleActive = async (c) => {
    await api.patch(`/campaigns/${c.id}`, { is_active: !c.is_active })
    loadCampaigns()
  }

  const copyLink = (token) => {
    const url = `${window.location.origin}/join/${token}`
    navigator.clipboard.writeText(url)
    alert('Link kopyalandı: ' + url)
  }

  const getCampaignStatus = (campaign) => {
    const now   = new Date()
    const start = new Date(campaign.starts_at)
    const end   = new Date(campaign.ends_at)
    if (now < start) return { text: 'Başlamamış', color: 'gray' }
    if (now > end)   return { text: 'Bitib',      color: 'red'  }
    return { text: 'Aktiv', color: 'green' }
  }

  const targetLabel = (c) => {
    if (c.target_type === 'all')       return { icon: '🌐', text: 'Hamı' }
    if (c.target_type === 'groups')    return { icon: '👥', text: `${c.target_count} qrup` }
    if (c.target_type === 'employees') return { icon: '👤', text: `${c.target_count} əməkdaş` }
    return { icon: '🌐', text: 'Hamı' }
  }

  if (loading) return <div className="p-6 text-gray-400">Yüklənir...</div>

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Kampaniyalar</h1>
          <p className="text-gray-400 text-sm mt-1">Əməkdaşlara göndəriləcək təlim kampaniyaları</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          + Yeni Kampaniya
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="text-lg font-medium text-white mb-2">Hələ kampaniya yoxdur</h3>
          <p className="text-gray-400 mb-4">İlk kampaniyanızı yaradın</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">Kampaniya Yarat</button>
        </div>
      ) : (
        <div className="grid gap-4">
          {campaigns.map(c => {
            const status = getCampaignStatus(c)
            const target = targetLabel(c)
            return (
              <div key={c.id} className={`card flex items-start gap-4 ${!c.is_active ? 'opacity-60' : ''}`}>
                <div className="w-12 h-12 rounded-xl bg-indigo-900/40 flex items-center justify-center text-2xl flex-shrink-0">🎯</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white flex items-center gap-2 flex-wrap">
                    {c.title}
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      status.color === 'green' ? 'bg-green-900 text-green-400' :
                      status.color === 'red'   ? 'bg-red-900 text-red-400'    :
                                                 'bg-gray-800 text-gray-500'
                    }`}>{status.text}</span>
                    {!c.is_active && <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded">deaktiv</span>}
                  </div>
                  <div className="text-sm text-gray-400 flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-indigo-300">{target.icon} {target.text}</span>
                    {c.company_name
                      ? <><span>·</span><span className="text-indigo-400">🏢 {c.company_name}</span></>
                      : <><span>·</span><span className="text-gray-500">Bütün şirkətlər</span></>}
                    <span>·</span>
                    <span>{c.module_count} modul</span>
                    <span>·</span>
                    <span>{c.participant_count} iştirakçı</span>
                    <span>·</span>
                    <span className="text-yellow-400">
                      ⏱ {new Date(c.starts_at).toLocaleDateString('ru')} — {new Date(c.ends_at).toLocaleDateString('ru')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                  {c.target_type === 'all' ? (
                    <button onClick={() => copyLink(c.access_token)} className="btn-secondary text-sm py-2">
                      🔗 Link
                    </button>
                  ) : (
                    <span className={`text-xs px-2 py-1 rounded ${
                      c.emails_sent
                        ? 'bg-green-900/40 text-green-400'
                        : 'bg-yellow-900/40 text-yellow-400'
                    }`}>
                      {c.emails_sent ? '📧 Email getdi' : '⏳ Email gözləyir'}
                    </span>
                  )}
                  <button onClick={() => { setEditing(c); setShowModal(true) }} className="btn-secondary text-sm py-2">
                    Düzəliş
                  </button>
                  <button onClick={() => toggleActive(c)}
                    className="text-xs px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300">
                    {c.is_active ? '⏸ Deaktiv' : '▶ Aktiv'}
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="text-red-400 hover:text-red-300 text-sm py-2 px-2">
                    🗑
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <CampaignModal
          campaign={editing}
          modules={modules}
          companies={companies}
          groups={groups}
          employees={employees}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); loadCampaigns() }}
        />
      )}
    </div>
  )
}

function CampaignModal({ campaign, modules, companies, groups, employees, onClose, onSave }) {
  const [title, setTitle]                 = useState(campaign?.title || '')
  const [description, setDescription]     = useState(campaign?.description || '')
  const [isActive, setIsActive]           = useState(campaign?.is_active ?? true)
  const [startsAt, setStartsAt]           = useState(campaign?.starts_at ? campaign.starts_at.slice(0, 16) : '')
  const [endsAt, setEndsAt]               = useState(campaign?.ends_at   ? campaign.ends_at.slice(0, 16)   : '')
  const [companyId, setCompanyId]         = useState(campaign?.company_id || '')
  const [selectedModules, setSelectedModules] = useState(campaign?.modules?.map(m => m.id) || [])
  const [targetType, setTargetType]       = useState(campaign?.target_type || 'all')
  const [selectedTargets, setSelectedTargets] = useState(
    campaign?.targets?.map(t => t.target_id) || []
  )
  const [saving, setSaving]               = useState(false)
  const [error, setError]                 = useState('')
  const [empSearch, setEmpSearch]         = useState('')

  const toggleModule = (id) =>
    setSelectedModules(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const toggleTarget = (id) =>
    setSelectedTargets(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const filteredEmps = employees.filter(e =>
    e.full_name.toLowerCase().includes(empSearch.toLowerCase()) ||
    e.email.toLowerCase().includes(empSearch.toLowerCase()) ||
    (e.position || '').toLowerCase().includes(empSearch.toLowerCase())
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim())              { setError('Başlıq vacibdir'); return }
    if (selectedModules.length === 0) { setError('Ən az bir modul seçin'); return }
    if (targetType !== 'all' && selectedTargets.length === 0) {
      setError('Ən az bir hədəf seçin'); return
    }
    setSaving(true); setError('')
    try {
      const payload = {
        title:       title.trim(),
        description: description.trim(),
        is_active:   isActive,
        starts_at:   startsAt ? new Date(startsAt).toISOString() : new Date().toISOString(),
        ends_at:     endsAt   ? new Date(endsAt).toISOString()   : new Date(Date.now() + 30*24*60*60*1000).toISOString(),
        company_id:  companyId || null,
        module_ids:  selectedModules,
        target_type: targetType,
        target_ids:  targetType === 'all' ? [] : selectedTargets,
      }
      if (campaign?.id) await api.patch(`/campaigns/${campaign.id}`, payload)
      else              await api.post('/campaigns', payload)
      onSave()
    } catch (e) {
      setError(e.response?.data?.error || 'Xəta baş verdi')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-800 flex items-center justify-between sticky top-0 bg-gray-900 z-10">
          <h2 className="text-xl font-bold text-white">
            {campaign ? 'Kampaniya Düzəliş' : 'Yeni Kampaniya'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>
          )}

          <div>
            <label className="label">Kampaniya Adı *</label>
            <input className="input" value={title} onChange={e => setTitle(e.target.value)}
              placeholder="Məsələn: RTH Mart Təlimi" />
          </div>

          <div>
            <label className="label">Təsvir</label>
            <textarea className="input min-h-[70px]" value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Kampaniya haqqında qısa məlumat" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Şirkət</label>
              <select className="input" value={companyId} onChange={e => setCompanyId(e.target.value)}>
                <option value="">— Hamısı üçün —</option>
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <input type="checkbox" id="isActive" checked={isActive}
                onChange={e => setIsActive(e.target.checked)}
                className="w-5 h-5 rounded bg-gray-800 border-gray-700 text-indigo-500" />
              <label htmlFor="isActive" className="text-gray-300">Aktiv</label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Başlama vaxtı</label>
              <input type="datetime-local" className="input" value={startsAt}
                onChange={e => setStartsAt(e.target.value)} />
              <p className="text-xs text-gray-500 mt-1">Boş buraxsanız, indi başlayacaq</p>
            </div>
            <div>
              <label className="label">Bitmə vaxtı</label>
              <input type="datetime-local" className="input" value={endsAt}
                onChange={e => setEndsAt(e.target.value)} />
              <p className="text-xs text-gray-500 mt-1">Boş buraxsanız, 30 gün sonra bitəcək</p>
            </div>
          </div>

          {/* Hədəf növü */}
          <div>
            <label className="label">Kampaniya Hədəfi</label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {[
                { value: 'all',       icon: '🌐', label: 'Hamı',        desc: 'Açıq link' },
                { value: 'groups',    icon: '👥', label: 'Qruplar',     desc: 'Seçilmiş qruplar' },
                { value: 'employees', icon: '👤', label: 'Əməkdaşlar', desc: 'Fərdi seçim' },
              ].map(opt => (
                <div key={opt.value} onClick={() => { setTargetType(opt.value); setSelectedTargets([]) }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    targetType === opt.value
                      ? 'border-indigo-500 bg-indigo-900/20'
                      : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                  }`}>
                  <div className="text-xl mb-1">{opt.icon}</div>
                  <div className="text-sm font-medium text-white">{opt.label}</div>
                  <div className="text-xs text-gray-500">{opt.desc}</div>
                </div>
              ))}
            </div>

            {/* Hədəf seçimi — qruplar */}
            {targetType === 'groups' && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Qrup seçin ({selectedTargets.length} seçilib)</p>
                {groups.length === 0 ? (
                  <p className="text-gray-500 text-sm">Əvvəlcə qrup yaradın (Qruplar menyusu)</p>
                ) : (
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {groups.map(g => (
                      <div key={g.id} onClick={() => toggleTarget(g.id)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                          selectedTargets.includes(g.id)
                            ? 'bg-indigo-900/30 border border-indigo-600/40'
                            : 'bg-gray-800/40 border border-gray-700/50 hover:border-gray-600'
                        }`}>
                        <div className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center ${
                          selectedTargets.includes(g.id) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-600'
                        }`}>
                          {selectedTargets.includes(g.id) && (
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span className="text-base">👥</span>
                        <div>
                          <div className="text-sm text-white font-medium">{g.name}</div>
                          <div className="text-xs text-gray-500">{g.employee_count} əməkdaş</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Hədəf seçimi — fərdi əməkdaşlar */}
            {targetType === 'employees' && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-gray-500">{selectedTargets.length} əməkdaş seçilib</p>
                </div>
                {employees.length === 0 ? (
                  <p className="text-gray-500 text-sm">Əvvəlcə əməkdaş əlavə edin (Əməkdaşlar menyusu)</p>
                ) : (
                  <>
                    <input
                      className="input mb-2 text-sm py-2"
                      placeholder="Əməkdaş axtar..."
                      value={empSearch}
                      onChange={e => setEmpSearch(e.target.value)}
                    />
                    <div className="space-y-1 max-h-48 overflow-y-auto">
                      {filteredEmps.map(emp => (
                        <div key={emp.id} onClick={() => toggleTarget(emp.id)}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all ${
                            selectedTargets.includes(emp.id)
                              ? 'bg-indigo-900/30 border border-indigo-600/40'
                              : 'bg-gray-800/40 border border-gray-700/50 hover:border-gray-600'
                          }`}>
                          <div className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center ${
                            selectedTargets.includes(emp.id) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-600'
                          }`}>
                            {selectedTargets.includes(emp.id) && (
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
                            <div className="text-xs text-gray-500 truncate">{emp.email}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {targetType !== 'all' && (
              <div className="mt-2 p-3 bg-blue-900/20 border border-blue-800/40 rounded-lg">
                <p className="text-xs text-blue-300">
                  📧 Təyin olunan başlama vaxtı çatdıqda hədəf əməkdaşlara avtomatik email göndəriləcək.
                </p>
              </div>
            )}
          </div>

          {/* Modullar */}
          <div>
            <label className="label">Modullar ({selectedModules.length} seçilib) *</label>
            {modules.length === 0 ? (
              <p className="text-gray-500 text-sm mt-2">Hələ modul yoxdur. Əvvəlcə modul yaradın.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-2 max-h-48 overflow-y-auto pr-1">
                {modules.map(m => (
                  <div key={m.id} onClick={() => toggleModule(m.id)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedModules.includes(m.id)
                        ? 'border-indigo-500 bg-indigo-900/20'
                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                    }`}>
                    <div className="flex items-center gap-2">
                      <span className="text-base">
                        {m.type === 'video' ? '🎬' : m.type === 'quiz' ? '❓' : m.type === 'game' ? '🎓' : '📄'}
                      </span>
                      <span className="text-white text-sm font-medium truncate">{m.title}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 ml-6">{m.xp_reward} XP</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
            <button type="button" onClick={onClose} className="btn-secondary">Ləğv et</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saxlanılır...' : campaign ? 'Yadda saxla' : 'Kampaniya yarat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
