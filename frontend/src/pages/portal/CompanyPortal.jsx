import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ParticipantProvider, useParticipant } from '../../context/ParticipantContext'
import api from '../../lib/api'

export default function CompanyPortal() {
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
      <div><div className="text-6xl mb-4">🔍</div><h1 className="text-xl font-bold text-white mb-2">Şirkət tapılmadı</h1><p className="text-gray-400">Bu link etibarsız ola bilər.</p></div>
    </div>
  )
  if (!company) return <Loader full />

  return (
    <ParticipantProvider companySlug={slug}>
      <PortalInner company={company} />
    </ParticipantProvider>
  )
}

function PortalInner({ company }) {
  const { participant, loading } = useParticipant()
  const [modules,     setModules]     = useState([])
  const [activeId,    setActiveId]    = useState(null)
  const [issuingCert, setIssuingCert] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!participant) return
    if (participant.campaign_modules?.length > 0) {
      setModules(participant.campaign_modules)
      return
    }
    const cached = localStorage.getItem(`campaign_modules_${participant.company_slug}`)
    if (cached) {
      try { setModules(JSON.parse(cached)); return } catch {}
    }
    api.get('/modules').then(r => setModules(r.data))
  }, [participant?.id])

  if (loading) return <Loader full />
  if (!participant) return <EntryScreen company={company} />

  const progress     = participant.progress || []
  const getStatus    = (id) => progress.find(p=>p.module_id===id)?.status || 'not_started'
  const completedCnt = progress.filter(p=>p.status==='completed').length
  const allDone      = modules.length > 0 && modules.every(m=>getStatus(m.id)==='completed')
  const activeMod    = modules.find(m=>m.id===activeId)

  const handleGetCert = async () => {
    setIssuingCert(true)
    try {
      const session_token = localStorage.getItem(`session_${company.slug}`)
      const courseTitle = localStorage.getItem(`campaign_title_${company.slug}`)
        || 'Kibertəhlükəsizlik Maarifləndirmə Təlimi'
      const { data } = await api.post('/certificates/issue', {
        session_token,
        module_ids: modules.map(m => m.id),
        course_title: courseTitle
      })
      navigate(`/certificate/${data.cert_number}`)
    } catch (e) {
      alert(e.response?.data?.error || 'Sertifikat yaradılarkən xəta baş verdi')
      setIssuingCert(false)
    }
  }

  const handleCertReady = (certNumber) => navigate(`/certificate/${certNumber}`)

  if (activeMod) return (
    <ModulePlayer
      mod={activeMod}
      onBack={()=>setActiveId(null)}
      status={getStatus(activeMod.id)}
      onGetCert={handleGetCert}
      onCertReady={handleCertReady}
      issuingCert={issuingCert}
    />
  )

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🛡️</div>
            <div><div className="font-semibold text-white">CyberAwareness</div><div className="text-xs text-gray-400">{company.name}</div></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="badge-xp">⚡ {participant.total_xp} XP</span>
            <span className="text-sm text-gray-300">{participant.full_name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {allDone && (
          <div className="mb-6 bg-green-900/30 border border-green-700 rounded-xl p-5 animate-fade-in">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl">🏆</div>
              <div>
                <div className="font-semibold text-green-300 text-lg">Təbriklər!</div>
                <div className="text-green-400 text-sm">Bütün modulları uğurla tamamladınız!</div>
              </div>
            </div>
            <button
              onClick={handleGetCert}
              disabled={issuingCert}
              className="w-full py-3 rounded-xl font-semibold text-base transition-all
                bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400
                text-gray-900 shadow-lg hover:shadow-yellow-500/20 disabled:opacity-60"
            >
              {issuingCert ? '⏳ Hazırlanır...' : '🎓 Sertifikatı əldə et'}
            </button>
          </div>
        )}

        <div className="card mb-6">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Ümumi irəliləyiş</span><span>{completedCnt}/{modules.length} modul</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full xp-bar-fill"
              style={{width:modules.length>0?`${Math.round(completedCnt/modules.length*100)}%`:'0%'}} />
          </div>
          {participant.badges?.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {participant.badges.map(b=><span key={b.badge_id} className="text-xl" title={b.name}>{b.icon}</span>)}
            </div>
          )}
        </div>

        <div className="space-y-3">
          {modules.map((mod, i) => {
            const status = getStatus(mod.id)
            const locked = i > 0 && getStatus(modules[i-1].id) !== 'completed'
            const done   = status === 'completed'
            return (
              <div key={mod.id} onClick={()=>!locked&&setActiveId(mod.id)}
                className={`card flex items-center gap-4 transition-all
                  ${locked?'opacity-40 cursor-not-allowed':'cursor-pointer hover:border-indigo-600'}
                  ${done?'border-green-700/50':''}`}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0
                  ${done?'bg-green-900/40':locked?'bg-gray-800':'bg-indigo-900/40'}`}>
                  {done?'✅':locked?'🔒':typeIcon(mod.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white truncate">{mod.title}</div>
                  <div className="text-sm text-gray-400 flex items-center gap-2 mt-0.5">
                    <span>{typeLabel(mod.type)}</span><span>·</span>
                    <span className="badge-xp py-0.5">+{mod.xp_reward} XP</span>
                    {status==='failed'&&<span className="text-red-400">· Keçilmədi</span>}
                  </div>
                </div>
                {!locked&&!done&&<div className="text-indigo-400 text-sm font-medium flex-shrink-0">Başla →</div>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function EntryScreen({ company }) {
  const { join } = useParticipant()
  const [name,    setName]    = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const start = async () => {
    if (name.trim().length < 3) { setError('Ad Soyad ən az 3 hərf olmalıdır'); return }
    setLoading(true)
    try { await join(name.trim()) }
    catch { setError('Xəta baş verdi. Yenidən cəhd edin.'); setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🛡️</div>
          <h1 className="text-2xl font-bold text-white mb-2">CyberAwareness</h1>
          <p className="text-gray-400">{company.name} — Kibertəhlükəsizlik Təlimi</p>
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-5">Başlamaq üçün daxil olun</h2>
          <div className="mb-4">
            <label className="label">Ad Soyad</label>
            <input className="input" placeholder="Məsələn: Əli Əliyev" value={name} autoFocus
              onChange={e=>{setName(e.target.value);setError('')}}
              onKeyDown={e=>e.key==='Enter'&&start()} />
            {error&&<p className="text-red-400 text-sm mt-1.5">{error}</p>}
          </div>
          <div className="mb-5 p-3 bg-gray-800 rounded-lg flex items-center gap-2">
            <span className="text-lg">🏢</span>
            <span className="text-gray-300 text-sm font-medium">{company.name}</span>
            <span className="ml-auto text-xs text-gray-500">avtomatik seçildi</span>
          </div>
          <button onClick={start} disabled={loading} className="btn-primary w-full py-3 text-base animate-glow">
            {loading?'Yüklənir...':'Təlimə Başla 🚀'}
          </button>
        </div>
        <p className="text-center text-xs text-gray-600 mt-4">Məlumatlarınız yalnız şirkət daxilində istifadə olunur</p>
      </div>
    </div>
  )
}

function ModulePlayer({ mod, onBack, status, onGetCert, onCertReady, issuingCert }) {
  const { completeModule } = useParticipant()
  const [done,   setDone]   = useState(status==='completed')
  const [result, setResult] = useState(null)

  if (mod.type==='quiz') return <QuizPlayer mod={mod} onBack={onBack} status={status} onGetCert={onGetCert} onCertReady={onCertReady} issuingCert={issuingCert} />
  if (mod.type==='game') return <GamePlayer mod={mod} onBack={onBack} status={status} onGetCert={onGetCert} onCertReady={onCertReady} issuingCert={issuingCert} />

  const finish = async () => {
    if (done) return
    const res = await completeModule(mod.id)
    setResult(res); setDone(true)
    if (res?.certificate) setTimeout(() => onCertReady?.(res.certificate.cert_number), 1500)
  }

  const embedUrl = (url) => {
    const yt = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
    if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`
    const vm = url?.match(/vimeo\.com\/(\d+)/)
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`
    return url
  }

  return (
    <Shell mod={mod} onBack={onBack}>
      {mod.type==='video'&&(
        <div className="aspect-video w-full bg-black rounded-xl overflow-hidden mb-5">
          <iframe src={embedUrl(mod.video_url)} className="w-full h-full"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        </div>
      )}
      {mod.type==='slide'&&(
        <div className="card prose prose-invert max-w-none mb-5"
          dangerouslySetInnerHTML={{__html:mod.slide_content||''}} />
      )}
      {result&&<XPBanner result={result} />}
      {!done ? (
        <button onClick={finish} className="btn-primary w-full py-3 text-base">
          {mod.type==='video'?'✅ Videoyu izlədim — davam et':'✅ Oxudum — davam et'}
        </button>
      ) : (
        <button onClick={onBack} className="btn-secondary w-full py-3">← Modullara qayıt</button>
      )}
    </Shell>
  )
}

function QuizPlayer({ mod, onBack, status, onGetCert, onCertReady, issuingCert }) {
  const { completeModule } = useParticipant()
  const [questions, setQuestions] = useState([])
  const [answers,   setAnswers]   = useState({})
  const [result,    setResult]    = useState(null)
  const [xpResult,  setXpResult]  = useState(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    api.get(`/modules/${mod.id}`).then(r=>{ setQuestions(r.data.questions||[]); setLoading(false) })
  }, [mod.id])

  const submit = async () => {
    if (Object.keys(answers).length < questions.length) return
    setLoading(true)
    const { data } = await api.post(`/modules/${mod.id}/check-quiz`, { answers })
    setResult(data)
    const xp = await completeModule(mod.id, data.score)
    setXpResult(xp); setLoading(false)
    if (xp?.certificate) setTimeout(() => onCertReady?.(xp.certificate.cert_number), 1500)
  }

  const allDone = xpResult?.all_completed

  if (loading) return <Shell mod={mod} onBack={onBack}><Loader /></Shell>

  return (
    <Shell mod={mod} onBack={onBack}>
      <div className="space-y-5">
        {questions.map((q, i) => (
          <div key={q.id} className="card">
            <p className="font-medium text-white mb-4"><span className="text-indigo-400 mr-2">{i+1}.</span>{q.text}</p>
            <div className="space-y-2">
              {q.options.map((opt, idx) => {
                let cls='w-full text-left px-4 py-3 rounded-lg border transition-all text-sm '
                if (result) {
                  const correct  = idx===result.results?.find(r=>r.questionId===q.id)?.correct_index
                  const selected = answers[q.id]===idx
                  cls += correct?'bg-green-900/40 border-green-600 text-green-300':selected?'bg-red-900/40 border-red-600 text-red-300':'bg-gray-800 border-gray-700 text-gray-400'
                } else {
                  cls += answers[q.id]===idx?'bg-indigo-900/50 border-indigo-500 text-white':'bg-gray-800 border-gray-700 text-gray-300 hover:border-indigo-600'
                }
                return <button key={idx} disabled={!!result} onClick={()=>setAnswers(a=>({...a,[q.id]:idx}))} className={cls}>{opt}</button>
              })}
            </div>
            {result&&q.explanation&&<p className="mt-3 text-sm text-gray-400 border-t border-gray-700 pt-3">💡 {q.explanation}</p>}
          </div>
        ))}
      </div>

      {result ? (
        <div className="mt-6">
          <div className={`card text-center mb-4 ${result.score>=mod.pass_score?'border-green-700':'border-red-700'}`}>
            <div className="text-4xl mb-2">{result.score>=mod.pass_score?'🎉':'😔'}</div>
            <div className="text-2xl font-bold text-white mb-1">{result.score}%</div>
            <div className="text-gray-400 text-sm">{result.score>=mod.pass_score?'Keçdiniz! Təbriklər!':`Keçid balı: ${mod.pass_score}%`}</div>
            {xpResult&&result.score>=mod.pass_score&&<XPBanner result={xpResult} />}
          </div>
          {result.score<mod.pass_score ? (
            <button onClick={()=>{setResult(null);setAnswers({})}} className="btn-primary w-full py-3">🔄 Yenidən cəhd et</button>
          ) : allDone && onGetCert ? (
            <div className="p-5 bg-yellow-900/20 border border-yellow-600/40 rounded-2xl text-center animate-fade-in">
              <div className="text-3xl mb-2">🏆</div>
              <div className="font-semibold text-yellow-300 text-lg mb-1">Təbriklər! Bütün modulları tamamladınız!</div>
              <div className="text-yellow-400/70 text-sm mb-4">Sertifikatınız hazırdır</div>
              <button onClick={onGetCert} disabled={issuingCert}
                className="w-full py-3 rounded-xl font-semibold text-base transition-all bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-gray-900 shadow-lg disabled:opacity-60">
                {issuingCert ? '⏳ Hazırlanır...' : '🎓 Sertifikatı əldə et'}
              </button>
            </div>
          ) : (
            <button onClick={onBack} className="btn-secondary w-full py-3">← Modullara qayıt</button>
          )}
        </div>
      ) : (
        <button onClick={submit} disabled={Object.keys(answers).length<questions.length}
          className="btn-primary w-full py-3 text-base mt-6">
          Cavabları təsdiqlə ({Object.keys(answers).length}/{questions.length})
        </button>
      )}
    </Shell>
  )
}

function GamePlayer({ mod, onBack, status, onGetCert, onCertReady, issuingCert }) {
  const { completeModule } = useParticipant()
  const [done,    setDone]    = useState(status==='completed')
  const [result,  setResult]  = useState(null)
  const [allDone, setAllDone] = useState(false)

  useEffect(() => {
    const h = async (e) => {
      if (e.data?.type==='GAME_COMPLETE') {
        const res = await completeModule(mod.id, e.data.score??100)
        setResult(res); setDone(true)
        if (res?.all_completed) setAllDone(true)
        if (res?.certificate) setTimeout(() => onCertReady?.(res.certificate.cert_number), 1500)
      }
    }
    window.addEventListener('message', h)
    return () => window.removeEventListener('message', h)
  }, [mod.id])

  const wrapped = `<style>
html,body{overflow-y:auto!important;overflow-x:hidden!important;height:auto!important;min-height:100vh!important;}
.container{max-height:none!important;overflow:visible!important;}
</style>
<script>
window.CA={complete:function(s){window.parent.postMessage({type:'GAME_COMPLETE',score:s||100},'*')}};
(function(){
  const patchEnd = () => {
    const names = ['showResults','showResult','showFinal','completeGame','endGame','finishGame','finishQuiz'];
    names.forEach(name => {
      if (window[name] && !window[name].__caPatched) {
        const original = window[name];
        window[name] = function(...args) {
          const result = original.apply(this, args);
          const s = window.state?.score ?? window.score ?? window.finalScore ?? 100;
          window.CA.complete(s);
          return result;
        };
        window[name].__caPatched = true;
      }
    });
  };
  window.addEventListener('load', patchEnd);
  patchEnd();
  const interval = setInterval(patchEnd, 200);
  setTimeout(() => clearInterval(interval), 2000);
})();
</script>` + (mod.game_html||'')

  return (
    <Shell mod={mod} onBack={onBack}>
      {result&&<XPBanner result={result} />}
      {done&&!result&&<div className="mb-4 p-3 bg-green-900/30 border border-green-700 rounded-lg text-green-300 text-sm">✅ Bu oyunu artıq tamamlamısınız!</div>}
      <iframe srcDoc={wrapped} sandbox="allow-scripts"
        style={{width:'100%',minHeight:'600px',height:'auto',border:'none',borderRadius:'12px',background:'#111'}}
        onLoad={e => {
          try {
            const h = e.target.contentDocument?.body?.scrollHeight
            if (h && h > 600) e.target.style.height = h + 'px'
          } catch {}
        }} />
      {done && allDone && onGetCert && (
        <div className="mt-4 p-5 bg-yellow-900/20 border border-yellow-600/40 rounded-2xl text-center animate-fade-in">
          <div className="text-3xl mb-2">🏆</div>
          <div className="font-semibold text-yellow-300 text-lg mb-1">Təbriklər! Bütün modulları tamamladınız!</div>
          <div className="text-yellow-400/70 text-sm mb-4">Sertifikatınız hazırdır</div>
          <button onClick={onGetCert} disabled={issuingCert}
            className="w-full py-3 rounded-xl font-semibold text-base transition-all bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-gray-900 shadow-lg disabled:opacity-60">
            {issuingCert ? '⏳ Hazırlanır...' : '🎓 Sertifikatı əldə et'}
          </button>
        </div>
      )}
      {done && !allDone && <button onClick={onBack} className="btn-secondary w-full py-3 mt-4">← Modullara qayıt</button>}
      {done && allDone && !onGetCert && <button onClick={onBack} className="btn-secondary w-full py-3 mt-4">← Modullara qayıt</button>}
    </Shell>
  )
}

function Shell({ mod, onBack, children }) {
  return (
    <div className="min-h-screen bg-gray-950">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors">← Geri</button>
          <span>{typeIcon(mod.type)}</span>
          <span className="font-medium text-white">{mod.title}</span>
          <span className="ml-auto badge-xp">+{mod.xp_reward} XP</span>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-6 py-8">{children}</div>
    </div>
  )
}

function XPBanner({ result }) {
  if (!result||result.already_completed) return null
  return (
    <div className="mb-4 p-4 bg-indigo-900/30 border border-indigo-600 rounded-xl flex items-center gap-3 animate-fade-in">
      <span className="text-2xl">⚡</span>
      <div>
        <div className="text-indigo-300 font-medium">+{result.xp_earned} XP qazandınız!</div>
        {result.new_badges?.map(b=><div key={b.id} className="text-yellow-300 text-sm mt-1">{b.icon} {b.name} badge-i qazandınız!</div>)}
      </div>
    </div>
  )
}

function Loader({ full }) {
  return <div className={`flex items-center justify-center ${full?'min-h-screen':'py-8'}`}><div className="text-gray-400">Yüklənir...</div></div>
}

function typeIcon(t) { return {video:'▶️',quiz:'❓',game:'🎮',slide:'📄'}[t]||'📋' }
function typeLabel(t) { return {video:'Video dərs',quiz:'Quiz',game:'Təlim',slide:'Oxumaq'}[t]||t }
