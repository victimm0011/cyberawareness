import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../lib/api'

export default function InvitePage() {
  const { token } = useParams()
  const navigate  = useNavigate()
  const [state, setState] = useState('loading') // loading | not_started | error
  const [info, setInfo]   = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/campaigns/invite/${token}`)
      .then(({ data }) => {
        if (data.not_started) {
          setState('not_started')
          setInfo(data)
          return
        }
        // Sessiya tokenini saxla
        localStorage.setItem(`session_${data.company_slug}`, data.session_token)
        // Təlim portalına yönləndir
        navigate(`/training/${data.company_slug}`, { replace: true })
      })
      .catch(err => {
        setState('error')
        setError(err.response?.data?.error || 'Dəvət tapılmadı və ya müddəti bitib')
      })
  }, [token])

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-pulse">🛡️</div>
          <p className="text-gray-400">Hesabınız yüklənir...</p>
        </div>
      </div>
    )
  }

  if (state === 'not_started') {
    const startTime = info?.starts_at
      ? new Date(info.starts_at).toLocaleString('az-AZ', { dateStyle: 'long', timeStyle: 'short' })
      : ''
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">⏰</div>
          <h1 className="text-2xl font-bold text-white mb-3">{info?.title}</h1>
          <p className="text-gray-400 mb-6">Bu kampaniya hələ başlamamışdır.</p>
          <div className="card">
            <p className="text-sm text-gray-400 mb-1">Başlama vaxtı:</p>
            <p className="text-indigo-300 font-semibold text-lg">{startTime}</p>
            <p className="text-xs text-gray-500 mt-4">
              Başlama vaxtında bu linkə yenidən daxil olun — avtomatik olaraq təlimə yönləndiriləcəksiniz.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">🔍</div>
        <h1 className="text-xl font-bold text-white mb-3">Dəvət tapılmadı</h1>
        <p className="text-gray-400">{error}</p>
      </div>
    </div>
  )
}
