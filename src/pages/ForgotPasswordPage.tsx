import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../api/hooks'
import { errorMessage } from '../api/client'
import { Brand } from '../components/BrandMark'
import { Field } from '../components/ui'
import { ThemeToggle } from '../components/ThemeToggle'
import { LangSwitch } from '../components/LangSwitch'

/** Asks for a link to set a new password. The answer is the same whether the email has an account or not. */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await forgotPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <div className="row" style={{ position: 'fixed', top: 16, right: 16 }}><LangSwitch /><ThemeToggle /></div>
      <form className="login__card rf-panel rf-panel__body form" onSubmit={submit}>
        <Brand className="login__brand" />
        <h1 style={{ margin: 0 }}>Forgot your password?</h1>
        {sent ? (
          <div className="rf-alert rf-alert--success" role="status">
            <div>If that email has an account, a link to set a new password is on its way. It is valid for 60 minutes.</div>
          </div>
        ) : (
          <>
            <p style={{ margin: 0 }}>Enter your email and we will send you a link to set a new password.</p>
            <Field label="Email" error={error}>
              <input className="rf-input" type="email" autoComplete="username" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
            </Field>
            <button className="rf-btn rf-btn--primary rf-btn--lg" disabled={busy} aria-busy={busy}>{busy ? 'Sending…' : 'Send link'}</button>
          </>
        )}
        <Link to="/login" className="rf-link rf-sm">Back to sign in</Link>
      </form>
    </div>
  )
}
