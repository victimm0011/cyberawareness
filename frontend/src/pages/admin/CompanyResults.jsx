import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../lib/api'

const downloadExcel = async (url, filename = 'export.xlsx') => {
  const res = await api.get(url, { responseType: 'blob' })
  const href = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = href; a.download = filename; a.click()
  URL.revokeObjectURL(href)
}

export default function CompanyResults() {
  const { slug } = useParams()
  const [company,  setCompany]  = useState(null)
  const [overview, setOverview] = useState(null)

  useEffect(() => {
    api.get(`/companies/${slug}`).then(async r => {
      setCompany(r.data)
      const o = await api.get(`/dashboard/overview?company_id=${r.data.id}`)
      setOverview(o.data)
    })
  }, [slug])

  if (!company || !overview) return <div className="p-8 text-gray-400">Yüklənir...</div>

  const participants = overview.participants || []
  const completed    = participants.filter(p=>p.completed_at).length

  return (
    <div className="p-4 lg:p-8">
      <div className="flex flex-wrap items-center gap-4 mb-8">
        <Link to="/admin/results" className="text-gray-400 hover:text-white">← Nəticələr</Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{company.name}</h1>
          <p className="text-gray-400 text-sm mt-1">Şirkət üzrə nəticələr</p>
        </div>
        <div className="flex gap-3">
          <button onClick={()=>downloadExcel(`/dashboard/export?company_id=${company.id}`, `${company.name}.xlsx`)}
            className="btn-primary text-sm py-2 px-4">📥 Excel export</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[['👥','İştirakçı',participants.length,'default'],['✅','Tamamladı',completed,'green'],
          ['⏳','Davam edir',participants.length-completed,'amber'],
          ['📊','Faiz',`${participants.length>0?Math.round(completed/participants.length*100):0}%`,'indigo']
        ].map(([icon,label,val,color])=>(
          <div key={label} className={`rounded-xl p-5 ${{default:'bg-gray-800',green:'bg-green-900/30',amber:'bg-amber-900/30',indigo:'bg-indigo-900/30'}[color]}`}>
            <div className="text-2xl mb-2">{icon}</div>
            <div className="text-3xl font-bold text-white">{val}</div>
            <div className="text-sm text-gray-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left text-gray-400 font-medium px-6 py-3">Ad Soyad</th>
              <th className="text-right text-gray-400 font-medium px-4 py-3">XP</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Status</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Başladı</th>
              <th className="text-left text-gray-400 font-medium px-4 py-3">Tamamladı</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((p,i)=>(
              <tr key={p.id} className={`border-b border-gray-800 last:border-0 ${i%2?'bg-gray-900/30':''}`}>
                <td className="px-6 py-3 font-medium text-white">{p.full_name}</td>
                <td className="px-4 py-3 text-right"><span className="badge-xp">⚡ {p.total_xp}</span></td>
                <td className="px-4 py-3">
                  {p.completed_at ? <span className="text-green-400 text-xs">✅ Tamamlandı</span> : <span className="text-amber-400 text-xs">⏳ Davam edir</span>}
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{new Date(p.started_at).toLocaleDateString('ru')}</td>
                <td className="px-4 py-3 text-gray-400 text-xs">{p.completed_at?new Date(p.completed_at).toLocaleDateString('ru'):'—'}</td>
              </tr>
            ))}
            {participants.length===0 && (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-500">Bu şirkətdən hələ heç kim başlamamışdır</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
