import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'

export default function Dashboard() {
  const [overview,  setOverview]  = useState(null)
  const [companies, setCompanies] = useState([])
  const [modStats,  setModStats]  = useState([])

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/overview'),
      api.get('/dashboard/by-company'),
      api.get('/dashboard/module-stats'),
    ]).then(([o, c, m]) => {
      setOverview(o.data); setCompanies(c.data); setModStats(m.data)
    })
  }, [])

  if (!overview) return <div className="p-8 text-gray-400">Yüklənir...</div>

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 mt-1">Ümumi statistika</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {[
          ['👥','Ümumi iştirakçı', overview.total,                'default'],
          ['✅','Tamamladı',       overview.completed,            'green'],
          ['⏳','Davam edir',      overview.in_progress,          'amber'],
          ['📊','Tamamlama %',     `${overview.completion_rate}%`,'indigo'],
          ['🎓','Sertifikatlar',   overview.certs_count ?? 0,     'yellow'],
        ].map(([icon,label,val,color]) => (
          <div key={label} className={`rounded-xl p-5 ${{default:'bg-gray-800',green:'bg-green-900/30',amber:'bg-amber-900/30',indigo:'bg-indigo-900/30',yellow:'bg-yellow-900/30'}[color]}`}>
            <div className="text-2xl mb-2">{icon}</div>
            <div className="text-3xl font-bold text-white">{val}</div>
            <div className="text-sm text-gray-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Şirkətlər üzrə</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {companies.map(c => (
            <div key={c.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="font-semibold text-white text-lg">{c.name}</div>
              </div>
              <div className="space-y-1.5 text-sm mb-4">
                <div className="flex justify-between"><span className="text-gray-400">Ümumi</span><span className="text-white font-medium">{c.total}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Tamamladı</span><span className="text-green-400 font-medium">{c.completed}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Davam edir</span><span className="text-amber-400 font-medium">{c.in_progress}</span></div>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden mb-3">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${c.completion_rate}%` }} />
              </div>
              <Link to={`/admin/results/${c.slug}`} className="text-xs text-indigo-400 hover:underline">Ətraflı bax →</Link>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Modullar üzrə</h2>
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-gray-400 font-medium px-6 py-3">Modul</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Tip</th>
                <th className="text-right text-gray-400 font-medium px-4 py-3">Cəhd</th>
                <th className="text-right text-gray-400 font-medium px-4 py-3">Tamamlandı</th>
                <th className="text-right text-gray-400 font-medium px-6 py-3">Faiz</th>
              </tr>
            </thead>
            <tbody>
              {modStats.map((m, i) => (
                <tr key={m.id} className={`border-b border-gray-800 last:border-0 ${i%2?'bg-gray-900/30':''}`}>
                  <td className="px-6 py-3 text-white font-medium">{m.title}</td>
                  <td className="px-4 py-3"><span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded">{m.type}</span></td>
                  <td className="px-4 py-3 text-right text-gray-300">{m.total_attempts}</td>
                  <td className="px-4 py-3 text-right text-green-400">{m.completed}</td>
                  <td className="px-6 py-3 text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <div className="w-16 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${m.completion_rate}%` }} />
                      </div>
                      <span className="text-gray-300 w-8 text-right">{m.completion_rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {modStats.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">Hələ modul yoxdur</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
