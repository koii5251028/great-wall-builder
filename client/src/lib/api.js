// All calls to the back end go through here.
// The login token is kept in localStorage and sent with each request.
const BASE = import.meta.env.VITE_API_URL ?? '' // '' = same site (dev proxy)
const TOKEN_KEY = 'gwb-token'
const USER_KEY = 'gwb-user'

export function getSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    return token ? { token, username: localStorage.getItem(USER_KEY) } : null
  } catch {
    return null
  }
}
function setSession(s) {
  try {
    if (s) {
      localStorage.setItem(TOKEN_KEY, s.token)
      localStorage.setItem(USER_KEY, s.username)
    } else {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
  } catch {
    /* storage unavailable */
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const session = getSession()
  if (session) headers.Authorization = `Bearer ${session.token}`
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

export async function register(username, password) {
  const s = await request('/api/auth/register', { method: 'POST', body: { username, password } })
  setSession(s)
  return s
}
export async function login(username, password) {
  const s = await request('/api/auth/login', { method: 'POST', body: { username, password } })
  setSession(s)
  return s
}
export function logout() {
  setSession(null)
}

export const listBuilds = () => request('/api/builds')
export const getBuild = (id) => request(`/api/builds/${id}`)
export const saveBuild = (title, description, placements) =>
  request('/api/builds', { method: 'POST', body: { title, description, placements } })
export const deleteBuild = (id) => request(`/api/builds/${id}`, { method: 'DELETE' })
