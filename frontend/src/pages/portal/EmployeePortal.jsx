import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { EmployeePortalProvider, useEmployeePortal } from '../../context/EmployeePortalContext'
import api from '../../lib/api'

/* ─── Entry Point ────────────────────────────────────────────────── */
export default function EmployeePortal() {
  const { slug } = useParams()
  const [company,  setCompany]  = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    api.get(`/companies/${slug}`)
      .then(r => setCompany(r.data))
      .catch(() => setNotFound(true))
  }, [slug])

  if (notFound) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-center px-4">
      <div>
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-xl font-bold text-white mb-2">Şirkət tapılmadı</h1>
        <p className="text-gray-400">Bu link etibarsız ola bilər.</p>
      </div>
    </div>
  )
  if (!company) return <Loader full />

  return (
    <EmployeePortalProvider companySlug={slug}>
      <PortalContent company={company} />
    </EmployeePortalProvider>
  )
}

/* ─── Portal Content ─────────────────────────────────────────────── */
function PortalContent({ company }) {
  const { data, loading } = useEmployeePortal()
  const [activeModuleId, setActiveModuleId] = useState(null)

  if (loading) return <Loader full />
  if (!data)   return <LoginScreen company={company} />

  if (activeModuleId) {
    return (
      <ModuleReview
        moduleId={activeModuleId}
        onBack={() => setActiveModuleId(null)}
      />
    )
  }

  return <Dashboard company={company} onOpenModule={setActiveModuleId} />
}

/* ─── Login Screen ───────────────────────────────────────────────── */
function LoginScreen({ company }) {
  const { login } = useEmployeePortal()
  const [email,   setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const handleLogin = async () => {
    if (!email.trim()) { setError('Email daxil edin'); return }
    setLoading(true); setError('')
    try {
      await login(email.trim().toLowerCase())
    } catch (e) {
      setError(e.response?.data?.error || 'Xəta baş verdi. Yenidən cəhd edin.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🛡️</div>
          <h1 className="text-2xl font-bold text-white mb-2">Əməkdaş Portalı</h1>
          <p className="text-gray-400">{company.name} — Təlim Tarixçəniz</p>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-5">Daxil olun</h2>
          <div className="mb-4">
            <label className="label">İş Email Adresi</label>
            <input
              className="input"
              type="email"
              placeholder="Email daxil edin"
              value={email}
              autoFocus
              onChange={e => { setEmail(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && !loading && handleLogin()}
            />
            {error && <p className="text-red-400 text-sm mt-1.5">{error}</p>}
          </div>

          <div className="mb-5 p-3 bg-gray-800 rounded-lg flex items-center gap-2">
            <span className="text-lg">🏢</span>
            <span className="text-gray-300 text-sm font-medium">{company.name}</span>
            <span className="ml-auto text-xs text-gray-500">avtomatik seçildi</span>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading || !email.trim()}
            className="btn-primary w-full py-3 text-base animate-glow"
          >
            {loading ? 'Yüklənir...' : 'Daxil ol →'}
          </button>
        </div>

        <p className="text-center text-xs text-gray-600 mt-4">
          Yalnız sistemdə qeydiyyatlı əməkdaşlar daxil ola bilər
        </p>
      </div>
    </div>
  )
}

/* ─── Dashboard ──────────────────────────────────────────────────── */
function Dashboard({ company, onOpenModule }) {
  const { data, logout } = useEmployeePortal()
  const [tab, setTab] = useState('modules')
  const navigate = useNavigate()

  const { employee, progress, certificates, total_xp } = data
  const completedModules = progress.filter(p => p.status === 'completed')

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🛡️</div>
            <div>
              <div className="font-semibold text-white">CyberAwareness</div>
              <div className="text-xs text-gray-400">{company.name}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="badge-xp">⚡ {total_xp} XP</span>
            <span className="text-sm text-gray-300 hidden sm:block">{employee.full_name}</span>
            <button
              onClick={logout}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1 rounded"
            >
              Çıxış
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Employee info card */}
        <div className="card mb-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-900/60 flex items-center justify-center text-2xl flex-shrink-0">
            👤
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-white text-lg">{employee.full_name}</div>
            {employee.position && (
              <div className="text-sm text-gray-400">{employee.position}</div>
            )}
            <div className="text-xs text-gray-500 mt-0.5">{employee.email}</div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-2xl font-bold text-indigo-300">{completedModules.length}</div>
            <div className="text-xs text-gray-500">modul tamamlandı</div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <StatCard icon="📚" value={completedModules.length} label="Tamamlanan modul" />
          <StatCard icon="🎓" value={certificates.length} label="Sertifikat" />
          <StatCard icon="⚡" value={total_xp} label="Ümumi XP" />
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1 mb-6">
          <TabBtn active={tab === 'modules'} onClick={() => setTab('modules')}>
            📚 Modullar ({progress.length})
          </TabBtn>
          <TabBtn active={tab === 'certificates'} onClick={() => setTab('certificates')}>
            🎓 Sertifikatlar ({certificates.length})
          </TabBtn>
        </div>

        {/* Modules tab */}
        {tab === 'modules' && (
          <div className="space-y-3 animate-fade-in">
            {progress.length === 0 ? (
              <EmptyState icon="📚" text="Hələ heç bir modul tamamlanmayıb" />
            ) : (
              progress.map(p => (
                <ModuleCard
                  key={p.module_id}
                  prog={p}
                  onClick={() => onOpenModule(p.module_id)}
                />
              ))
            )}
          </div>
        )}

        {/* Certificates tab */}
        {tab === 'certificates' && (
          <div className="space-y-3 animate-fade-in">
            {certificates.length === 0 ? (
              <EmptyState icon="🎓" text="Hələ heç bir sertifikat yoxdur" />
            ) : (
              certificates.map(cert => (
                <CertificateCard
                  key={cert.id}
                  cert={cert}
                  onView={() => navigate(`/certificate/${cert.cert_number}`)}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Module Review Player ───────────────────────────────────────── */
function ModuleReview({ moduleId, onBack }) {
  const [mod,     setMod]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  useEffect(() => {
    api.get(`/modules/${moduleId}`)
      .then(r => { setMod(r.data); setLoading(false) })
      .catch(() => { setError('Modul yüklənərkən xəta baş verdi'); setLoading(false) })
  }, [moduleId])

  if (loading) return <Loader full />
  if (error)   return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center flex-col gap-4">
      <p className="text-red-400">{error}</p>
      <button onClick={onBack} className="btn-secondary">← Geri</button>
    </div>
  )

  if (mod.type === 'quiz')  return <ReviewQuiz  mod={mod} onBack={onBack} />
  if (mod.type === 'game')  return <ReviewGame  mod={mod} onBack={onBack} />

  return <ReviewMedia mod={mod} onBack={onBack} />
}

/* Review: Video + Slide */
function ReviewMedia({ mod, onBack }) {
  const embedUrl = (url) => {
    const yt = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
    if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`
    const vm = url?.match(/vimeo\.com\/(\d+)/)
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`
    return url
  }

  return (
    <ReviewShell mod={mod} onBack={onBack}>
      <div className="mb-4 p-3 bg-indigo-900/20 border border-indigo-800/40 rounded-lg text-indigo-300 text-sm">
        📖 Təkrar baxış rejimi — nəticələr qeyd olunmur
      </div>
      {mod.type === 'video' && (
        <div className="aspect-video w-full bg-black rounded-xl overflow-hidden mb-5">
          <iframe
            src={embedUrl(mod.video_url)}
            className="w-full h-full"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      {mod.type === 'slide' && (
        <div className="card prose prose-invert max-w-none mb-5"
          dangerouslySetInnerHTML={{ __html: mod.slide_content || '' }} />
      )}
      <button onClick={onBack} className="btn-secondary w-full py-3">← Modullara qayıt</button>
    </ReviewShell>
  )
}

/* Review: Quiz */
function ReviewQuiz({ mod, onBack }) {
  const [questions, setQuestions] = useState([])
  const [answers,   setAnswers]   = useState({})
  const [result,    setResult]    = useState(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    api.get(`/modules/${mod.id}`)
      .then(r => { setQuestions(r.data.questions || []); setLoading(false) })
  }, [mod.id])

  const submit = async () => {
    if (Object.keys(answers).length < questions.length) return
    setLoading(true)
    const { data } = await api.post(`/modules/${mod.id}/check-quiz`, { answers })
    setResult(data)
    setLoading(false)
  }

  if (loading) return <ReviewShell mod={mod} onBack={onBack}><Loader /></ReviewShell>

  return (
    <ReviewShell mod={mod} onBack={onBack}>
      <div className="mb-5 p-3 bg-indigo-900/20 border border-indigo-800/40 rounded-lg text-indigo-300 text-sm">
        📖 Təkrar baxış rejimi — nəticələr qeyd olunmur
      </div>
      <div className="space-y-5">
        {questions.map((q, i) => (
          <div key={q.id} className="card">
            <p className="font-medium text-white mb-4">
              <span className="text-indigo-400 mr-2">{i + 1}.</span>{q.text}
            </p>
            <div className="space-y-2">
              {q.options.map((opt, idx) => {
                let cls = 'w-full text-left px-4 py-3 rounded-lg border transition-all text-sm '
                if (result) {
                  const correct  = idx === result.results?.find(r => r.questionId === q.id)?.correct_index
                  const selected = answers[q.id] === idx
                  cls += correct
                    ? 'bg-green-900/40 border-green-600 text-green-300'
                    : selected
                      ? 'bg-red-900/40 border-red-600 text-red-300'
                      : 'bg-gray-800 border-gray-700 text-gray-400'
                } else {
                  cls += answers[q.id] === idx
                    ? 'bg-indigo-900/50 border-indigo-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-indigo-600'
                }
                return (
                  <button
                    key={idx}
                    disabled={!!result}
                    onClick={() => setAnswers(a => ({ ...a, [q.id]: idx }))}
                    className={cls}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
            {result && q.explanation && (
              <p className="mt-3 text-sm text-gray-400 border-t border-gray-700 pt-3">
                💡 {q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>

      {result ? (
        <div className="mt-6">
          <div className={`card text-center mb-4 ${result.score >= mod.pass_score ? 'border-green-700' : 'border-yellow-700'}`}>
            <div className="text-4xl mb-2">{result.score >= mod.pass_score ? '🎉' : '📝'}</div>
            <div className="text-2xl font-bold text-white mb-1">{result.score}%</div>
            <div className="text-gray-400 text-sm">
              {result.score >= mod.pass_score ? 'Əla nəticə!' : `Keçid balı: ${mod.pass_score}%`}
            </div>
            <div className="mt-2 text-xs text-gray-500">Nəticə qeyd olunmadı (təkrar baxış)</div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => { setResult(null); setAnswers({}) }}
              className="btn-secondary flex-1 py-3"
            >
              🔄 Yenidən cəhd et
            </button>
            <button onClick={onBack} className="btn-secondary flex-1 py-3">← Qayıt</button>
          </div>
        </div>
      ) : (
        <button
          onClick={submit}
          disabled={Object.keys(answers).length < questions.length}
          className="btn-primary w-full py-3 text-base mt-6"
        >
          Cavabları yoxla ({Object.keys(answers).length}/{questions.length})
        </button>
      )}
    </ReviewShell>
  )
}

/* Review: Game */
function ReviewGame({ mod, onBack }) {
  const wrapped = `<style>
html,body{overflow-y:auto!important;overflow-x:hidden!important;height:auto!important;min-height:100vh!important;}
.container{max-height:none!important;overflow:visible!important;}
</style>
<script>
window.CA={complete:function(s){console.log('Review mode — score:',s)}};
</script>` + (mod.game_html || '')

  return (
    <ReviewShell mod={mod} onBack={onBack}>
      <div className="mb-4 p-3 bg-indigo-900/20 border border-indigo-800/40 rounded-lg text-indigo-300 text-sm">
        📖 Təkrar baxış rejimi — nəticələr qeyd olunmur
      </div>
      <iframe
        srcDoc={wrapped}
        sandbox="allow-scripts"
        style={{ width: '100%', minHeight: '600px', height: 'auto', border: 'none', borderRadius: '12px', background: '#111' }}
        onLoad={e => {
          try {
            const h = e.target.contentDocument?.body?.scrollHeight
            if (h && h > 600) e.target.style.height = h + 'px'
          } catch {}
        }}
      />
      <button onClick={onBack} className="btn-secondary w-full py-3 mt-4">← Modullara qayıt</button>
    </ReviewShell>
  )
}

/* ─── Shell for review pages ─────────────────────────────────────── */
function ReviewShell({ mod, onBack, children }) {
  return (
    <div className="min-h-screen bg-gray-950">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors text-sm">
            ← Geri
          </button>
          <span>{typeIcon(mod.type)}</span>
          <span className="font-medium text-white truncate">{mod.title}</span>
          <span className="ml-auto text-xs text-indigo-400 flex-shrink-0">Təkrar baxış</span>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-8">{children}</div>
    </div>
  )
}

/* ─── Small components ───────────────────────────────────────────── */
function ModuleCard({ prog, onClick }) {
  const done = prog.status === 'completed'
  const failed = prog.status === 'failed'

  return (
    <div
      onClick={onClick}
      className={`card flex items-center gap-4 cursor-pointer transition-all hover:border-indigo-600
        ${done ? 'border-green-700/50' : failed ? 'border-red-700/30' : ''}`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0
        ${done ? 'bg-green-900/40' : 'bg-gray-800'}`}>
        {done ? '✅' : failed ? '❌' : typeIcon(prog.module_type)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-white truncate">{prog.module_title}</div>
        <div className="text-sm text-gray-400 flex items-center gap-2 mt-0.5 flex-wrap">
          <span>{typeLabel(prog.module_type)}</span>
          <span>·</span>
          <span className="badge-xp py-0.5">+{prog.xp_reward} XP</span>
          {prog.score != null && <span>· {prog.score}%</span>}
          {prog.completed_at && (
            <span>· {new Date(prog.completed_at).toLocaleDateString('az-AZ')}</span>
          )}
        </div>
      </div>
      <div className="text-indigo-400 text-sm font-medium flex-shrink-0">
        {done ? '📖 Bax' : '▶️'}
      </div>
    </div>
  )
}

function CertificateCard({ cert, onView }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-yellow-900/40 flex items-center justify-center text-2xl flex-shrink-0">
        🎓
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-white truncate">{cert.course_title}</div>
        <div className="text-sm text-gray-400 mt-0.5">
          <span className="font-mono text-xs text-gray-500">{cert.cert_number}</span>
          <span className="mx-2">·</span>
          {new Date(cert.issued_at).toLocaleDateString('az-AZ')}
        </div>
      </div>
      <button
        onClick={onView}
        className="btn-secondary text-sm px-4 py-2 flex-shrink-0"
      >
        Bax →
      </button>
    </div>
  )
}

function StatCard({ icon, value, label }) {
  return (
    <div className="card text-center py-4">
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xl font-bold text-white">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
    </div>
  )
}

function TabBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors
        ${active
          ? 'bg-indigo-600 text-white'
          : 'text-gray-400 hover:text-gray-200'}`}
    >
      {children}
    </button>
  )
}

function EmptyState({ icon, text }) {
  return (
    <div className="text-center py-12 text-gray-500">
      <div className="text-5xl mb-3">{icon}</div>
      <p>{text}</p>
    </div>
  )
}

function Loader({ full }) {
  return (
    <div className={`flex items-center justify-center ${full ? 'min-h-screen' : 'py-8'}`}>
      <div className="text-gray-400">Yüklənir...</div>
    </div>
  )
}

function typeIcon(t) { return { video: '▶️', quiz: '❓', game: '🎮', slide: '📄' }[t] || '📋' }
function typeLabel(t) { return { video: 'Video', quiz: 'Quiz', game: 'Oyun', slide: 'Oxumaq' }[t] || t }
