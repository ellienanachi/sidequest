// Stand-in until the login page exists (Hynes's part).
// The "Viewing as" menu in the top bar saves a user id in the browser,
// and every page that needs "who am I?" imports CURRENT_USER_ID from here.
const STORAGE_KEY = 'sidequest-user-id'

// 1 = Juan Dela Cruz, a verified student, until someone picks another user.
export const CURRENT_USER_ID = Number(localStorage.getItem(STORAGE_KEY)) || 1

// Saves the new user and reloads, so every page starts again as that person.
export function switchUser(userId) {
  localStorage.setItem(STORAGE_KEY, String(userId))
  window.location.reload()
}
