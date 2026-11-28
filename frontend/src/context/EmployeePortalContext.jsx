import { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const EmployeePortalContext = createContext(null)

export function EmployeePortalProvider({ companySlug, children }) {
  const [data,    setData]    = useState(null)   // { employee, progress, certificates, total_xp }
  const [token,   setToken]   = useState(null)
  const [loading, setLoading] = useState(true)

  const storageKey = `emp_portal_${companySlug}`

  useEffect(() => {
    const saved = localStorage.getItem(storageKey)
    if (!saved) { setLoading(false); return }
    api.get('/employee-portal/me', { headers: { Authorization: `Bearer ${saved}` } })
      .then(r => { setToken(saved); setData(r.data); setLoading(false) })
      .catch(() => { localStorage.removeItem(storageKey); setLoading(false) })
  }, [companySlug])

  const login = async (email) => {
    const { data: res } = await api.post('/employee-portal/login', {
      email,
      company_slug: companySlug,
    })
    localStorage.setItem(storageKey, res.token)
    setToken(res.token)
    const me = await api.get('/employee-portal/me', {
      headers: { Authorization: `Bearer ${res.token}` },
    })
    setData(me.data)
    return me.data
  }

  const logout = () => {
    localStorage.removeItem(storageKey)
    setToken(null)
    setData(null)
  }

  return (
    <EmployeePortalContext.Provider value={{ data, token, loading, login, logout }}>
      {children}
    </EmployeePortalContext.Provider>
  )
}

export function useEmployeePortal() {
  return useContext(EmployeePortalContext)
}
