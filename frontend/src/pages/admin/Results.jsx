import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { LineChart, BarChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import api from '../../lib/api'

const downloadExcel = async (url, filename = 'export.xlsx') => {
  const res = await api.get(url, { responseType: 'blob' })
  const href = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = href; a.download = filename; a.click()
  URL.revokeObjectURL(href)
}

export default function Results() {
  const [overview,  setOverview]  = useState(null)
  const [companies, setCompanies] = useState([])
  const [filter,    setFilter]    = useState('')
  const [loading,   setLoading]   = useState(true)
  const [completionData, setCompletionData] = useState([])
  const [moduleStats, setModuleStats] = useState([])
  const [companyStats, setCompanyStats] = useState([])

  const load = (company_id='') => {
    setLoading(true)
    Promise.all([
      api.get('/dashboard/overview'+(company_id?`?company_id=${company_id}`:'')),
      api.get('/dashboard/by-company'),
      api.get('/dashboard/completion-timeline'),
      api.get('/dashboard/module-stats'),
      api.get('/dashboard/company-stats')
    ]).then(([o,c,comp,mods,compStats])=>{ 
      setOverview(o.data); 
      setCompanies(c.data);
      setCompletionData(comp.data);
      setModuleStats(mods.data);
      setCompanyStats(compStats.data);
    }).finally(()=>setLoading(false))
  }

  useEffect(()=>load(),[])

  return (
    <div className="p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Nəticələr</h1>
          <p className="text-gray-400 mt-1">İştirakçıların irəliləyişi</p>
        </div>
        <button onClick={()=>downloadExcel(`/dashboard/export${filter?`?company_id=${filter}`:''}`, 'neticeler.xlsx')}
          className="btn-primary">📥 Excel export</button>
      </div>

      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[['👥','Cəmi',overview.total,'default'],['✅','Tamamladı',overview.completed,'green'],
            ['⏳','Davam edir',overview.in_progress,'amber'],['📊','Faiz',`${overview.completion_rate}%`,'indigo']
          ].map(([icon,label,val,color])=>(
            <div key={label} className={`rounded-xl p-5 ${{default:'bg-gray-800',green:'bg-green-900/30',amber:'bg-amber-900/30',indigo:'bg-indigo-900/30'}[color]}`}>
              <div className="text-2xl mb-2">{icon}</div>
              <div className="text-3xl font-bold text-white">{val}</div>
              <div className="text-sm text-gray-400 mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        {/* Completion Timeline */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Tamamlama Trendi</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={completionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tickFormatter={(date) => new Date(date).toLocaleDateString('ru')} />
              <YAxis />
              <Tooltip labelFormatter={(date) => new Date(date).toLocaleDateString('ru')} />
              <Legend />
              <Line type="monotone" dataKey="completed" stroke="#10b981" name="Tamamlandı" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Module Performance */}
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Modul Uğurları</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={moduleStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="title" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="completion_rate" fill="#6366f1" name="Uğur %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button onClick={()=>{setFilter('');load('')}}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter===''?'bg-indigo-600 text-white':'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
          Hamısı
        </button>
        {companies.map(c=>(
          <button key={c.id} onClick={()=>{setFilter(c.id);load(c.id)}}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter===c.id?'bg-indigo-600 text-white':'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
            {c.name} ({c.total})
          </button>
        ))}
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? <div className="p-8 text-center text-gray-400">Yüklənir...</div> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-gray-400 font-medium px-6 py-3">Ad Soyad</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Şirkət</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Kampaniya</th>
                <th className="text-right text-gray-400 font-medium px-4 py-3">XP</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Status</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Başladı</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Sertifikat</th>
              </tr>
            </thead>
            <tbody>
              {(overview?.participants||[]).map((p,i)=>(
                <tr key={p.id} className={`border-b border-gray-800 last:border-0 ${i%2?'bg-gray-900/30':''}`}>
                  <td className="px-6 py-3 font-medium text-white">{p.full_name}</td>
                  <td className="px-4 py-3">
                    <Link to={`/admin/results/${p.company_slug}`} className="text-indigo-400 hover:underline">{p.company_name}</Link>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {p.campaign_title
                      ? <span className="text-indigo-300">🎯 {p.campaign_title}</span>
                      : <span className="text-gray-600">Birbaşa giriş</span>}
                  </td>
                  <td className="px-4 py-3 text-right"><span className="badge-xp">⚡ {p.total_xp}</span></td>
                  <td className="px-4 py-3">
                    {p.completed_at
                      ? <span className="text-green-400 text-xs">✅ Tamamlandı</span>
                      : <span className="text-amber-400 text-xs">⏳ Davam edir</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{new Date(p.started_at).toLocaleDateString('ru')}</td>
                  <td className="px-4 py-3">
                    {p.cert_number && (
                      <a href={`/certificate/${p.cert_number}`} target="_blank" rel="noreferrer"
                        className="text-yellow-400 hover:text-yellow-300 text-xs">🎓 Sertifikat</a>
                    )}
                  </td>
                </tr>
              ))}
              {(overview?.participants||[]).length===0 && (
                <tr><td colSpan={7} className="px-6 py-10 text-center text-gray-500">Hələ heç bir iştirakçı yoxdur</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
