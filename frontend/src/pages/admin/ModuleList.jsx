import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'

export default function ModuleList() {
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [dragIdx, setDragIdx] = useState(null)

  const [error, setError] = useState('')
  const load = () => {
    setLoading(true)
    api.get('/modules/admin/all')
      .then(r => setModules(r.data))
      .catch(() => setError('Modullar yüklənərkən xəta baş verdi'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const toggleActive = async (mod) => {
    await api.patch(`/modules/${mod.id}`, { ...mod, is_active: !mod.is_active })
    load()
  }

  const del = async (id) => {
    if (!confirm('Silmək istədiyinizdən əminsiniz?')) return
    await api.delete(`/modules/${id}`); load()
  }

  const onDragStart = (i) => setDragIdx(i)
  const onDragOver  = (e) => e.preventDefault()
  const onDrop = async (i) => {
    if (dragIdx === null || dragIdx === i) return
    const arr = [...modules]
    const [moved] = arr.splice(dragIdx, 1)
    arr.splice(i, 0, moved)
    const updated = arr.map((m, idx) => ({ ...m, order_index: idx }))
    setModules(updated); setDragIdx(null)
    await api.post('/modules/admin/reorder', {
      order: updated.map(m => ({ id: m.id, order_index: m.order_index }))
    })
  }

  const icons  = { video: '▶️', quiz: '❓', game: '🎮', slide: '📄' }
  const labels = { video: 'Video', quiz: 'Quiz', game: 'Təlim', slide: 'Slayd' }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Modullar</h1>
          <p className="text-gray-400 mt-1">Sürükləyərək sıralamanı dəyişin</p>
        </div>
        <Link to="/admin/modules/new" className="btn-primary">+ Yeni Modul</Link>
      </div>

      {error && <div className="card text-red-400 text-center py-8">{error}</div>}
      {loading ? <div className="text-gray-400">Yüklənir...</div>
      : modules.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">📚</div>
          <p className="text-gray-400 mb-4">Hələ heç bir modul yoxdur</p>
          <Link to="/admin/modules/new" className="btn-primary inline-block">İlk modulu yarat</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {modules.map((mod, i) => (
            <div key={mod.id} draggable
              onDragStart={() => onDragStart(i)} onDragOver={onDragOver} onDrop={() => onDrop(i)}
              className={`card flex items-center gap-4 cursor-grab transition-all
                ${!mod.is_active ? 'opacity-50' : ''}
                ${dragIdx === i ? 'ring-2 ring-indigo-500' : 'hover:border-indigo-700'}`}>
              <div className="text-gray-600 select-none text-center flex-shrink-0">
                <div className="text-xs text-gray-500">{i + 1}</div>
                <div>⠿</div>
              </div>
              <div className="text-2xl flex-shrink-0">{icons[mod.type]}</div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-white flex items-center gap-2">
                  {mod.title}
                  {!mod.is_active && <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded">deaktiv</span>}
                </div>
                <div className="text-sm text-gray-400 flex gap-3 mt-0.5">
                  <span>{labels[mod.type]}</span>
                  {mod.type === 'quiz' && <span>· {mod.question_count || 0} sual</span>}
                  <span>· {mod.xp_reward} XP</span>
                  <span>· keçid {mod.pass_score}%</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link to={`/admin/modules/${mod.id}/preview`}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg">👁 Preview</Link>
                <Link to={`/admin/modules/${mod.id}/edit`}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg">✏️ Redaktə</Link>
                <button onClick={() => toggleActive(mod)}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg">
                  {mod.is_active ? '⏸ Deaktiv' : '▶ Aktiv'}
                </button>
                <button onClick={() => del(mod.id)}
                  className="text-xs bg-red-900/30 hover:bg-red-900/60 text-red-400 px-3 py-1.5 rounded-lg">🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
