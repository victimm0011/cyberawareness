import { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const ParticipantContext = createContext(null)

export function ParticipantProvider({ children, companySlug }) {
  const [participant, setParticipant] = useState(null)
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    const token = localStorage.getItem(`session_${companySlug}`)
    if (token) {
      api.get(`/participants/session/${token}`)
        .then(r => setParticipant(r.data))
        .catch(() => localStorage.removeItem(`session_${companySlug}`))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [companySlug])

  const join = async (full_name) => {
    const token = localStorage.getItem(`session_${companySlug}`)
    const { data } = await api.post('/participants/join', {
      full_name, company_slug: companySlug, session_token: token
    })
    const newToken = data.participant.session_token
    localStorage.setItem(`session_${companySlug}`, newToken)
    // Fetch full data (includes campaign_modules) so portal renders campaign-specific modules
    const { data: full } = await api.get(`/participants/session/${newToken}`)
    setParticipant(full)
    return full
  }

  const refreshSession = async () => {
    const token = localStorage.getItem(`session_${companySlug}`)
    if (!token) return
    const { data } = await api.get(`/participants/session/${token}`)
    setParticipant(data)
  }

  const completeModule = async (module_id, score) => {
    const token = localStorage.getItem(`session_${companySlug}`)
    const { data } = await api.post('/progress/complete', {
      session_token: token, module_id, score
    })
    await refreshSession()
    return data
  }

  return (
    <ParticipantContext.Provider value={{ participant, loading, join, refreshSession, completeModule }}>
      {children}
    </ParticipantContext.Provider>
  )
}

export const useParticipant = () => useContext(ParticipantContext)
