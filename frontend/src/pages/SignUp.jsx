// Sign-up page: POST /api/auth/register. The new account is PENDING, so it goes
// straight to "Verify my ID" to upload a student ID for the admin to check.
import { useState } from 'react'
import { logIn } from '../currentUser.js'
import { postJson } from '../utils/api.js'
import AuthCard from '../components/account/AuthCard.jsx'
import TextField from '../components/account/TextField.jsx'

const EMPTY = {
  fullName: '',
  email: '',
  studentId: '',
  password: '',
  program: '',
  yearLevel: '',
  preferredLocation: '',
}

function SignUp() {
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function setField(name) {
    return (value) => setForm({ ...form, [name]: value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await postJson('/auth/register', {
        ...form,
        yearLevel: form.yearLevel ? Number(form.yearLevel) : null,
      })
      logIn(user.id, '#/verify')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard title="JOIN THE GUILD!" subtitle="Only CIT-U students can sign up. An admin checks your student ID next.">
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
        <TextField
          label="Student ID number"
          value={form.studentId}
          onChange={setField('studentId')}
          placeholder="22-1001-101"
          required
        />
        <TextField
          label="Password"
          type="password"
          value={form.password}
          onChange={setField('password')}
          hint="At least 8 characters"
          minLength={8}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Program" value={form.program} onChange={setField('program')} placeholder="BSIT" />
          <TextField
            label="Year level"
            type="number"
            min={1}
            max={5}
            value={form.yearLevel}
            onChange={setField('yearLevel')}
          />
        </div>
        <TextField
          label="Where you usually are"
          value={form.preferredLocation}
          onChange={setField('preferredLocation')}
          placeholder="CCS Building"
          hint="Used for the “Near me” filter on the Quest Board"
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
