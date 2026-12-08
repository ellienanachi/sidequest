// Talks to the Spring Boot backend. Every page calls getJson, postJson, putJson, patchJson or deleteJson
// instead of writing fetch, headers and error checks again and again.
// Vite passes /api/... on to Spring Boot (see vite.config.js), so the login cookie
// (the backend's session) goes along with every request.
import { forgetLogin } from '../currentUser.js'

const API_URL = '/api'

async function readResponse(res) {
  // 204 No Content: it worked and there is nothing to read (e.g. unsaving a quest).
  if (res.status === 204) {
    return null
  }
  let data
  try {
    data = await res.json()
  } catch {
    // No JSON at all: Vite couldn't reach Spring Boot.
    throw new Error('The server answered ' + res.status + '. Is Spring Boot running?')
  }
  // 4xx/5xx: Spring Boot says why in {"error": "..."}.
  if (!res.ok) {
    const message = data.error || 'The server answered ' + res.status
    // The backend forgot our login (it restarted): log in again.
    if (message === 'Login is required') forgetLogin()
    throw new Error(message)
  }
  return data
}

async function send(method, path, body) {
  const res = await fetch(API_URL + path, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return readResponse(res)
}

export async function getJson(path) {
  const res = await fetch(API_URL + path, { credentials: 'same-origin' })
  return readResponse(res)
}

export function postJson(path, body) {
  return send('POST', path, body)
}

export function putJson(path, body) {
  return send('PUT', path, body)
}

export function patchJson(path, body) {
  return send('PATCH', path, body)
}

export function deleteJson(path) {
  return send('DELETE', path)
}
