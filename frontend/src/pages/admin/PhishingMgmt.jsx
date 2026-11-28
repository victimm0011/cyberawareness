import { useState, useEffect, useRef } from 'react'
import api from '../../lib/api'
import { useAuth } from '../../context/AuthContext'

// ── Helpers ────────────────────────────────────────────────────────────────────
const DIFFICULTY_LABELS = { easy: 'Asan', medium: 'Orta', hard: 'Çətin' }
const DIFFICULTY_COLORS = {
  easy:   'bg-green-900/40 text-green-400 border-green-800',
  medium: 'bg-yellow-900/40 text-yellow-400 border-yellow-800',
  hard:   'bg-red-900/40 text-red-400 border-red-800',
}
const CATEGORY_LABELS = { credential: 'Giriş Məlumatları', link: 'Link', attachment: 'Əlavə' }
const CATEGORY_COLORS = {
  credential: 'bg-purple-900/40 text-purple-400 border-purple-800',
  link:       'bg-blue-900/40 text-blue-400 border-blue-800',
  attachment: 'bg-orange-900/40 text-orange-400 border-orange-800',
}
const STATUS_LABELS = { draft: 'Qaralama', running: 'Davam edir', completed: 'Tamamlandı' }
const STATUS_COLORS = {
  draft:     'bg-gray-800 text-gray-400',
  running:   'bg-blue-900/40 text-blue-400',
  completed: 'bg-green-900/40 text-green-400',
}
function fmtDate(ts) {
  if (!ts) return '—'
  return new Date(ts).toLocaleString('az-AZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
function pct(num, den) {
  if (!den) return '0%'
  return Math.round((num / den) * 100) + '%'
}

// ══════════════════════════════════════════════════════════════════════════════
export default function PhishingMgmt() {
  const { admin } = useAuth()
  const [tab, setTab] = useState('campaigns')
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)

  const tabs = [
    { id: 'campaigns',     label: 'Kampaniyalar', icon: '🎯' },
    { id: 'templates',     label: 'Şablonlar',    icon: '📧' },
    { id: 'landing-pages', label: 'Landing Pages', icon: '🌐' },
    { id: 'results',       label: 'Nəticələr',    icon: '📊' },
  ]

  function openResults(campaignId) {
    setSelectedCampaignId(campaignId)
    setTab('results')
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Phishing Simulyasiyası</h1>
        <p className="text-gray-400 text-sm mt-1">Phishing kampaniyaları, şablonlar və nəticələr</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900 rounded-xl p-1 mb-6 w-fit border border-gray-800">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${tab === t.id
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
          >
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {tab === 'templates'     && <TemplatesTab admin={admin} />}
      {tab === 'landing-pages' && <LandingPagesTab admin={admin} />}
      {tab === 'campaigns'     && <CampaignsTab admin={admin} onOpenResults={openResults} />}
      {tab === 'results'       && <ResultsTab admin={admin} initialCampaignId={selectedCampaignId} />}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// TEMPLATES TAB
// ══════════════════════════════════════════════════════════════════════════════
function TemplatesTab({ admin }) {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]     = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/phishing/templates').then(r => setTemplates(r.data)).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Bu şablonu silmək istəyirsiniz?')) return
    try { await api.delete(`/phishing/templates/${id}`); load() }
    catch (e) { alert(e.response?.data?.error || e.message) }
  }

  if (loading) return <div className="text-gray-400 py-12 text-center">Yüklənir...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-gray-400 text-sm">{templates.length} şablon</p>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          + Yeni Şablon
        </button>
      </div>

      {templates.length === 0 ? (
        <EmptyState icon="📧" title="Hələ şablon yoxdur" action={() => setShowModal(true)} actionLabel="Şablon Əlavə Et" />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Başlıq</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Kateqoriya</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Çətinlik</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Göndərici</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {templates.map(t => (
                <tr key={t.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-white text-sm font-medium">{t.title}</div>
                    <div className="text-gray-500 text-xs truncate max-w-xs">{t.subject}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full border ${CATEGORY_COLORS[t.category]}`}>
                      {CATEGORY_LABELS[t.category]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full border ${DIFFICULTY_COLORS[t.difficulty]}`}>
                      {DIFFICULTY_LABELS[t.difficulty]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400">{t.sender_name}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setEditing(t); setShowModal(true) }}
                        className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-700 transition-colors">
                        Düzəliş
                      </button>
                      <button onClick={() => handleDelete(t.id)}
                        className="text-xs text-red-500 hover:text-red-400 px-2 py-1 rounded hover:bg-red-900/20 transition-colors">
                        Sil
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <TemplateModal
          template={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); load() }}
        />
      )}
    </div>
  )
}

function TemplateModal({ template, onClose, onSave }) {
  const [form, setForm] = useState({
    title:        template?.title        || '',
    sender_name:  template?.sender_name  || 'IT Xidməti',
    sender_email: template?.sender_email || 'noreply@example.com',
    subject:      template?.subject      || '',
    body:         template?.body         || '',
    difficulty:   template?.difficulty   || 'medium',
    category:     template?.category     || 'credential',
  })
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')
  const [preview, setPreview] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.subject.trim() || !form.body.trim()) {
      setError('Başlıq, mövzu və mətn vacibdir'); return
    }
    setSaving(true); setError('')
    try {
      if (template?.id) await api.patch(`/phishing/templates/${template.id}`, form)
      else              await api.post('/phishing/templates', form)
      onSave()
    } catch (e) { setError(e.response?.data?.error || 'Xəta baş verdi') }
    finally { setSaving(false) }
  }

  const TOKEN_HINTS = ['{{first_name}}', '{{full_name}}', '{{email}}', '{{company}}', '{{position}}', '{{phish_link}}', '{{date}}']

  function replacePreviewTokens(text) {
    if (!text) return ''
    const today = new Date().toLocaleDateString('az-AZ')
    return text
      .split('{{first_name}}').join('Əli')
      .split('{{last_name}}').join('Hüseynov')
      .split('{{full_name}}').join('Əli Hüseynov')
      .split('{{email}}').join('ali.huseynov@sirket.az')
      .split('{{company}}').join('ABC Şirkəti')
      .split('{{position}}').join('Mühasib')
      .split('{{date}}').join(today)
      .split('{{phish_link}}').join('#phishing-link')
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-3xl my-6">
        <div className="p-5 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">{template ? 'Şablonu Düzəliş Et' : 'Yeni Şablon'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Başlıq *</label>
              <input className="input" value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>
            <div>
              <label className="label">Göndərici Adı</label>
              <input className="input" value={form.sender_name} onChange={e => set('sender_name', e.target.value)} />
            </div>
            <div>
              <label className="label">Göndərici Email</label>
              <input className="input" type="email" value={form.sender_email} onChange={e => set('sender_email', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Mövzu (Subject) *</label>
              <input className="input" value={form.subject} onChange={e => set('subject', e.target.value)} required />
            </div>
            <div>
              <label className="label">Çətinlik</label>
              <select className="input" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                <option value="easy">Asan</option>
                <option value="medium">Orta</option>
                <option value="hard">Çətin</option>
              </select>
            </div>
            <div>
              <label className="label">Kateqoriya</label>
              <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="credential">Giriş Məlumatları</option>
                <option value="link">Link</option>
                <option value="attachment">Əlavə</option>
              </select>
            </div>
          </div>

          {/* Token hints */}
          <div>
            <p className="label mb-2">Dəyişən tokenlar:</p>
            <div className="flex flex-wrap gap-2">
              {TOKEN_HINTS.map(tk => (
                <button
                  key={tk} type="button"
                  onClick={() => set('body', form.body + tk)}
                  className="text-xs px-2 py-1 rounded bg-gray-800 text-indigo-400 border border-gray-700 hover:bg-gray-700 transition-colors font-mono"
                >
                  {tk}
                </button>
              ))}
            </div>
          </div>

          {/* Body + Preview toggle */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label">Email Məzmunu (HTML) *</label>
              <button type="button" onClick={() => setPreview(p => !p)}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                {preview
                  ? <><svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M13.5 2h-11A1.5 1.5 0 001 3.5v9A1.5 1.5 0 002.5 14h11a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0013.5 2zM2 3.5a.5.5 0 01.5-.5h11a.5.5 0 01.5.5V5H2V3.5zM2 6h12v6.5a.5.5 0 01-.5.5h-11a.5.5 0 01-.5-.5V6z"/></svg> Redaktə</>
                  : <><svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M10.5 8a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/><path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8zm8 3.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z"/></svg> Email kimi bax</>
                }
              </button>
            </div>
            {preview ? (
              <div className="rounded-xl overflow-hidden flex flex-col border border-gray-600" style={{ height: 540 }}>
                {/* macOS-style title bar */}
                <div style={{ background: '#e8e8e8', borderBottom: '1px solid #ccc', padding: '7px 14px', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#ff5f57', display: 'inline-block', border: '1px solid #e0443e' }} />
                  <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#febc2e', display: 'inline-block', border: '1px solid #d4a017' }} />
                  <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#28c840', display: 'inline-block', border: '1px solid #1aab29' }} />
                  <span style={{ marginLeft: 10, fontSize: 11, color: '#888', fontFamily: 'monospace', userSelect: 'none' }}>
                    Gələn qutusu — alıcının gözü ilə
                  </span>
                </div>

                {/* Subject line */}
                <div style={{ background: '#fff', padding: '14px 20px 10px', borderBottom: '1px solid #e8e8e8', flexShrink: 0 }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#111', lineHeight: 1.3, fontFamily: 'Arial, sans-serif', marginBottom: 14 }}>
                    {replacePreviewTokens(form.subject) || <span style={{ color: '#aaa', fontStyle: 'italic' }}>Mövzu daxil edilməyib</span>}
                  </div>

                  {/* From / To row */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    {/* Avatar */}
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 15, fontWeight: 700, flexShrink: 0, fontFamily: 'Arial',
                    }}>
                      {(form.sender_name || 'I').charAt(0).toUpperCase()}
                    </div>
                    {/* Meta */}
                    <div style={{ flex: 1, fontFamily: 'Arial, sans-serif', fontSize: 13, lineHeight: 1.6 }}>
                      <div>
                        <strong style={{ color: '#111' }}>{form.sender_name || 'IT Xidməti'}</strong>
                        <span style={{ color: '#888', marginLeft: 6 }}>&lt;{form.sender_email || 'noreply@example.com'}&gt;</span>
                      </div>
                      <div style={{ color: '#888' }}>
                        Kimə: <span style={{ color: '#444' }}>Əli Hüseynov &lt;ali.huseynov@sirket.az&gt;</span>
                      </div>
                    </div>
                    {/* Date */}
                    <div style={{ color: '#999', fontSize: 12, whiteSpace: 'nowrap', fontFamily: 'Arial', paddingTop: 2 }}>
                      {new Date().toLocaleDateString('az-AZ')} {new Date().toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Email body */}
                <iframe
                  srcDoc={replacePreviewTokens(form.body)}
                  title="Email Preview"
                  style={{ flex: 1, border: 0, width: '100%', background: '#fff' }}
                  sandbox="allow-same-origin"
                />

                {/* Bottom note */}
                <div style={{ background: '#f9fafb', borderTop: '1px solid #e8e8e8', padding: '6px 16px', flexShrink: 0 }}>
                  <span style={{ fontSize: 11, color: '#aaa', fontFamily: 'Arial' }}>
                    💡 Nümunə məlumatlar: Əli Hüseynov · ali.huseynov@sirket.az · ABC Şirkəti · Mühasib
                  </span>
                </div>
              </div>
            ) : (
              <textarea
                className="input font-mono text-xs"
                rows={14}
                value={form.body}
                onChange={e => set('body', e.target.value)}
                placeholder="<html>...</html>"
                required
              />
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Ləğv et</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saxlanır...' : template ? 'Yadda Saxla' : 'Əlavə Et'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// LANDING PAGES TAB
// ══════════════════════════════════════════════════════════════════════════════
function LandingPagesTab({ admin }) {
  const [pages, setPages]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [previewing, setPreviewing] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/phishing/landing-pages').then(r => setPages(r.data)).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Bu landing page-i silmək istəyirsiniz?')) return
    try { await api.delete(`/phishing/landing-pages/${id}`); load() }
    catch (e) { alert(e.response?.data?.error || e.message) }
  }

  if (loading) return <div className="text-gray-400 py-12 text-center">Yüklənir...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-gray-400 text-sm">{pages.length} landing page</p>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          + Yeni Landing Page
        </button>
      </div>

      {pages.length === 0 ? (
        <EmptyState icon="🌐" title="Hələ landing page yoxdur" action={() => setShowModal(true)} actionLabel="Landing Page Əlavə Et" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map(lp => (
            <div key={lp.id} className="card overflow-hidden flex flex-col">
              {/* Thumbnail */}
              <div className="h-40 bg-gray-800 border-b border-gray-700 overflow-hidden relative">
                <iframe
                  srcDoc={lp.html_content}
                  title={lp.title}
                  className="w-full h-full border-0 pointer-events-none"
                  style={{ transform: 'scale(0.5)', transformOrigin: 'top left', width: '200%', height: '200%' }}
                  sandbox="allow-same-origin"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="text-white font-semibold text-sm mb-1 truncate">{lp.title}</h3>
                <p className="text-gray-500 text-xs mb-3">{fmtDate(lp.created_at)}</p>
                <div className="flex gap-2 mt-auto">
                  <button onClick={() => setPreviewing(lp)}
                    className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-700 transition-colors flex-1">
                    👁️ Baxış
                  </button>
                  <button onClick={() => { setEditing(lp); setShowModal(true) }}
                    className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-700 transition-colors flex-1">
                    Düzəliş
                  </button>
                  <button onClick={() => handleDelete(lp.id)}
                    className="text-xs text-red-500 hover:text-red-400 px-2 py-1 rounded hover:bg-red-900/20 transition-colors flex-1">
                    Sil
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <LandingPageModal
          page={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); load() }}
        />
      )}

      {previewing && (
        <div className="fixed inset-0 bg-black/80 z-50 flex flex-col">
          <div className="flex items-center justify-between px-6 py-3 bg-gray-900 border-b border-gray-700">
            <h3 className="text-white font-semibold">{previewing.title} — Önizləmə</h3>
            <button onClick={() => setPreviewing(null)} className="text-gray-400 hover:text-white text-xl">×</button>
          </div>
          <iframe srcDoc={previewing.html_content} title="Preview" className="flex-1 border-0" />
        </div>
      )}
    </div>
  )
}

function LandingPageModal({ page, onClose, onSave }) {
  const [form, setForm] = useState({
    title:        page?.title        || '',
    html_content: page?.html_content || '',
    redirect_url: page?.redirect_url || '',
  })
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')
  const [preview, setPreview] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.html_content.trim()) {
      setError('Başlıq və HTML məzmun vacibdir'); return
    }
    setSaving(true); setError('')
    try {
      if (page?.id) await api.patch(`/phishing/landing-pages/${page.id}`, form)
      else          await api.post('/phishing/landing-pages', form)
      onSave()
    } catch (e) { setError(e.response?.data?.error || 'Xəta baş verdi') }
    finally { setSaving(false) }
  }

  const LP_TOKENS = ['{{submit_url}}', '{{full_name}}', '{{email}}']

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-4xl my-6">
        <div className="p-5 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">{page ? 'Landing Page Düzəliş' : 'Yeni Landing Page'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Başlıq *</label>
              <input className="input" value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>
            <div>
              <label className="label">Yönləndirmə URL (boş buraxmaq olar)</label>
              <input className="input" type="url" value={form.redirect_url} onChange={e => set('redirect_url', e.target.value)} placeholder="https://..." />
            </div>
          </div>

          {/* Token hints */}
          <div>
            <p className="label mb-2">Dəyişən tokenlar:</p>
            <div className="flex gap-2">
              {LP_TOKENS.map(tk => (
                <button key={tk} type="button"
                  onClick={() => set('html_content', form.html_content + tk)}
                  className="text-xs px-2 py-1 rounded bg-gray-800 text-indigo-400 border border-gray-700 hover:bg-gray-700 transition-colors font-mono">
                  {tk}
                </button>
              ))}
            </div>
          </div>

          {/* HTML + live preview */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label">HTML Məzmun *</label>
              <button type="button" onClick={() => setPreview(p => !p)}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                {preview ? '✏️ Redaktə' : '👁️ Canlı Önizləmə'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {!preview && (
                <div className="col-span-2">
                  <textarea
                    className="input font-mono text-xs"
                    rows={16}
                    value={form.html_content}
                    onChange={e => set('html_content', e.target.value)}
                    placeholder="<!DOCTYPE html>..."
                    required
                  />
                </div>
              )}
              {preview && (
                <div className="col-span-2 border border-gray-700 rounded-lg overflow-hidden bg-white" style={{ height: 420 }}>
                  <iframe srcDoc={form.html_content} title="Preview" className="w-full h-full border-0" sandbox="allow-same-origin" />
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Ləğv et</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saxlanır...' : page ? 'Yadda Saxla' : 'Əlavə Et'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// CAMPAIGNS TAB
// ══════════════════════════════════════════════════════════════════════════════
function CampaignsTab({ admin, onOpenResults }) {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [launching, setLaunching] = useState(null)
  const [stopping, setStopping]   = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/phishing/campaigns').then(r => setCampaigns(r.data)).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Bu kampaniyanı silmək istəyirsiniz? Bütün nəticələr də silinəcək.')) return
    try { await api.delete(`/phishing/campaigns/${id}`); load() }
    catch (e) { alert(e.response?.data?.error || e.message) }
  }

  const handleLaunch = async (camp) => {
    if (!confirm(`"${camp.name}" kampaniyasını başlatmaq istəyirsiniz? Phishing emailləri göndəriləcək.`)) return
    setLaunching(camp.id)
    try {
      const r = await api.post(`/phishing/campaigns/${camp.id}/launch`)
      alert(`✅ Kampaniya başladıldı! ${r.data.sent} / ${r.data.total} email göndərildi.`)
      load()
    } catch (e) {
      alert('Xəta: ' + (e.response?.data?.error || e.message))
    } finally { setLaunching(null) }
  }

  const handleStop = async (camp) => {
    if (!confirm(`"${camp.name}" kampaniyasını dayandırmaq istəyirsiniz? Status "Tamamlandı" olaraq dəyişəcək.`)) return
    setStopping(camp.id)
    try {
      await api.post(`/phishing/campaigns/${camp.id}/stop`)
      load()
    } catch (e) {
      alert('Xəta: ' + (e.response?.data?.error || e.message))
    } finally { setStopping(null) }
  }

  if (loading) return <div className="text-gray-400 py-12 text-center">Yüklənir...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <p className="text-gray-400 text-sm">{campaigns.length} kampaniya</p>
        <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-primary">
          + Yeni Kampaniya
        </button>
      </div>

      {campaigns.length === 0 ? (
        <EmptyState icon="🎯" title="Hələ kampaniya yoxdur" action={() => setShowModal(true)} actionLabel="Kampaniya Yarat" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {campaigns.map(camp => (
            <CampaignCard
              key={camp.id}
              camp={camp}
              launching={launching === camp.id}
              stopping={stopping === camp.id}
              onEdit={() => { setEditing(camp); setShowModal(true) }}
              onDelete={() => handleDelete(camp.id)}
              onLaunch={() => handleLaunch(camp)}
              onStop={() => handleStop(camp)}
              onResults={() => onOpenResults(camp.id)}
            />
          ))}
        </div>
      )}

      {showModal && (
        <CampaignModal
          campaign={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={() => { setShowModal(false); setEditing(null); load() }}
        />
      )}
    </div>
  )
}

function CampaignCard({ camp, launching, stopping, onEdit, onDelete, onLaunch, onStop, onResults }) {
  const total = camp.sent_count || 0
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0 mr-3">
          <h3 className="text-white font-semibold truncate">{camp.name}</h3>
          {camp.description && <p className="text-gray-500 text-xs mt-1 line-clamp-2">{camp.description}</p>}
        </div>
        <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap flex-shrink-0 ${STATUS_COLORS[camp.status]}`}>
          {STATUS_LABELS[camp.status]}
        </span>
      </div>

      {/* Template / LP info */}
      <div className="flex gap-3 mb-4 text-xs text-gray-500">
        <span>📧 {camp.template_title || '—'}</span>
        <span>🌐 {camp.landing_page_title || '—'}</span>
      </div>

      {/* Stats */}
      {total > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
          {[
            { label: 'Göndərildi', val: camp.sent_count,      color: 'text-gray-300' },
            { label: 'Açıldı',     val: camp.opened_count,    color: 'text-yellow-400' },
            { label: 'Kliklandı',  val: camp.clicked_count,   color: 'text-orange-400' },
            { label: 'Dolduruldu', val: camp.submitted_count, color: 'text-red-400' },
          ].map(s => (
            <div key={s.label} className="bg-gray-800 rounded-lg p-2 text-center">
              <div className={`text-lg font-bold ${s.color}`}>{s.val}</div>
              <div className="text-gray-500 text-xs">{s.label}</div>
              {total > 0 && s.label !== 'Göndərildi' && (
                <div className="text-gray-600 text-xs">{pct(s.val, total)}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Progress bar */}
      {total > 0 && (
        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden mb-4">
          <div className="h-full flex">
            <div className="bg-red-500" style={{ width: pct(camp.submitted_count, total) }} />
            <div className="bg-orange-500" style={{ width: pct(Math.max(0, camp.clicked_count - camp.submitted_count), total) }} />
            <div className="bg-yellow-500" style={{ width: pct(Math.max(0, camp.opened_count - camp.clicked_count), total) }} />
          </div>
        </div>
      )}

      {camp.launched_at && (
        <p className="text-gray-600 text-xs mb-3">Başlandı: {fmtDate(camp.launched_at)}</p>
      )}

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        {camp.status === 'draft' && (
          <button
            onClick={onLaunch}
            disabled={launching}
            className="btn-primary text-xs px-3 py-1.5 flex-1"
          >
            {launching ? '⏳ Göndərilir...' : '🚀 Başlat'}
          </button>
        )}
        {camp.status === 'running' && (
          <>
            <button onClick={onResults} className="btn-secondary text-xs px-3 py-1.5 flex-1">
              📊 Nəticələr
            </button>
            <button
              onClick={onStop}
              disabled={stopping}
              className="text-xs px-3 py-1.5 rounded-lg border border-orange-700 text-orange-400 hover:bg-orange-900/30 transition-colors disabled:opacity-50"
            >
              {stopping ? '⏳' : '⏹ Dayandır'}
            </button>
          </>
        )}
        {camp.status === 'completed' && (
          <button onClick={onResults} className="btn-secondary text-xs px-3 py-1.5 flex-1">
            📊 Nəticələr
          </button>
        )}
        {camp.status === 'draft' && (
          <button onClick={onEdit} className="text-xs text-gray-400 hover:text-white px-2 py-1.5 rounded hover:bg-gray-700 transition-colors">
            Düzəliş
          </button>
        )}
        <button onClick={onDelete} className="text-xs text-red-500 hover:text-red-400 px-2 py-1.5 rounded hover:bg-red-900/20 transition-colors">
          Sil
        </button>
      </div>
    </div>
  )
}

function CampaignModal({ campaign, onClose, onSave }) {
  const [form, setForm] = useState({
    name:            campaign?.name            || '',
    description:     campaign?.description     || '',
    template_id:     campaign?.template_id     || '',
    landing_page_id: campaign?.landing_page_id || '',
    target_type:     campaign?.target_type     || 'employees',
    target_ids:      [],
  })
  const [templates, setTemplates]   = useState([])
  const [landingPages, setLPs]      = useState([])
  const [employees, setEmployees]   = useState([])
  const [groups, setGroups]         = useState([])
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')
  const [loadingTargets, setLoadingTargets] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    api.get('/phishing/templates').then(r => setTemplates(r.data)).catch(console.error)
    api.get('/phishing/landing-pages').then(r => setLPs(r.data)).catch(console.error)
    loadTargetList(form.target_type)
    // Load existing target ids if editing
    if (campaign?.id) {
      // We don't have a dedicated endpoint; load from campaign targets implicitly
    }
  }, [])

  async function loadTargetList(type) {
    setLoadingTargets(true)
    try {
      if (type === 'employees') {
        const r = await api.get('/employees')
        setEmployees(r.data)
      } else {
        const r = await api.get('/groups')
        setGroups(r.data)
      }
    } catch (e) { console.error(e) }
    finally { setLoadingTargets(false) }
  }

  const toggleTarget = (id) => {
    setForm(f => ({
      ...f,
      target_ids: f.target_ids.includes(id) ? f.target_ids.filter(x => x !== id) : [...f.target_ids, id]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Kampaniya adı vacibdir'); return }
    setSaving(true); setError('')
    try {
      if (campaign?.id) await api.patch(`/phishing/campaigns/${campaign.id}`, form)
      else              await api.post('/phishing/campaigns', form)
      onSave()
    } catch (e) { setError(e.response?.data?.error || 'Xəta baş verdi') }
    finally { setSaving(false) }
  }

  const targetList = form.target_type === 'employees' ? employees : groups

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-2xl my-6">
        <div className="p-5 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">{campaign ? 'Kampaniyanı Düzəliş Et' : 'Yeni Kampaniya'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <div className="p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>}

          <div>
            <label className="label">Kampaniya Adı *</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="label">Təsvir</label>
            <textarea className="input" rows={2} value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Email Şablonu</label>
              <select className="input" value={form.template_id} onChange={e => set('template_id', e.target.value)}>
                <option value="">— Şablon seçin —</option>
                {templates.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Landing Page</label>
              <select className="input" value={form.landing_page_id} onChange={e => set('landing_page_id', e.target.value)}>
                <option value="">— Landing page seçin —</option>
                {landingPages.map(lp => <option key={lp.id} value={lp.id}>{lp.title}</option>)}
              </select>
            </div>
          </div>

          {/* Target type */}
          <div>
            <label className="label mb-2">Hədəf Tipi</label>
            <div className="flex gap-3">
              {[{ v: 'employees', l: '👤 Əməkdaşlar' }, { v: 'groups', l: '👥 Qruplar' }].map(o => (
                <label key={o.v} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" value={o.v} checked={form.target_type === o.v}
                    onChange={() => { set('target_type', o.v); set('target_ids', []); loadTargetList(o.v) }}
                    className="text-indigo-500" />
                  <span className="text-gray-300 text-sm">{o.l}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Target checkboxes */}
          <div>
            <label className="label mb-2">
              Hədəflər ({form.target_ids.length} seçilib)
            </label>
            {loadingTargets ? (
              <div className="text-gray-500 text-sm">Yüklənir...</div>
            ) : (
              <div className="bg-gray-950 border border-gray-700 rounded-lg max-h-48 overflow-y-auto p-2 space-y-1">
                {targetList.length === 0 ? (
                  <p className="text-gray-500 text-sm p-2">Hədəf tapılmadı</p>
                ) : targetList.map(t => (
                  <label key={t.id} className="flex items-center gap-3 px-2 py-1.5 rounded hover:bg-gray-800 cursor-pointer">
                    <input type="checkbox"
                      checked={form.target_ids.includes(t.id)}
                      onChange={() => toggleTarget(t.id)}
                      className="w-4 h-4 rounded text-indigo-500" />
                    <span className="text-gray-300 text-sm">
                      {t.full_name || t.name}
                      {t.email && <span className="text-gray-500 ml-2 text-xs">{t.email}</span>}
                      {t.employee_count != null && <span className="text-gray-500 ml-2 text-xs">{t.employee_count} əməkdaş</span>}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Ləğv et</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saxlanır...' : campaign ? 'Yadda Saxla' : 'Yarat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// RESULTS TAB
// ══════════════════════════════════════════════════════════════════════════════
function ResultsTab({ admin, initialCampaignId }) {
  const [campaigns, setCampaigns]       = useState([])
  const [selectedId, setSelectedId]     = useState(initialCampaignId || '')
  const [results, setResults]           = useState([])
  const [loadingCamps, setLoadingCamps] = useState(true)
  const [loadingRes, setLoadingRes]     = useState(false)
  const [selectedCamp, setSelectedCamp] = useState(null)

  useEffect(() => {
    api.get('/phishing/campaigns').then(r => {
      setCampaigns(r.data)
      if (initialCampaignId) {
        setSelectedCamp(r.data.find(c => c.id === initialCampaignId) || null)
      }
    }).catch(console.error).finally(() => setLoadingCamps(false))
  }, [])

  useEffect(() => {
    if (!selectedId) { setResults([]); return }
    setLoadingRes(true)
    api.get(`/phishing/campaigns/${selectedId}/results`)
      .then(r => setResults(r.data))
      .catch(console.error)
      .finally(() => setLoadingRes(false))
    setSelectedCamp(campaigns.find(c => c.id === selectedId) || null)
  }, [selectedId])

  const total     = results.length
  const opened    = results.filter(r => r.opened_at).length
  const clicked   = results.filter(r => r.clicked_at).length
  const submitted = results.filter(r => r.submitted_at).length

  // Phish-prone % — KnowBe4 standartı: neçə nəfər link klikledi / cəmi göndərildi
  const clickRate   = total === 0 ? 0 : Math.round((clicked   / total) * 100)
  const submitRate  = total === 0 ? 0 : Math.round((submitted / total) * 100)

  function riskColor(score) {
    if (score >= 30) return 'text-red-400'
    if (score >= 15) return 'text-orange-400'
    if (score >= 5)  return 'text-yellow-400'
    return 'text-green-400'
  }

  function rowRisk(r) {
    if (r.submitted_at) return 'bg-red-900/10 border-l-2 border-red-600'
    if (r.clicked_at)   return 'bg-orange-900/10 border-l-2 border-orange-600'
    if (r.opened_at)    return 'bg-yellow-900/10 border-l-2 border-yellow-700'
    return ''
  }

  function handleExportCSV() {
    if (results.length === 0) return
    const BOM = '﻿'
    function parseBrowser(ua) {
      if (!ua) return '—'
      if (/Edg\//.test(ua))           return 'Microsoft Edge'
      if (/OPR\/|Opera/.test(ua))     return 'Opera'
      if (/YaBrowser/.test(ua))       return 'Yandex'
      if (/Firefox\//.test(ua))       return 'Firefox'
      if (/Chrome\//.test(ua))        return 'Chrome'
      if (/Safari\//.test(ua))        return 'Safari'
      if (/MSIE|Trident/.test(ua))    return 'Internet Explorer'
      return 'Digər'
    }
    const headers = ['Ad Soyad', 'Email', 'Vəzifə', 'Göndərildi', 'Email Açıldı', 'Link Kliklandı', 'Form Dolduruldu', 'Daxil Edilən Məlumat', 'Risk Səviyyəsi', 'Brauzer']
    const rows = results.map(r => {
      let risk = 'Aşağı'
      if (r.submitted_at) risk = 'Yüksək'
      else if (r.clicked_at) risk = 'Orta'
      else if (r.opened_at) risk = 'Aşağı-Orta'

      let submittedInfo = '—'
      if (r.submitted_data) {
        try {
          const d = typeof r.submitted_data === 'string' ? JSON.parse(r.submitted_data) : r.submitted_data
          submittedInfo = Object.entries(d)
            .map(([k, v]) => `${k}: ${v}`)
            .join(' | ')
        } catch { submittedInfo = JSON.stringify(r.submitted_data) }
      }

      return [
        r.full_name, r.email, r.position || '—',
        r.sent_at      ? fmtDate(r.sent_at)      : '—',
        r.opened_at    ? fmtDate(r.opened_at)    : '—',
        r.clicked_at   ? fmtDate(r.clicked_at)   : '—',
        r.submitted_at ? fmtDate(r.submitted_at) : '—',
        submittedInfo,
        risk,
        parseBrowser(r.user_agent),
      ]
    })
    const csv = BOM + [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `phishing_${(selectedCamp?.name || 'kampaniya').replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0,10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loadingCamps) return <div className="text-gray-400 py-12 text-center">Yüklənir...</div>

  return (
    <div>
      {/* Campaign selector */}
      <div className="mb-6">
        <label className="label mb-2">Kampaniya seçin</label>
        <select
          className="input max-w-lg"
          value={selectedId}
          onChange={e => setSelectedId(e.target.value)}
        >
          <option value="">— Kampaniya seçin —</option>
          {campaigns.map(c => (
            <option key={c.id} value={c.id}>
              {c.name} ({STATUS_LABELS[c.status]})
            </option>
          ))}
        </select>
      </div>

      {!selectedId && (
        <div className="text-center py-16 text-gray-500">
          <div className="text-5xl mb-4">📊</div>
          <p>Nəticələri görmək üçün kampaniya seçin</p>
        </div>
      )}

      {selectedId && loadingRes && <div className="text-gray-400 py-8 text-center">Yüklənir...</div>}

      {selectedId && !loadingRes && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            {[
              { label: 'Göndərildi',  val: total,         sub: 'cəmi',                 color: 'text-gray-300',   bg: 'bg-gray-800' },
              { label: 'Açıldı',      val: opened,        sub: pct(opened, total),      color: 'text-yellow-400', bg: 'bg-yellow-900/20' },
              { label: 'Kliklandı',   val: clicked,       sub: pct(clicked, total),     color: 'text-orange-400', bg: 'bg-orange-900/20' },
              { label: 'Dolduruldu',  val: submitted,     sub: pct(submitted, total),   color: 'text-red-400',    bg: 'bg-red-900/20' },
              { label: 'Klik Faizi',  val: clickRate + '%', sub: 'phish-prone %',       color: riskColor(clickRate), bg: 'bg-gray-800' },
            ].map(s => (
              <div key={s.label} className={`card p-4 text-center ${s.bg}`}>
                <div className={`text-2xl font-bold ${s.color}`}>{s.val}</div>
                <div className="text-gray-400 text-xs mt-1">{s.label}</div>
                <div className="text-gray-600 text-xs">{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Progress bars */}
          {total > 0 && (
            <div className="card p-4 mb-6">
              <h3 className="text-white font-medium text-sm mb-4">Kampaniya Funnel</h3>
              <div className="space-y-3">
                {[
                  { label: 'Göndərildi',  val: total,     color: 'bg-gray-500' },
                  { label: 'Açıldı',      val: opened,    color: 'bg-yellow-500' },
                  { label: 'Kliklandı',   val: clicked,   color: 'bg-orange-500' },
                  { label: 'Dolduruldu',  val: submitted, color: 'bg-red-500' },
                ].map(s => (
                  <div key={s.label} className="flex items-center gap-3">
                    <div className="w-24 text-xs text-gray-400 text-right">{s.label}</div>
                    <div className="flex-1 h-3 bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full ${s.color} rounded-full transition-all duration-500`}
                        style={{ width: total > 0 ? `${(s.val/total)*100}%` : '0%' }} />
                    </div>
                    <div className="w-16 text-xs text-gray-400">{s.val} ({pct(s.val,total)})</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results table */}
          {results.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="text-4xl mb-3">📭</div>
              <p>Bu kampaniya üçün hələ nəticə yoxdur</p>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
                <h3 className="text-white font-medium text-sm">Əməkdaş Nəticələri</h3>
                <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white px-3 py-1.5 rounded-lg hover:bg-gray-700 border border-gray-700 transition-colors"
                >
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><path d="M8 12l-5-5h3V2h4v5h3L8 12zm-6 2h12v1H2v-1z"/></svg>
                  CSV Export
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800">
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Ad Soyad</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="text-center px-3 py-3 text-xs font-medium text-gray-500 uppercase">Göndərildi</th>
                      <th className="text-center px-3 py-3 text-xs font-medium text-gray-500 uppercase">Açıldı</th>
                      <th className="text-center px-3 py-3 text-xs font-medium text-gray-500 uppercase">Kliklandı</th>
                      <th className="text-center px-3 py-3 text-xs font-medium text-gray-500 uppercase">Dolduruldu</th>
                      <th className="text-left px-3 py-3 text-xs font-medium text-gray-500 uppercase">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {results.map(r => (
                      <tr key={r.id} className={`transition-colors ${rowRisk(r)}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gray-800 flex items-center justify-center text-xs text-gray-400 flex-shrink-0">
                              {(r.full_name || '?').charAt(0).toUpperCase()}
                            </div>
                            <span className="text-white text-sm">{r.full_name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{r.email}</td>
                        <td className="px-3 py-3 text-center">
                          {r.sent_at ? <CheckIcon /> : <DashIcon />}
                        </td>
                        <td className="px-3 py-3 text-center">
                          {r.opened_at
                            ? <span title={fmtDate(r.opened_at)}><CheckIcon color="text-yellow-400" /></span>
                            : <DashIcon />}
                        </td>
                        <td className="px-3 py-3 text-center">
                          {r.clicked_at
                            ? <span title={fmtDate(r.clicked_at)}><CheckIcon color="text-orange-400" /></span>
                            : <DashIcon />}
                        </td>
                        <td className="px-3 py-3 text-center">
                          {r.submitted_at
                            ? <span title={fmtDate(r.submitted_at)}><CheckIcon color="text-red-400" /></span>
                            : <DashIcon />}
                        </td>
                        <td className="px-3 py-3">
                          <RiskBadge result={r} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-gray-800 flex gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm bg-red-600/60"></span> Doldurdu (Yüksək Risk)</span>
                <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm bg-orange-600/60"></span> Kliklədi</span>
                <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm bg-yellow-600/60"></span> Açdı</span>
                <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm bg-green-600/60"></span> Açmadı (Aşağı Risk)</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Small shared components ────────────────────────────────────────────────────
function CheckIcon({ color = 'text-green-400' }) {
  return <span className={`font-bold ${color}`}>✓</span>
}
function DashIcon() {
  return <span className="text-gray-600">—</span>
}

function RiskBadge({ result }) {
  if (result.submitted_at)
    return <span className="text-xs px-2 py-0.5 rounded-full bg-red-900/40 text-red-400 border border-red-800">Yüksək</span>
  if (result.clicked_at)
    return <span className="text-xs px-2 py-0.5 rounded-full bg-orange-900/40 text-orange-400 border border-orange-800">Orta</span>
  if (result.opened_at)
    return <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-900/40 text-yellow-400 border border-yellow-800">Aşağı-Orta</span>
  return <span className="text-xs px-2 py-0.5 rounded-full bg-green-900/40 text-green-400 border border-green-800">Aşağı</span>
}

function EmptyState({ icon, title, action, actionLabel }) {
  return (
    <div className="card text-center py-16">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-medium text-white mb-2">{title}</h3>
      {action && (
        <button onClick={action} className="btn-primary mt-4">{actionLabel}</button>
      )}
    </div>
  )
}
