// Who is logged in. POST /api/accounts/login starts a session on the backend (a cookie)
// and returns the account; we keep that account in the browser too, so every page knows
// "who am I?" without asking again. CURRENT_USER_ID is the id other endpoints need.
const STORAGE_KEY = 'sidequest-user'

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null
  } catch {
    return null
  }
}

// The account from the login answer: id, email, fullName, role, status, tier, energy, preferredLocation.
// null when nobody is logged in: App then shows the login page.
export const CURRENT_USER = readSaved()
export const CURRENT_USER_ID = CURRENT_USER ? CURRENT_USER.id : null

// Saves the account and reloads, so every page starts again as that person.
export function logIn(user, nextPage = '#/') {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  window.location.hash = nextPage
  window.location.reload()
}

// Keeps the saved account up to date (e.g. energy after posting a quest).
export function saveUser(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

// Back to the login page without telling the backend (it already forgot us).
export function forgetLogin() {
  if (!localStorage.getItem(STORAGE_KEY)) return
  localStorage.removeItem(STORAGE_KEY)
  window.location.hash = '#/login'
  window.location.reload()
}

// The Log out button: ends the backend session too.
export async function logOut() {
  try {
    await fetch('/api/accounts/logout', { method: 'POST', credentials: 'same-origin' })
  } catch {
    // Server down: still log out here.
  }
  forgetLogin()
}
