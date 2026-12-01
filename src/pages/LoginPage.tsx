import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../authContext'
import { errorMessage } from '../api/client'
import { Brand } from '../components/BrandMark'
import { Field } from '../components/ui'
import { ThemeToggle } from '../components/ThemeToggle'
import { LangSwitch } from '../components/LangSwitch'

export function LoginPage() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email, password)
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
        <h1 style={{ margin: 0 }}>Sign in</h1>
        <Field label="Email" error={error}>
          <input className="rf-input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
        </Field>
        <Field label="Password">
          <input className="rf-input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <button className="rf-btn rf-btn--primary rf-btn--lg" disabled={busy} aria-busy={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <Link to="/password/forgot" className="rf-link rf-sm">Forgot your password?</Link>
      </form>
    </div>
  )
}
