import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../lib/api'

export default function ModulePreview() {
  const { id } = useParams()
  const [mod, setMod] = useState(null)

  useEffect(() => {
    api.get(`/modules/admin/${id}`).then(r => setMod(r.data))
  }, [id])

  if (!mod) return <div className="p-8 text-gray-400">Yüklənir...</div>

  const icons  = { video:'▶️', quiz:'❓', game:'🎮', slide:'📄' }
  const labels = { video:'Video', quiz:'Quiz', game:'Təlim', slide:'Slayd' }

  return (
    <div className="p-4 lg:p-8 w-full max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/admin/modules" className="text-gray-400 hover:text-white">← Modullar</Link>
        <div className="flex items-center gap-2 flex-1">
          <span className="text-xl">{icons[mod.type]}</span>
          <h1 className="text-xl font-bold text-white">{mod.title}</h1>
          <span className="text-xs bg-indigo-900/50 text-indigo-300 px-2 py-1 rounded ml-2">Preview rejimi</span>
        </div>
        <Link to={`/admin/modules/${id}/edit`} className="btn-secondary text-sm py-2 px-4">✏️ Redaktə et</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[['Tip',labels[mod.type]],['XP',`${mod.xp_reward} XP`],['Keçid',`${mod.pass_score}%`],['Suallar',mod.questions?.length??'—']].map(([l,v]) => (
          <div key={l} className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500 mb-1">{l}</div>
            <div className="font-semibold text-white">{v}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <p className="text-xs text-gray-500 mb-5">↓ İştirakçı bu modulu belə görür:</p>
        {mod.type==='video' && <VideoPreview mod={mod} />}
        {mod.type==='quiz'  && <QuizPreview  mod={mod} />}
        {mod.type==='game'  && <GamePreview  mod={mod} />}
        {mod.type==='slide' && (
          <div className="prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{__html:mod.slide_content||''}} />
        )}
      </div>
    </div>
  )
}

function VideoPreview({ mod }) {
  const getEmbed = (url) => {
    const yt = url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
    if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`
    const vm = url?.match(/vimeo\.com\/(\d+)/)
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`
    return url
  }
  return (
    <div>
      <div className="aspect-video w-full bg-black rounded-xl overflow-hidden mb-3">
        <iframe src={getEmbed(mod.video_url)} className="w-full h-full"
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      </div>
      <p className="text-sm text-gray-400">Min. izləmə: <strong className="text-white">{mod.video_min_watch}%</strong></p>
    </div>
  )
}

function QuizPreview({ mod }) {
  const [answers, setAnswers] = useState({})
  const [result,  setResult]  = useState(null)
  const qs = mod.questions || []

  const check = async () => {
    const { data } = await api.post(`/modules/${mod.id}/check-quiz`, { answers })
    setResult(data)
  }

  return (
    <div className="space-y-4">
      {qs.map((q, i) => (
        <div key={q.id} className="bg-gray-800 rounded-xl p-4">
          <p className="font-medium text-white mb-3"><span className="text-indigo-400 mr-2">{i+1}.</span>{q.text}</p>
          <div className="space-y-2">
            {q.options.map((opt, idx) => {
              let cls = 'w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-all '
              if (result) {
                const correct  = idx===result.results?.find(r=>r.questionId===q.id)?.correct_index
                const selected = answers[q.id]===idx
                cls += correct ? 'bg-green-900/40 border-green-600 text-green-300' : selected ? 'bg-red-900/40 border-red-600 text-red-300' : 'bg-gray-700 border-gray-600 text-gray-400'
              } else {
                cls += answers[q.id]===idx ? 'bg-indigo-900/50 border-indigo-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-indigo-500'
              }
              return <button key={idx} disabled={!!result} onClick={()=>setAnswers(a=>({...a,[q.id]:idx}))} className={cls}>{opt}</button>
            })}
          </div>
        </div>
      ))}
      {result ? (
        <div className={`p-4 rounded-xl text-center ${result.score>=mod.pass_score?'bg-green-900/30 border border-green-700':'bg-red-900/30 border border-red-700'}`}>
          <div className="text-3xl mb-1">{result.score>=mod.pass_score?'🎉':'😔'}</div>
          <div className="text-2xl font-bold text-white">{result.score}%</div>
          <button onClick={()=>{setResult(null);setAnswers({})}} className="btn-secondary text-sm py-2 px-4 mt-3">🔄 Sıfırla</button>
        </div>
      ) : (
        <button onClick={check} disabled={Object.keys(answers).length<qs.length} className="btn-primary w-full py-3">
          Yoxla ({Object.keys(answers).length}/{qs.length})
        </button>
      )}
    </div>
  )
}

function GamePreview({ mod }) {
  const [msg, setMsg] = useState('')
  const wrapped = `<script>window.CA={complete:function(s){window.parent.postMessage({type:'GAME_COMPLETE',score:s||100},'*')}};</script>` + (mod.game_html||'')

  useEffect(() => {
    const h = (e) => { if (e.data?.type==='GAME_COMPLETE') setMsg(`✅ Təlim bitdi! Bal: ${e.data.score}%`) }
    window.addEventListener('message', h)
    return () => window.removeEventListener('message', h)
  }, [])

  return (
    <div>
      {msg && <div className="mb-3 p-3 bg-green-900/30 border border-green-700 rounded-lg text-green-300 text-sm">{msg}</div>}
      <iframe srcDoc={wrapped} sandbox="allow-scripts"
        style={{width:'100%',height:'520px',border:'none',borderRadius:'12px',background:'#111'}} />
    </div>
  )
}
