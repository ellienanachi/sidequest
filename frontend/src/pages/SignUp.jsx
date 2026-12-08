// Sign-up page: POST /api/accounts/register. The new account is PENDING: an admin looks at the
// student ID photo first, and the account can log in once it's approved.
import { useState } from 'react'
import { postJson } from '../utils/api.js'
import AuthCard from '../components/account/AuthCard.jsx'
import TextField from '../components/account/TextField.jsx'

const EMPTY = { fullName: '', email: '', password: '', idPhotoUrl: '' }

function SignUp() {
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [createdEmail, setCreatedEmail] = useState('')

  function setField(name) {
    return (value) => setForm({ ...form, [name]: value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await postJson('/accounts/register', form)
      setCreatedEmail(user.email)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  if (createdEmail) {
    return (
      <AuthCard title="ALMOST THERE!" subtitle="Your account was created.">
        <div className="flex flex-col gap-4 text-sm text-[#1f3a30]">
          <p>
            An admin checks your student ID photo next. Once it’s approved you can log in with{' '}
            <span className="font-semibold">{createdEmail}</span>.
          </p>
          <a
            href="#/login"
            className="rounded-2xl bg-[#1f3a30] px-4 py-3 text-center font-display font-black tracking-wide text-[#f4efe6] uppercase hover:bg-[#2c5143]"
          >
            Back to log in
          </a>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="JOIN THE GUILD!" subtitle="Only CIT-U students can sign up. An admin checks your student ID first.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField label="Full name" value={form.fullName} onChange={setField('fullName')} required />
        <TextField
          label="CIT-U email"
          type="email"
          value={form.email}
          onChange={setField('email')}
          placeholder="you@cit.edu"
          hint="Must end with @cit.edu"
          required
        />
        <TextField label="Password" type="password" value={form.password} onChange={setField('password')} required />
        <TextField
          label="Student ID photo (link)"
          type="url"
          value={form.idPhotoUrl}
          onChange={setField('idPhotoUrl')}
          placeholder="https://drive.google.com/..."
          hint="A link to a clear photo of your CIT-U ID, for the admin to check"
          required
        />
        {error && <p className="text-sm text-[#b83f45]">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="rounded-2xl bg-[#1f3a30] px-4 py-3 font-display font-black tracking-wide text-[#f4efe6] uppercase hover:bg-[#2c5143] disabled:opacity-60"
        >
          {busy ? 'Creating your account...' : 'Create account'}
        </button>
        <p className="text-center text-sm text-[#6d7660]">
          Already have one?{' '}
          <a href="#/login" className="font-semibold text-[#1f3a30] underline">
            Log in
          </a>
        </p>
      </form>
    </AuthCard>
  )
}

export default SignUp
