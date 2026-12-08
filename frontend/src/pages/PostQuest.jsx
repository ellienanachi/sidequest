// Post a Quest page (Objective 2): POST /api/quests, or PUT /api/quests/{id} to edit.
// Both need the login session. The reward decides the size, and the size the energy it costs.
import { useEffect, useState } from 'react'
import { getJson, postJson, putJson } from '../utils/api.js'
import { energyForSize, getCategories, sizeForReward } from '../utils/lookups.js'
import { defaultDeadline, toInputDateTime } from '../utils/format.js'
import QuestForm from '../components/quest/QuestForm.jsx'

const EMPTY = { title: '', description: '', categoryId: '', reward: '', location: '' }

function PostQuest({ me, editId, onMeChange }) {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(() => ({ ...EMPTY, deadline: defaultDeadline() }))
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadChoices() {
      try {
        const [categoryData, questData] = await Promise.all([
          getCategories(),
          editId ? getJson('/quests/' + editId) : null,
        ])
        if (ignore) return
        setCategories(categoryData)
        if (questData) {
          setForm({
            title: questData.title,
            description: questData.description,
            categoryId: String(questData.categoryId),
            reward: String(questData.reward),
            location: questData.location || '',
            deadline: toInputDateTime(new Date(questData.deadline)),
          })
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadChoices()
    return () => {
      ignore = true
    }
  }, [editId])

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = {
        categoryId: Number(form.categoryId),
        title: form.title,
        description: form.description,
        reward: Number(form.reward),
        location: form.location,
        deadline: form.deadline,
      }
      const saved = editId ? await putJson('/quests/' + editId, body) : await postJson('/quests', body)
      // Posting spent energy: update the meter in the top bar.
      if (!editId) onMeChange({ ...me, energy: me.energy - energyForSize(saved.size) })
      window.location.hash = '#/quests/' + saved.id
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const size = sizeForReward(form.reward)
  const notEnoughEnergy = !editId && me && size && me.energy < size.energy

  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-5 p-4 md:p-10">
      <div>
        <h1 className="font-display text-4xl font-black text-[#1f3a30]">{editId ? 'EDIT QUEST' : 'POST A QUEST'}</h1>
        <p className="mt-1 text-[#6d7660]">
          {editId
            ? 'You can change it while it’s waiting for approval or still open.'
            : 'Ask fellow CIT-U students for help. The reward decides the size.'}
        </p>
      </div>

      {loading && <p className="text-[#7f8b6a]">Loading...</p>}

      {!loading && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl bg-[#fbf8f2] p-6">
          <QuestForm form={form} onChange={setForm} categories={categories} isEdit={Boolean(editId)} />

          {notEnoughEnergy && (
            <p className="text-sm text-[#b83f45]">
              You have {me.energy} ⚡, and this quest needs {size.energy}. Try a smaller reward.
            </p>
          )}
          {error && <p className="text-sm text-[#b83f45]">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="rounded-2xl bg-[#1f3a30] px-4 py-3 font-display font-black tracking-wide text-[#f4efe6] uppercase hover:bg-[#2c5143] disabled:opacity-50"
          >
            {busy ? 'Saving...' : editId ? 'Save changes' : 'Post quest'}
          </button>
        </form>
      )}
    </main>
  )
}

export default PostQuest
