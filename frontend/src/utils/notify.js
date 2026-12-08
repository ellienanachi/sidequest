// POST /api/notifications: an alert for someone the backend doesn't tell by itself
// (Riley's acceptance updates only alert the adventurer, so the quest giver hears about it from here).
import { postJson } from './api.js'

export async function tellUser(userId, questId, type, message) {
  try {
    await postJson('/notifications', { userId, questId, type, message, read: false })
  } catch {
    // The action itself already worked; a missing alert isn't worth an error on screen.
  }
}
