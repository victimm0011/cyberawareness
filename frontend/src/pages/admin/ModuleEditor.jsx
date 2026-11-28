import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../../lib/api'

const EMPTY = {
  title:'', description:'', type:'video',
  video_url:'', video_min_watch:80,
  game_html:'', slide_content:'',
  pass_score:70, xp_reward:100, questions:[]
}

export default function ModuleEditor() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const isEdit   = Boolean(id)
  const [form, setForm]       = useState(EMPTY)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  useEffect(() => {
    if (!isEdit) return
    api.get(`/modules/admin/${id}`).then(r => {
      const d = r.data
      setForm({
        title:d.title||'', description:d.description||'', type:d.type,
        video_url:d.video_url||'', video_min_watch:d.video_min_watch||80,
        game_html:d.game_html||'', slide_content:d.slide_content||'',
        pass_score:d.pass_score||70, xp_reward:d.xp_reward||100,
        questions:d.questions||[]
      })
      setLoading(false)
    })
  }, [id])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    if (!form.title.trim()) { setError('Başlıq doldurulmalıdır'); return }
    if (form.type==='video' && !form.video_url.trim()) { setError('Video URL daxil edin'); return }
    if (form.type==='quiz' && form.questions.length===0) { setError('Ən az 1 sual lazımdır'); return }
    if (form.type==='quiz' && form.questions.some(q => q.correct_index < 0)) { setError('Bütün suallar üçün düzgün cavabı seçin'); return }
    if (form.type==='quiz' && form.questions.some(q => !q.text.trim())) { setError('Bütün sualların mətni doldurulmalıdır'); return }
    if (form.type==='game' && !form.game_html.trim()) { setError('Təlim HTML kodu daxil edin'); return }
    setSaving(true); setError('')
    try {
      if (isEdit) { await api.patch(`/modules/${id}`, form); navigate('/admin/modules') }
      else { const { data } = await api.post('/modules', form); navigate(`/admin/modules/${data.id}/preview`) }
    } catch (e) { setError(e.response?.data?.error || 'Xəta baş verdi') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="p-8 text-gray-400">Yüklənir...</div>

  return (
    <div className="p-4 lg:p-8 w-full max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/admin/modules" className="text-gray-400 hover:text-white">← Modullar</Link>
        <h1 className="text-2xl font-bold text-white">{isEdit ? 'Modulu Redaktə et' : 'Yeni Modul'}</h1>
      </div>

      <div className="space-y-6">
        <div className="card space-y-4">
          <h2 className="font-semibold text-white">Ümumi məlumat</h2>
          <div>
            <label className="label">Başlıq *</label>
            <input className="input" placeholder="Modul adı" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div>
            <label className="label">Açıqlama</label>
            <input className="input" placeholder="Qısa açıqlama" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">XP mükafatı</label>
              <input className="input" type="number" min={10} max={1000} value={form.xp_reward} onChange={e => set('xp_reward', parseInt(e.target.value))} />
            </div>
            {form.type==='quiz' && (
              <div>
                <label className="label">Keçid balı (%)</label>
                <input className="input" type="number" min={0} max={100} value={form.pass_score} onChange={e => set('pass_score', parseInt(e.target.value))} />
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-white mb-4">Modul tipi</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[{v:'video',icon:'▶️',label:'Video'},{v:'quiz',icon:'❓',label:'Quiz'},{v:'game',icon:'🎓',label:'Təlim'},{v:'slide',icon:'📄',label:'Slayd'}].map(t => (
              <button key={t.v} onClick={() => set('type', t.v)}
                className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all
                  ${form.type===t.v ? 'border-indigo-500 bg-indigo-900/30' : 'border-gray-700 bg-gray-800 hover:border-gray-500'}`}>
                <span className="text-2xl">{t.icon}</span>
                <span className="text-sm font-medium text-white">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {form.type==='video' && <VideoForm form={form} set={set} />}
        {form.type==='quiz'  && <QuizForm  form={form} set={set} />}
        {form.type==='game'  && <GameForm  form={form} set={set} />}
        {form.type==='slide' && <SlideForm form={form} set={set} />}

        {error && <p className="text-red-400 text-sm bg-red-900/20 px-4 py-3 rounded-lg">{error}</p>}

        <div className="flex gap-3">
          <button onClick={save} disabled={saving} className="btn-primary px-8">
            {saving ? 'Saxlanır...' : isEdit ? '💾 Yadda saxla' : '🚀 Yarat və preview et'}
          </button>
          {isEdit && <Link to={`/admin/modules/${id}/preview`} className="btn-secondary px-6">👁 Preview</Link>}
          <Link to="/admin/modules" className="btn-secondary px-6">Ləğv et</Link>
        </div>
      </div>
    </div>
  )
}

function VideoForm({ form, set }) {
  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-white">Video parametrləri</h2>
      <div>
        <label className="label">YouTube / Vimeo URL *</label>
        <input className="input" placeholder="https://www.youtube.com/watch?v=..."
          value={form.video_url} onChange={e => set('video_url', e.target.value)} />
      </div>
      <div>
        <label className="label">Min. izləmə: {form.video_min_watch}%</label>
        <input type="range" min={10} max={100} className="w-full accent-indigo-500"
          value={form.video_min_watch} onChange={e => set('video_min_watch', parseInt(e.target.value))} />
        <p className="text-xs text-gray-500 mt-1">İştirakçı bu qədər izlədikdən sonra tamamlaya bilər</p>
      </div>
    </div>
  )
}

function QuizForm({ form, set }) {
  const [quickCount,   setQuickCount]   = useState(5)
  const [quickOptions, setQuickOptions] = useState(4)

  const newQ = (optCount = 4) => ({ text: '', options: Array(optCount).fill(''), correct_index: -1, explanation: '' })

  const addQ    = () => set('questions', [...form.questions, newQ(quickOptions)])
  const remQ    = (i) => set('questions', form.questions.filter((_, idx) => idx !== i))
  const updQ    = (i, k, v) => { const qs = [...form.questions]; qs[i] = { ...qs[i], [k]: v }; set('questions', qs) }
  const updOpt  = (qi, oi, v) => {
    const qs = [...form.questions]; const opts = [...qs[qi].options]; opts[oi] = v
    qs[qi] = { ...qs[qi], options: opts }; set('questions', qs)
  }
  const addOpt  = (qi) => {
    if (form.questions[qi].options.length >= 6) return
    const qs = [...form.questions]
    qs[qi] = { ...qs[qi], options: [...qs[qi].options, ''] }
    set('questions', qs)
  }
  const remOpt  = (qi, oi) => {
    if (form.questions[qi].options.length <= 2) return
    const qs = [...form.questions]
    const opts = qs[qi].options.filter((_, idx) => idx !== oi)
    const ci   = qs[qi].correct_index
    qs[qi] = { ...qs[qi], options: opts, correct_index: ci === oi ? -1 : ci > oi ? ci - 1 : ci }
    set('questions', qs)
  }
  const generateQs = () => {
    const count = Math.max(1, Math.min(30, quickCount))
    set('questions', Array(count).fill(null).map(() => newQ(quickOptions)))
  }

  const allValid = form.questions.length > 0 &&
    form.questions.every(q => q.correct_index >= 0 && q.text.trim())

  return (
    <div className="card space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-white">Suallar ({form.questions.length})</h2>
        {form.questions.length > 0 && (
          <button onClick={addQ} className="btn-secondary text-sm py-1.5 px-4">+ Sual əlavə et</button>
        )}
      </div>

      {/* Sürətli yaratma paneli */}
      {form.questions.length === 0 && (
        <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-5 space-y-4">
          <p className="text-sm text-gray-300 font-medium">Neçə sual yaratmaq istəyirsiniz?</p>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="label text-xs">Sual sayı</label>
              <input type="number" min={1} max={30} className="input w-24 py-2"
                value={quickCount} onChange={e => setQuickCount(parseInt(e.target.value) || 1)} />
            </div>
            <div>
              <label className="label text-xs">Variant sayı (hər sualda)</label>
              <select className="input w-32 py-2" value={quickOptions}
                onChange={e => setQuickOptions(parseInt(e.target.value))}>
                <option value={2}>2 variant</option>
                <option value={3}>3 variant</option>
                <option value={4}>4 variant</option>
                <option value={5}>5 variant</option>
              </select>
            </div>
            <button onClick={generateQs} className="btn-primary py-2 px-6">
              {quickCount} Sual Yarat
            </button>
          </div>
          <div className="border-t border-gray-700 pt-3">
            <button onClick={addQ} className="text-sm text-indigo-400 hover:text-indigo-300">
              + Tək sual əlavə et
            </button>
          </div>
        </div>
      )}

      {/* Progress bar */}
      {form.questions.length > 0 && (
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${Math.round(form.questions.filter(q => q.correct_index >= 0 && q.text.trim()).length / form.questions.length * 100)}%` }} />
          </div>
          <span className={allValid ? 'text-green-400' : 'text-gray-500'}>
            {form.questions.filter(q => q.correct_index >= 0 && q.text.trim()).length}/{form.questions.length} hazır
          </span>
        </div>
      )}

      {form.questions.map((q, i) => (
        <div key={i} className={`rounded-xl p-5 space-y-4 border ${
          q.correct_index >= 0 && q.text.trim()
            ? 'bg-gray-800 border-gray-700'
            : 'bg-gray-800 border-yellow-800/40'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-indigo-400 text-sm font-medium">Sual {i + 1}</span>
              {(!q.text.trim() || q.correct_index < 0) && (
                <span className="text-xs text-yellow-500">
                  {!q.text.trim() ? '· mətn yoxdur' : '· düzgün cavab seçilməyib'}
                </span>
              )}
              {q.text.trim() && q.correct_index >= 0 && (
                <span className="text-xs text-green-500">✓ hazır</span>
              )}
            </div>
            <button onClick={() => remQ(i)} className="text-red-400 hover:text-red-300 text-sm">🗑</button>
          </div>

          <div>
            <label className="label">Sualın mətni *</label>
            <textarea className="input resize-none" rows={2} placeholder="Sualı daxil edin..."
              value={q.text} onChange={e => updQ(i, 'text', e.target.value)} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="label mb-0">
                Variantlar
                {q.correct_index < 0
                  ? <span className="ml-2 text-yellow-400 font-normal text-xs">— düzgün cavabı seçin ↓</span>
                  : <span className="ml-2 text-green-400 font-normal text-xs">— Variant {q.correct_index + 1} düzgündür</span>
                }
              </label>
              {q.options.length < 6 && (
                <button onClick={() => addOpt(i)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                  + variant əlavə et
                </button>
              )}
            </div>
            {q.options.map((opt, oi) => (
              <div key={oi} className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                q.correct_index === oi
                  ? 'border-green-600/60 bg-green-900/15'
                  : 'border-transparent hover:border-gray-600'
              }`}>
                <button onClick={() => updQ(i, 'correct_index', oi)} title="Düzgün cavab kimi seç"
                  className={`w-7 h-7 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                    q.correct_index === oi
                      ? 'bg-green-500 border-green-500 shadow-sm shadow-green-500/40'
                      : 'border-gray-600 hover:border-green-400 hover:bg-green-900/20'
                  }`}>
                  {q.correct_index === oi && <span className="text-white text-xs font-bold">✓</span>}
                </button>
                <span className="text-gray-500 text-xs w-5 text-center flex-shrink-0">
                  {String.fromCharCode(65 + oi)}
                </span>
                <input className="input flex-1 py-2" placeholder={`${oi + 1}-ci variant`}
                  value={opt} onChange={e => updOpt(i, oi, e.target.value)} />
                {q.options.length > 2 && (
                  <button onClick={() => remOpt(i, oi)}
                    className="text-gray-600 hover:text-red-400 transition-colors text-lg leading-none w-6 flex-shrink-0">
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="label">İzahat (ixtiyari)</label>
            <input className="input" placeholder="Düzgün cavabın izahatı — iştirakçıya göstəriləcək"
              value={q.explanation} onChange={e => updQ(i, 'explanation', e.target.value)} />
          </div>
        </div>
      ))}
    </div>
  )
}

function GameForm({ form, set }) {
  const [preview, setPreview] = useState(false)
  const wrapped = `<script>window.CA={complete:function(s){window.parent.postMessage({type:'GAME_COMPLETE',score:s||100},'*')}};</script>` + form.game_html

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-white">Təlim HTML kodu</h2>
        {form.game_html && (
          <button onClick={()=>setPreview(!preview)} className="btn-secondary text-sm py-1.5 px-4">
            {preview ? '⌨️ Kod' : '👁 Preview'}
          </button>
        )}
      </div>
      <div className="bg-indigo-900/20 border border-indigo-800 rounded-lg p-4 text-sm text-indigo-300">
        <p className="font-medium mb-2">📌 Təlim bitəndə bu kodu çağırın:</p>
        <code className="bg-gray-900 px-3 py-2 rounded block text-green-300 font-mono text-xs">CA.complete(score); // score: 0-100</code>
        <p className="text-xs mt-2 text-indigo-400">Bu funksiya avtomatik əlavə edilir.</p>
      </div>
      {preview ? (
        <iframe srcDoc={wrapped} sandbox="allow-scripts"
          style={{width:'100%',height:'480px',border:'none',borderRadius:'12px',background:'#111'}} />
      ) : (
        <textarea className="input font-mono text-xs resize-none" rows={18}
          placeholder={'<!DOCTYPE html>\n<html>\n<body>\n  <!-- Təlim kodu -->\n  <script>\n    CA.complete(100);\n  </script>\n</body>\n</html>'}
          value={form.game_html} onChange={e=>set('game_html',e.target.value)} />
      )}
    </div>
  )
}

function SlideForm({ form, set }) {
  const [tab, setTab] = useState('edit')
  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-white">Məzmun</h2>
        <div className="flex gap-2">
          {['edit','preview'].map(t => (
            <button key={t} onClick={()=>setTab(t)}
              className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${tab===t?'bg-indigo-600 text-white':'bg-gray-800 text-gray-400'}`}>
              {t==='edit'?'✏️ Redaktə':'👁 Preview'}
            </button>
          ))}
        </div>
      </div>
      {tab==='edit' ? (
        <textarea className="input font-mono text-sm resize-none" rows={14}
          placeholder={'<h2>Başlıq</h2>\n<p>Mətn...</p>'}
          value={form.slide_content} onChange={e=>set('slide_content',e.target.value)} />
      ) : (
        <div className="bg-gray-800 rounded-xl p-6 prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{__html:form.slide_content||'<p style="color:#6b7280">Məzmun yoxdur</p>'}} />
      )}
    </div>
  )
}
