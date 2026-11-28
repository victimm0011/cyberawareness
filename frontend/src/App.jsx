import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import CompanyPortal      from './pages/portal/CompanyPortal'
import EmployeePortal     from './pages/portal/EmployeePortal'
import CampaignJoin       from './pages/portal/CampaignJoin'
import InvitePage         from './pages/portal/InvitePage'
import CertificatePage    from './pages/portal/CertificatePage'
import LandingPage        from './pages/portal/LandingPage'
import UserChangePassword from './pages/portal/UserChangePassword'
import Login              from './pages/Login'
import SuperAdminLogin    from './pages/admin/SuperAdminLogin'
import AdminSetup         from './pages/admin/AdminSetup'
import AdminLayout        from './pages/admin/AdminLayout'
import Dashboard          from './pages/admin/Dashboard'
import ModuleList         from './pages/admin/ModuleList'
import ModuleEditor       from './pages/admin/ModuleEditor'
import ModulePreview      from './pages/admin/ModulePreview'
import Results            from './pages/admin/Results'
import CompanyResults     from './pages/admin/CompanyResults'
import AdminMgmt          from './pages/admin/AdminMgmt'
import CompanyMgmt        from './pages/admin/CompanyMgmt'
import CampaignMgmt       from './pages/admin/CampaignMgmt'
import CertificateMgmt    from './pages/admin/CertificateMgmt'
import EmployeeMgmt       from './pages/admin/EmployeeMgmt'
import GroupMgmt          from './pages/admin/GroupMgmt'
import PhishingMgmt      from './pages/admin/PhishingMgmt'

function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="text-gray-400">Yüklənir...</div>
    </div>
  )
  if (!admin) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')

  useEffect(() => {
    document.body.classList.toggle('theme-light', theme === 'light')
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/"                       element={<LandingPage theme={theme} setTheme={setTheme} />} />
          <Route path="/login"                  element={<Login theme={theme} />} />
          <Route path="/admin/super/login"      element={<SuperAdminLogin />} />
          <Route path="/admin/setup"            element={<AdminSetup />} />
          <Route path="/join/:token"            element={<CampaignJoin />} />
          <Route path="/invite/:token"          element={<InvitePage />} />
          <Route path="/certificate/:certNumber" element={<CertificatePage />} />
          <Route path="/user/change-password"   element={<UserChangePassword />} />

          {/* Protected admin panel */}
          <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index                      element={<Dashboard />} />
            <Route path="modules"             element={<ModuleList />} />
            <Route path="modules/new"         element={<ModuleEditor />} />
            <Route path="modules/:id/edit"    element={<ModuleEditor />} />
            <Route path="modules/:id/preview" element={<ModulePreview />} />
            <Route path="results"             element={<Results />} />
            <Route path="results/:slug"       element={<CompanyResults />} />
            <Route path="campaigns"           element={<CampaignMgmt />} />
            <Route path="employees"           element={<EmployeeMgmt />} />
            <Route path="groups"              element={<GroupMgmt />} />
            <Route path="companies"           element={<CompanyMgmt />} />
            <Route path="certificates"        element={<CertificateMgmt />} />
            <Route path="admins"              element={<AdminMgmt />} />
            <Route path="phishing"           element={<PhishingMgmt />} />
          </Route>

          {/* Training portal — accessed via invite/join redirects */}
          <Route path="/training/:slug" element={<CompanyPortal />} />

          {/* Employee self-service portal — must be last (catches /:slug) */}
          <Route path="/:slug" element={<EmployeePortal />} />

          {/* Unknown routes → home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
