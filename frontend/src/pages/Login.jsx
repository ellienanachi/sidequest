// Login page: POST /api/accounts/login with the CIT-U email and password.
// The backend starts a session (a cookie) and answers with the account.
import { useState } from 'react'
import { logIn } from '../currentUser.js'
import { postJson } from '../utils/api.js'
import AuthCard from '../components/account/AuthCard.jsx'
import TextField from '../components/account/TextField.jsx'
import DemoAccounts from '../components/account/DemoAccounts.jsx'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function logInWith(loginEmail, loginPassword) {
    setBusy(true)
    setError('')
    try {
      const user = await postJson('/accounts/login', { email: loginEmail, password: loginPassword })
      // Admins land on their approval queue, students on the Quest Board.
      logIn(user, user.role === 'ADMIN' ? '#/admin/quests' : '#/')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    logInWith(email, password)
  }

  return (
    <>
      <AuthCard title="WELCOME BACK!" subtitle="Log in with your CIT-U email to see quests near you.">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <TextField label="CIT-U email" type="email" value={email} onChange={setEmail} placeholder="you@cit.edu" required />
          <TextField label="Password" type="password" value={password} onChange={setPassword} required />
          {error && <p className="text-sm text-[#b83f45]">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="rounded-2xl bg-[#1f3a30] px-4 py-3 font-display font-black tracking-wide text-[#f4efe6] uppercase hover:bg-[#2c5143] disabled:opacity-60"
          >
            {busy ? 'Logging in...' : 'Log in'}
          </button>
          <p className="text-center text-sm text-[#6d7660]">
            New here?{' '}
            <a href="#/signup" className="font-semibold text-[#1f3a30] underline">
              Create an account
            </a>
          </p>
        </form>
      </AuthCard>
      <div className="mx-auto max-w-[480px] px-4 pb-10">
        <DemoAccounts onPick={logInWith} busy={busy} />
      </div>
    </>
  )
}

export default Login
