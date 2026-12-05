// Saved page (Objective 3): quests you saved for later, and the categories you follow.
// Following a category sends you an alert whenever an admin approves a new quest in it.
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { deleteJson, getJson, postJson } from '../utils/api.js'
import QuestCard from '../components/QuestCard.jsx'

function SavedQuests() {
  const [saved, setSaved] = useState([])
  const [categories, setCategories] = useState([])
  const [followed, setFollowed] = useState([]) // category ids
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadSaved() {
      try {
        const [savedData, categoryData, followData] = await Promise.all([
          getJson('/saved-quests?userId=' + CURRENT_USER_ID),
          getJson('/categories'),
          getJson('/category-follows?userId=' + CURRENT_USER_ID),
        ])
        if (!ignore) {
          setSaved(savedData)
          setCategories(categoryData)
          setFollowed(followData.map((category) => category.id))
        }
      } catch (err) {
        if (!ignore) setError(err.message)
      }
      if (!ignore) setLoading(false)
    }

    loadSaved()
    return () => {
      ignore = true
    }
  }, [])

  async function handleUnsave(questId) {
    await deleteJson('/saved-quests?userId=' + CURRENT_USER_ID + '&questId=' + questId)
    setSaved(saved.filter((quest) => quest.id !== questId))
  }

  async function handleToggleFollow(categoryId) {
    try {
      if (followed.includes(categoryId)) {
        await deleteJson('/category-follows?userId=' + CURRENT_USER_ID + '&categoryId=' + categoryId)
        setFollowed(followed.filter((id) => id !== categoryId))
      } else {
        await postJson('/category-follows', { userId: CURRENT_USER_ID, categoryId })
        setFollowed([...followed, categoryId])
      }
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 md:px-10">
      <h1 className="font-display text-4xl font-black text-[#1f3a30]">SAVED</h1>

      <section className="mt-6 rounded-2xl bg-[#fbf8f2] p-5">
        <h2 className="font-display text-lg font-black text-[#1f3a30]">QUEST ALERTS</h2>
        <p className="mb-3 text-sm text-[#6d7660]">Follow a category to get an alert when a new quest in it goes up.</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const isFollowed = followed.includes(category.id)
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleToggleFollow(category.id)}
                className={
                  isFollowed
                    ? 'rounded-full bg-[#1f3a30] px-4 py-1.5 text-sm font-semibold text-[#f4efe6]'
                    : 'rounded-full border border-[#c8b48a] px-4 py-1.5 text-sm font-semibold text-[#1f3a30] hover:bg-[#efe6d6]'
                }
              >
                {isFollowed ? '✓ ' : '+ '}
                {category.name}
              </button>
            )
          })}
        </div>
      </section>

      <h2 className="mt-8 mb-4 font-display text-2xl font-black text-[#1f3a30]">SAVED QUESTS</h2>
      {loading && <p className="text-[#7f8b6a]">Loading...</p>}
      {error && <p className="text-[#b83f45]">{error}</p>}
      {!loading && !error && saved.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">
          Nothing saved yet. Tap “Save for later” on a quest to keep it here.
        </p>
      )}
      {!loading && saved.length > 0 && (
        <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2">
          {saved.map((quest) => (
            <div key={quest.id}>
              <QuestCard quest={quest} />
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-[#7f8b6a]">{quest.status === 'OPEN' ? 'Still open' : 'No longer open'}</span>
                <button type="button" onClick={() => handleUnsave(quest.id)} className="text-[#b83f45] hover:underline">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}

export default SavedQuests
