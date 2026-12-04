// Talks to the Spring Boot backend. Every page calls getJson or postJson
// instead of writing fetch, headers and error checks again and again.
// Vite passes /api/... on to Spring Boot (see vite.config.js).
const API_URL = '/api'

async function readResponse(res) {
  // 5xx: the server failed, or it is not running at all.
  if (res.status >= 500) {
    throw new Error('The server answered ' + res.status + '. Is Spring Boot running?')
  }
  const data = await res.json()
  // 4xx: our request was wrong. Spring Boot says why in {"error": "..."}.
  if (!res.ok) {
    throw new Error(data.error)
  }
  return data
}

export async function getJson(path) {
  const res = await fetch(API_URL + path)
  return readResponse(res)
}

export async function postJson(path, body) {
  const res = await fetch(API_URL + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return readResponse(res)
}
