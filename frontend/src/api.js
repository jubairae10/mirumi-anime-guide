const TOKEN_KEY = 'mirumi_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getToken()
  if (token) headers.set('Authorization', `Token ${token}`)

  const response = await fetch(path, { ...options, headers })
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.detail || 'Request failed')
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}

export const animeApi = {
  trending: (limit = 20) => api(`/api/anime/trending/?limit=${limit}`),
  topRated: (limit = 20) => api(`/api/anime/top-rated/?limit=${limit}`),
  moods: () => api('/api/anime/moods/'),
  mood: (key, limit = 20) => api(`/api/anime/mood/${encodeURIComponent(key)}/?limit=${limit}`),
  detail: (id) => api(`/api/anime/${encodeURIComponent(id)}/`),
  search: ({ q = '', category = '', sort = '-userCount', offset = 0, limit = 20 } = {}) => {
    const params = new URLSearchParams({ q, category, sort, offset: String(offset), limit: String(limit) })
    return api(`/api/anime/?${params}`)
  }
}

export const authApi = {
  login: (body) => api('/api/auth/login/', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => api('/api/auth/register/', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/api/auth/me/'),
  logout: () => api('/api/auth/logout/', { method: 'POST' })
}

export const libraryApi = {
  list: () => api('/api/library/'),
  stats: () => api('/api/library/stats/'),
  upsert: (body) => api('/api/library/upsert/', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => api(`/api/library/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => api(`/api/library/${id}/`, { method: 'DELETE' })
}

export const guideApi = {
  chat: (body) => api('/api/guide/chat/', { method: 'POST', body: JSON.stringify(body) }),
  threads: () => api('/api/guide/threads/')
}
