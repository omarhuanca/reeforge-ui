import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../authContext'
import { joinCompany } from '../api/hooks'
import { ApiError, errorMessage } from '../api/client'
import { Brand } from '../components/BrandMark'
import { readJoinLink } from './users'

/**
 * Where the invitation email of an account that already exists lands:
 * /invitation/join?company=7&token=… It needs the invited account signed in,
 * so without a session it goes to the login and comes back here.
 */
export function JoinInvitationPage() {
  const { authed } = useAuth()
  const location = useLocation()
  const link = readJoinLink(useSearchParams()[0])
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [error, setError] = useState('')
  const sent = useRef(false)

  useEffect(() => {
    if (!authed || !link || sent.current) return
    sent.current = true
    joinCompany(link.companyId, link.token)
      .then((r) => {
        qc.invalidateQueries({ queryKey: ['me'] })
        qc.invalidateQueries({ queryKey: ['companies'] })
        navigate(`/companies/${r.data.id}`, { replace: true })
      })
      .catch((e) => setError(e instanceof ApiError && e.errors.token ? 'This invitation is invalid, already used, for another account or has expired.' : errorMessage(e)))
  }, [authed, link, navigate, qc])

  if (!authed) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />

  return (
    <div className="login">
      <div className="login__card rf-panel rf-panel__body form">
        <Brand className="login__brand" />
        <h1 style={{ margin: 0 }}>Join the company</h1>
        {!link || error ? (
          <>
            <div className="rf-alert rf-alert--danger" role="alert">
              <div>{error || 'This link is incomplete.'} Make sure you are signed in with the email that was invited, or ask for the invitation again.</div>
            </div>
            <Link to="/" className="rf-btn rf-btn--lg">Go to my companies</Link>
          </>
        ) : (
          <p role="status" style={{ margin: 0 }}>Joining…</p>
        )}
      </div>
    </div>
  )
}
