// Who is logged in. The login and sign-up pages save the account's id in the browser,
// and every page that needs "who am I?" imports CURRENT_USER_ID from here.
// TODO: a real session or token once Spring Security is added (the id alone is not secure).
const STORAGE_KEY = 'sidequest-user-id'

// null when nobody is logged in: App then shows the login page.
export const CURRENT_USER_ID = Number(localStorage.getItem(STORAGE_KEY)) || null

// Saves the account and reloads, so every page starts again as that person.
export function logIn(userId, nextPage = '#/') {
  localStorage.setItem(STORAGE_KEY, String(userId))
  window.location.hash = nextPage
  window.location.reload()
}

export function logOut() {
  localStorage.removeItem(STORAGE_KEY)
  window.location.hash = '#/login'
  window.location.reload()
}
