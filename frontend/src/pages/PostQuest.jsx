// Post a Quest page (Objective 2): POST /api/quests, or PUT /api/quests/{id} to edit,
// or POST /api/quests/{id}/repost to post a finished quest again with a new deadline.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { getJson, postJson, putJson } from '../utils/api.js'
import { defaultDeadline, peso, titleCase, toInputDateTime } from '../utils/format.js'
import QuestForm from '../components/quest/QuestForm.jsx'
import TextField from '../components/account/TextField.jsx'

const EMPTY = {
  title: '',
  description: '',
  categoryId: '',
  size: 'SMALL',
  reward: '',
  location: '',
}

function PostQuest({ me, editId, repostId }) {
  const [categories, setCategories] = useState([])
  const [sizes, setSizes] = useState([])
  const [original, setOriginal] = useState(null) // the quest being edited or reposted
  const [form, setForm] = useState(() => ({ ...EMPTY, deadline: defaultDeadline() }))
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const questId = editId || repostId

  useEffect(() => {
    let ignore = false

    async function loadChoices() {
      try {
        const [categoryData, sizeData, questData] = await Promise.all([
          getJson('/categories'),
          getJson('/quest-sizes'),
          questId ? getJson('/quests/' + questId) : null,
        ])
        if (ignore) return
        setCategories(categoryData)
        setSizes(sizeData)
        if (questData) {
          setOriginal(questData)
          const category = categoryData.find((c) => c.name === questData.categoryName)
          setForm({
            title: questData.title,
            description: questData.description,
            categoryId: category ? String(category.id) : '',
            size: questData.size,
            reward: String(questData.reward),
            location: questData.location || '',
            deadline: editId ? toInputDateTime(new Date(questData.deadline)) : defaultDeadline(),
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
  }, [questId, editId])

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      let saved
      if (repostId) {
        saved = await postJson('/quests/' + repostId + '/repost', { userId: CURRENT_USER_ID, deadline: form.deadline })
      } else {
        const body = {
          ...form,
          userId: CURRENT_USER_ID,
          categoryId: Number(form.categoryId),
          reward: Number(form.reward),
        }
        saved = editId ? await putJson('/quests/' + editId, body) : await postJson('/quests', body)
      }
      window.location.hash = '#/quests/' + saved.id
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  let title = 'POST A QUEST'
  let button = 'Post quest'
  if (editId) {
    title = 'EDIT QUEST'
    button = 'Save and send for review'
  }
  if (repostId) {
    title = 'REPOST QUEST'
    button = 'Repost quest'
  }

  const size = sizes.find((s) => s.size === form.size)
  const isPending = me && me.status === 'PENDING'

  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-5 p-4 md:p-10">
      <div>
        <h1 className="font-display text-4xl font-black text-[#1f3a30]">{title}</h1>
        <p className="mt-1 text-[#6d7660]">
          {repostId
            ? 'Post this quest again with a new deadline. It goes back to an admin for approval.'
            : editId
              ? 'Changes go back to an admin for approval before the quest shows on the board again.'
              : 'Ask fellow CIT-U students for help. Pick a fair reward for the size.'}
        </p>
      </div>

      {isPending && (
        <p className="rounded-2xl bg-[#b83f45]/10 p-4 text-sm text-[#b83f45]">
          You can post once an admin checks your student ID.{' '}
          <a href="#/verify" className="font-semibold underline">Verify my ID</a>
        </p>
      )}

      {loading && <p className="text-[#7f8b6a]">Loading...</p>}

      {!loading && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl bg-[#fbf8f2] p-6">
          {repostId && original ? (
            <>
              <div className="rounded-xl bg-[#efe6d6] p-4">
                <p className="font-display text-lg font-black text-[#1f3a30] uppercase">{original.title}</p>
                <p className="text-sm text-[#6d7660]">
                  {titleCase(original.size)} · {original.categoryName} · {peso(original.reward)}
                  {original.location && ' · ' + original.location}
                </p>
              </div>
              <TextField
                label="New deadline"
                type="datetime-local"
                value={form.deadline}
                onChange={(deadline) => setForm({ ...form, deadline })}
                required
              />
              {size && (
                <p className="text-sm text-[#6d7660]">Reposting costs {size.energyToPost} ⚡ energy, like posting.</p>
              )}
            </>
          ) : (
            <QuestForm form={form} onChange={setForm} categories={categories} sizes={sizes} lockSize={Boolean(editId)} />
          )}

          {error && <p className="text-sm text-[#b83f45]">{error}</p>}
          <button
            type="submit"
            disabled={busy || isPending}
            className="rounded-2xl bg-[#1f3a30] px-4 py-3 font-display font-black tracking-wide text-[#f4efe6] uppercase hover:bg-[#2c5143] disabled:opacity-50"
          >
            {busy ? 'Saving...' : button}
          </button>
        </form>
      )}
    </main>
  )
}

export default PostQuest
