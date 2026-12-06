// Client HTTP commun : ajoute le token, lit le JSON, transforme les erreurs.
// PROVISOIRE (Dev 3) : la session est gardée dans localStorage en attendant
// le contexte d'auth du Dev 1. Quand il existe, brancher getToken() dessus.

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

export class ApiError extends Error {
  constructor(status, data) {
    super(errorMessage(status, data))
    this.status = status
    this.data = data
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event('session-change'))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  window.dispatchEvent(new Event('session-change'))
}

export async function apiFetch(path, { method = 'GET', body } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json() : await res.text()

  if (res.status === 401 && token) clearSession()
  if (!res.ok) throw new ApiError(res.status, data)
  return res.status === 204 ? null : data
}

const STATUS_MESSAGES = {
  400: 'Requête invalide.',
  401: 'Tu dois être connecté.',
  403: "Tu n'as pas les droits pour faire ça.",
  404: 'Élément introuvable.',
  409: 'Conflit avec les données existantes.',
  422: 'Données invalides.',
}

// Le back renvoie soit un simple code HTTP, soit { champ: ["message", ...] }.
function errorMessage(status, data) {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const messages = Object.values(data).flat().filter((m) => typeof m === 'string')
    if (messages.length > 0) return messages.join(' ')
  }
  if (Array.isArray(data) && data.length > 0) return data.join(' ')
  return STATUS_MESSAGES[status] ?? 'Erreur serveur, réessaie plus tard.'
}
