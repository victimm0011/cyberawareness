import { useState, useEffect } from 'react'
import api from '../../lib/api'

export default function CertificateMgmt() {
  const [certs,   setCerts]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    api.get('/certificates')
      .then(r => setCerts(r.data))
      .finally(() => setLoading(false))
  }, [])

  const filtered = certs.filter(c =>
    c.participant_name.toLowerCase().includes(search.toLowerCase()) ||
    c.company_name.toLowerCase().includes(search.toLowerCase()) ||
    c.cert_number.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Sertifikatlar</h1>
        <p className="text-gray-400 mt-1">Verilmiş sertifikatların siyahısı</p>
      </div>

      {/* Statistika */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-yellow-900/30 rounded-xl p-5">
          <div className="text-3xl mb-1">🎓</div>
          <div className="text-3xl font-bold text-white">{certs.length}</div>
          <div className="text-sm text-gray-400 mt-1">Ümumi sertifikat</div>
        </div>
        <div className="bg-indigo-900/30 rounded-xl p-5">
          <div className="text-3xl mb-1">🏢</div>
          <div className="text-3xl font-bold text-white">
            {new Set(certs.map(c => c.company_name)).size}
          </div>
          <div className="text-sm text-gray-400 mt-1">Şirkət</div>
        </div>
        <div className="bg-green-900/30 rounded-xl p-5">
          <div className="text-3xl mb-1">📅</div>
          <div className="text-3xl font-bold text-white">
            {certs.filter(c => {
              const d = new Date(c.issued_at)
              const now = new Date()
              return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear()
            }).length}
          </div>
          <div className="text-sm text-gray-400 mt-1">Bu ay</div>
        </div>
      </div>

      {/* Axtarış */}
      <div className="mb-4">
        <input
          className="input max-w-sm"
          placeholder="Ad, şirkət və ya sertifikat № axtar..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Cədvəl */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Yüklənir...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">🎓</div>
            <p className="text-gray-400">
              {search ? 'Axtarış nəticəsi tapılmadı' : 'Hələ heç bir sertifikat verilməyib'}
            </p>
            {!search && (
              <p className="text-gray-500 text-sm mt-2">
                İştirakçılar bütün modulları tamamladıqda sertifikat əldə edə bilər
              </p>
            )}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-gray-400 font-medium px-6 py-3">Ad Soyad</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Şirkət</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Kurs</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Sertifikat №</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Tarix</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.id} className={`border-b border-gray-800 last:border-0 ${i%2 ? 'bg-gray-900/30' : ''}`}>
                  <td className="px-6 py-3 font-medium text-white">{c.participant_name}</td>
                  <td className="px-4 py-3 text-gray-300">{c.company_name}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs max-w-[180px] truncate" title={c.course_title}>
                    {c.course_title}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-indigo-400 bg-indigo-900/20 px-2 py-1 rounded">
                      {c.cert_number}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(c.issued_at).toLocaleDateString('az-AZ', {day:'numeric',month:'short',year:'numeric'})}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`/certificate/${c.cert_number}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-yellow-400 hover:text-yellow-300 text-xs font-medium"
                    >
                      🎓 Bax
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
