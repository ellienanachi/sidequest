// Talks to the Spring Boot backend. Every page calls getJson, postJson, putJson or deleteJson
// instead of writing fetch, headers and error checks again and again.
// Vite passes /api/... on to Spring Boot (see vite.config.js).
const API_URL = '/api'

async function readResponse(res) {
  // 5xx: the server failed, or it is not running at all.
  if (res.status >= 500) {
    throw new Error('The server answered ' + res.status + '. Is Spring Boot running?')
  }
  // 204 No Content: it worked and there is nothing to read (e.g. unsaving a quest).
  if (res.status === 204) {
    return null
  }
  const data = await res.json()
  // 4xx: our request was wrong. Spring Boot says why in {"error": "..."}.
  if (!res.ok) {
    throw new Error(data.error)
  }
  return data
}

async function send(method, path, body) {
  const res = await fetch(API_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return readResponse(res)
}

export async function getJson(path) {
  const res = await fetch(API_URL + path)
  return readResponse(res)
}

export function postJson(path, body) {
  return send('POST', path, body)
}

export function putJson(path, body) {
  return send('PUT', path, body)
}

export function deleteJson(path) {
  return send('DELETE', path)
}
