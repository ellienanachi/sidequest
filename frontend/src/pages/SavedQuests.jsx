// Saved page (Objective 3): quests you saved for later, the categories you follow,
// and the open quests in those categories.
//   GET/POST /api/saved-quests, DELETE /api/saved-quests/{id}
//   GET/POST /api/category-follows, DELETE /api/category-follows/{id}
import { useEffect, useState } from 'react'
import { CURRENT_USER_ID } from '../currentUser.js'
import { deleteJson, getJson, postJson } from '../utils/api.js'
import { getCategories, getQuest, withNames } from '../utils/lookups.js'
import QuestCard from '../components/QuestCard.jsx'

const GRID = 'grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2'

function SavedQuests() {
  const [saved, setSaved] = useState([]) // [{ savedId, quest }]
  const [categories, setCategories] = useState([])
  const [follows, setFollows] = useState([]) // [{ id, categoryId }]
  const [openQuests, setOpenQuests] = useState([]) // every open quest, for "New in categories you follow"
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadSaved() {
      try {
        const [savedRows, categoryData, followData, allQuests] = await Promise.all([
          getJson('/saved-quests/user/' + CURRENT_USER_ID),
          getCategories(),
          getJson('/category-follows/user/' + CURRENT_USER_ID),
          getJson('/quests'),
        ])
        // A saved quest that was deleted since is left out.
        const quests = await Promise.all(savedRows.map((row) => getQuest(row.questId).catch(() => null)))
        const named = await withNames(quests.filter(Boolean))
        const open = await withNames(allQuests.filter((q) => q.status === 'OPEN' && q.posterId !== CURRENT_USER_ID))
        if (!ignore) {
          setSaved(
            savedRows
              .map((row) => ({ savedId: row.id, quest: named.find((q) => q.id === row.questId) }))
              .filter((row) => row.quest)
          )
          setCategories(categoryData)
          setFollows(followData)
          setOpenQuests(open)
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

  async function handleUnsave(savedId) {
    try {
      await deleteJson('/saved-quests/' + savedId)
      setSaved(saved.filter((row) => row.savedId !== savedId))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleToggleFollow(categoryId) {
    try {
      const follow = follows.find((f) => f.categoryId === categoryId)
      if (follow) {
        await deleteJson('/category-follows/' + follow.id)
        setFollows(follows.filter((f) => f.id !== follow.id))
      } else {
        const created = await postJson('/category-follows', { userId: CURRENT_USER_ID, categoryId })
        setFollows([...follows, created])
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const followedIds = follows.map((f) => f.categoryId)
  const fromFollowed = openQuests.filter((q) => followedIds.includes(q.categoryId)).slice(0, 6)

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 md:px-10">
      <h1 className="font-display text-4xl font-black text-[#1f3a30]">SAVED</h1>

      <section className="mt-6 rounded-2xl bg-[#fbf8f2] p-5">
        <h2 className="font-display text-lg font-black text-[#1f3a30]">CATEGORIES YOU FOLLOW</h2>
        <p className="mb-3 text-sm text-[#6d7660]">Follow a category to see its open quests here.</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const isFollowed = followedIds.includes(category.id)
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

      {error && <p className="mt-4 text-[#b83f45]">{error}</p>}

      {!loading && followedIds.length > 0 && (
        <>
          <h2 className="mt-8 mb-4 font-display text-2xl font-black text-[#1f3a30]">OPEN IN YOUR CATEGORIES</h2>
          {fromFollowed.length === 0 ? (
            <p className="text-[#7f8b6a]">No open quests in those categories right now.</p>
          ) : (
            <div className={GRID}>
              {fromFollowed.map((quest) => (
                <QuestCard key={quest.id} quest={quest} />
              ))}
            </div>
          )}
        </>
      )}

      <h2 className="mt-8 mb-4 font-display text-2xl font-black text-[#1f3a30]">SAVED QUESTS</h2>
      {loading && <p className="text-[#7f8b6a]">Loading...</p>}
      {!loading && saved.length === 0 && (
        <p className="rounded-2xl border-2 border-dashed border-[#c8b48a] p-10 text-center text-[#7f8b6a]">
          Nothing saved yet. Tap “Save for later” on a quest to keep it here.
        </p>
      )}
      {!loading && saved.length > 0 && (
        <div className={GRID}>
          {saved.map(({ savedId, quest }) => (
            <div key={savedId}>
              <QuestCard quest={quest} />
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-[#7f8b6a]">{quest.status === 'OPEN' ? 'Still open' : 'No longer open'}</span>
                <button type="button" onClick={() => handleUnsave(savedId)} className="text-[#b83f45] hover:underline">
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
