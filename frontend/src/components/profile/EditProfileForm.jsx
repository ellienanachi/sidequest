// EditProfileForm: change your name, program, year level and usual location (PUT /api/users/{id}).
import { useState } from 'react'
import TextField from '../account/TextField.jsx'

function EditProfileForm({ profile, onSave, onCancel }) {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    program: profile.program || '',
    yearLevel: profile.yearLevel ? String(profile.yearLevel) : '',
    preferredLocation: profile.preferredLocation || '',
  })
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
      await onSave({ ...form, yearLevel: form.yearLevel ? Number(form.yearLevel) : null })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl bg-[#fbf8f2] p-6">
      <h2 className="font-display text-xl font-black text-[#1f3a30]">EDIT PROFILE</h2>
      <TextField label="Full name" value={form.fullName} onChange={setField('fullName')} required />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Program" value={form.program} onChange={setField('program')} placeholder="BSIT" />
        <TextField label="Year level" type="number" min={1} max={5} value={form.yearLevel} onChange={setField('yearLevel')} />
      </div>
      <TextField
        label="Where you usually are"
        value={form.preferredLocation}
        onChange={setField('preferredLocation')}
        hint="Used for the “Near me” filter on the Quest Board"
      />
      {error && <p className="text-sm text-[#b83f45]">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm hover:bg-[#efe6d6]">
          Cancel
        </button>
        <button type="submit" disabled={busy} className="rounded-full bg-[#1f3a30] px-5 py-2 text-sm font-semibold text-[#f4efe6] disabled:opacity-50">
          {busy ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  )
}

export default EditProfileForm
