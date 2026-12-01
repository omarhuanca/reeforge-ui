import { Navigate, Outlet, Route, Routes, useSearchParams } from 'react-router-dom'
import { safeNext } from './pages/users'
import { useAuth } from './authContext'
import { Layout } from './components/Layout'
import { LoginPage } from './pages/LoginPage'
import { CompaniesPage } from './pages/CompaniesPage'
import { CompanyPage } from './pages/CompanyPage'
import { ActivityPage } from './pages/ActivityPage'
import { XeroResultPage } from './pages/XeroResultPage'
import { SetPasswordPage } from './pages/SetPasswordPage'
import { JoinInvitationPage } from './pages/JoinInvitationPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'

function Protected() {
  const { authed } = useAuth()
  return authed ? <Layout><Outlet /></Layout> : <Navigate to="/login" replace />
}

/** Signed in already: go where ?next= points inside the app (an emailed link), else home. */
function LoginRoute({ authed }: { authed: boolean }) {
  const next = safeNext(useSearchParams()[0].get('next'))
  return authed ? <Navigate to={next} replace /> : <LoginPage />
}

export function App() {
  const { authed } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute authed={authed} />} />
      <Route path="/password/forgot" element={<ForgotPasswordPage />} />
      <Route path="/xero/result" element={<XeroResultPage />} />
      {/* Emailed links: public, also when someone is already signed in on this browser. */}
      <Route path="/invitation" element={<SetPasswordPage mode="invitation" />} />
      <Route path="/password/reset" element={<SetPasswordPage mode="reset" />} />
      {/* An existing account joins a company; it signs in first and comes back. */}
      <Route path="/invitation/join" element={<JoinInvitationPage />} />
      <Route element={<Protected />}>
        <Route path="/" element={<CompaniesPage />} />
        <Route path="/companies/:id/*" element={<CompanyPage />} />
        <Route path="/activity" element={<ActivityPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
