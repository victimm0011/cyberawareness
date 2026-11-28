import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../lib/api'

export default function CampaignJoin() {
  const { token } = useParams()
  const navigate  = useNavigate()

  const [campaign, setCampaign]               = useState(null)
  const [companies, setCompanies]             = useState([])
  const [loading, setLoading]                 = useState(true)
  const [error, setError]                     = useState('')

  const [fullName, setFullName]               = useState('')
  const [email, setEmail]                     = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')
  const [submitting, setSubmitting]           = useState(false)

  const isTargeted = campaign && campaign.target_type !== 'all'

  useEffect(() => {
    api.get(`/campaigns/verify/${token}`)
      .then(r => {
        setCampaign(r.data)
        if (r.data.company_id) setSelectedCompany(r.data.company_id)
        setLoading(false)
      })
      .catch(() => {
        setError('Kampaniya tapılmadı və ya müddəti bitib')
        setLoading(false)
      })

    api.get('/companies').then(r => setCompanies(r.data)).catch(() => {})
  }, [token])

  const handleSubmit = async () => {
    if (!isTargeted && fullName.trim().length < 3) {
      setError('Ad Soyad ən az 3 hərf olmalıdır'); return
    }
    if (isTargeted && !email.trim()) {
      setError('Email daxil edilməlidir'); return
    }
    if (!isTargeted && !selectedCompany) {
      setError('Zəhmət olmasa şirkətinizi seçin'); return
    }

    setSubmitting(true)
    setError('')

    try {
      const payload = { access_token: token }
      if (isTargeted) {
        payload.email     = email.trim().toLowerCase()
        payload.full_name = fullName.trim() || email.split('@')[0]
      } else {
        payload.full_name  = fullName.trim()
        payload.company_id = selectedCompany
      }

      const res = await api.post('/campaigns/join', payload)

      const companySlug = res.data.participant.company_slug
      localStorage.setItem(`session_${companySlug}`, res.data.session_token)
      if (campaign.modules?.length > 0) {
        localStorage.setItem(`campaign_modules_${companySlug}`, JSON.stringify(campaign.modules))
        localStorage.setItem(`campaign_title_${companySlug}`, campaign.title)
      }

      navigate(`/training/${companySlug}`)
    } catch (e) {
      setError(e.response?.data?.error || 'Xəta baş verdi. Yenidən cəhd edin.')
      setSubmitting(false)
    }
  }

  const canSubmit = isTargeted
    ? !!email.trim()
    : fullName.trim().length >= 3 && !!selectedCompany

  if (loading) return <Loader />
  if (error && !campaign) return <ErrorView message={error} />

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        {/* Kampaniya header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎯</div>
          <h1 className="text-2xl font-bold text-white mb-2">{campaign.title}</h1>
          {campaign.description && (
            <p className="text-gray-400 text-sm">{campaign.description}</p>
          )}
          {isTargeted && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-900/40 border border-indigo-700/40 text-indigo-300 text-xs">
              🔒 Bu kampaniya yalnız dəvət olunanlar üçündür
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-white mb-5">
            {isTargeted ? 'Email ilə giriş' : 'Qeydiyyat'}
          </h2>

          {isTargeted ? (
            /* Hədəfli kampaniya — email sahəsi */
            <>
              <div className="mb-4 p-3 bg-blue-900/20 border border-blue-800/40 rounded-lg">
                <p className="text-blue-300 text-xs">
                  Bu kampaniyaya giriş üçün sistemdə qeydiyyatlı email adresinizi daxil edin.
                </p>
              </div>
              <div className="mb-4">
                <label className="label">İş Email Adresi</label>
                <input
                  className="input"
                  type="email"
                  placeholder="ad.soyad@sirket.az"
                  value={email}
                  autoFocus
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && canSubmit && handleSubmit()}
                />
              </div>
              <div className="mb-5">
                <label className="label">Ad Soyad (istəyə bağlı)</label>
                <input
                  className="input"
                  placeholder="Sistemdəki ad istifadə olunacaq"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                />
              </div>
            </>
          ) : (
            /* Açıq kampaniya — ad + şirkət seçimi */
            <>
              <div className="mb-4">
                <label className="label">Ad Soyad</label>
                <input
                  className="input"
                  placeholder="Məsələn: Əli Əliyev"
                  value={fullName}
                  autoFocus
                  onChange={e => { setFullName(e.target.value); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && canSubmit && handleSubmit()}
                />
              </div>

              {campaign.company_id ? (
                <div className="mb-5 p-3 bg-gray-800 rounded-lg flex items-center gap-2">
                  <span className="text-lg">🏢</span>
                  <span className="text-gray-300 text-sm font-medium">{campaign.company_name}</span>
                  <span className="ml-auto text-xs text-gray-500">avtomatik seçildi</span>
                </div>
              ) : (
                <div className="mb-5">
                  <label className="label">İşlədiyiniz şirkət</label>
                  <select className="input" value={selectedCompany}
                    onChange={e => { setSelectedCompany(e.target.value); setError('') }}>
                    <option value="">-- Şirkət seçin --</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}
            </>
          )}

          {/* Modul sayı */}
          {campaign.modules?.length > 0 && (
            <div className="mb-5 p-3 bg-gray-800 rounded-lg flex items-center gap-2">
              <span className="text-lg">📚</span>
              <span className="text-gray-300 text-sm">{campaign.modules.length} modul</span>
              <span className="ml-auto text-xs text-gray-500">
                {campaign.modules.filter(m => m.type === 'quiz').length} quiz
                {' · '}
                {campaign.modules.filter(m => m.type === 'video').length} video
              </span>
            </div>
          )}

          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={submitting || !canSubmit}
            className="btn-primary w-full py-3 text-base animate-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Yüklənir...' : 'Təlimə Başla 🚀'}
          </button>
        </div>

        <p className="text-center text-xs text-gray-600 mt-4">
          Məlumatlarınız yalnız şirkət daxilində istifadə olunur
        </p>
      </div>
    </div>
  )
}

function Loader() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-gray-400">Yüklənir...</div>
    </div>
  )
}

function ErrorView({ message }) {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-xl font-bold text-white mb-2">Kampaniya tapılmadı</h1>
        <p className="text-gray-400">{message}</p>
      </div>
    </div>
  )
}
