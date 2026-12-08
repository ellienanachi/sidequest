// The backend sends ids (posterId, categoryId, questId), not names.
// These helpers fetch the names once per page load and add them to the quests the pages show.
import { getJson } from './api.js'

// Hynes's QuestService.sizeForReward: the reward decides the size, and the size the energy cost.
export const SIZES = [
  { size: 'SMALL', minReward: 30, maxReward: 100, energy: 1 },
  { size: 'MEDIUM', minReward: 101, maxReward: 350, energy: 2 },
  { size: 'LARGE', minReward: 351, maxReward: null, energy: 3 },
]

export function sizeForReward(reward) {
  const amount = Number(reward)
  if (!amount || amount < 30) return null
  return SIZES.find((s) => s.maxReward === null || amount <= s.maxReward)
}

export function energyForSize(size) {
  const found = SIZES.find((s) => s.size === size)
  return found ? found.energy : 0
}

let categoriesPromise = null
const profilePromises = {}
const questPromises = {}

// GET /api/categories, once.
export function getCategories() {
  if (!categoriesPromise) {
    categoriesPromise = getJson('/categories').catch((err) => {
      categoriesPromise = null
      throw err
    })
  }
  return categoriesPromise
}

// GET /api/profiles/{id}/public: name, program, rank and reviews. Kept for the page load.
export function getPublicProfile(userId, fresh = false) {
  if (fresh || !profilePromises[userId]) {
    profilePromises[userId] = getJson('/profiles/' + userId + '/public').catch((err) => {
      delete profilePromises[userId]
      throw err
    })
  }
  return profilePromises[userId]
}

// GET /api/quests/{id}, kept for the page load unless fresh is true.
export function getQuest(questId, fresh = false) {
  if (fresh || !questPromises[questId]) {
    questPromises[questId] = getJson('/quests/' + questId).catch((err) => {
      delete questPromises[questId]
      throw err
    })
  }
  return questPromises[questId]
}

// The name, or "Someone" when the profile can't be loaded.
export async function getName(userId) {
  try {
    return (await getPublicProfile(userId)).fullName
  } catch {
    return 'Someone'
  }
}

// Adds categoryName, posterName, posterProgram and posterYearLevel to each quest.
export async function withNames(quests) {
  const categories = await getCategories()
  const posterIds = [...new Set(quests.map((q) => q.posterId))]
  const profiles = await Promise.all(posterIds.map((id) => getPublicProfile(id).catch(() => null)))
  const byId = {}
  posterIds.forEach((id, i) => {
    byId[id] = profiles[i]
  })
  return quests.map((quest) => {
    const poster = byId[quest.posterId]
    const category = categories.find((c) => c.id === quest.categoryId)
    return {
      ...quest,
      categoryName: category ? category.name : '',
      posterName: poster ? poster.fullName : 'Someone',
      posterProgram: poster ? poster.program : null,
      posterYearLevel: poster ? poster.yearLevel : null,
    }
  })
}

export async function questWithNames(questId, fresh = false) {
  const quest = await getQuest(questId, fresh)
  const [named] = await withNames([quest])
  return named
}
