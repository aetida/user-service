import type { AuthTokens, Session, UserProfile } from '../types/user'

const API_URL = import.meta.env.VITE_API_URL ?? '/api'
const REFRESH_TOKEN_KEY = 'keeper-refresh-token'

type ApiErrorBody = {
  error?: {
    code?: string
    message?: string
    details?: unknown
  }
}

export class ApiError extends Error {
  status: number
  code: string
  details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

let accessToken: string | null = null
let refreshPromise: Promise<void> | null = null

function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

function storeTokens(tokens: AuthTokens) {
  accessToken = tokens.accessToken
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken)
}

export function hasRefreshToken() {
  return Boolean(getRefreshToken())
}

export function clearTokens() {
  accessToken = null
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T

  const body = await response.json().catch(() => ({})) as T & ApiErrorBody
  if (!response.ok) {
    throw new ApiError(
      response.status,
      body.error?.code ?? 'REQUEST_FAILED',
      body.error?.message ?? 'Не удалось выполнить запрос',
      body.error?.details,
    )
  }
  return body
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required')

  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
  const tokens = await parseResponse<AuthTokens>(response)
  storeTokens(tokens)
}

async function ensureAccessToken() {
  if (accessToken) return
  refreshPromise ??= refreshAccessToken().finally(() => { refreshPromise = null })
  await refreshPromise
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  auth?: boolean
  retry?: boolean
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, auth = false, retry = true, headers, ...init } = options
  if (auth) await ensureAccessToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(auth && accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (auth && response.status === 401 && retry && getRefreshToken()) {
    accessToken = null
    try {
      await ensureAccessToken()
      return request<T>(path, { ...options, retry: false })
    } catch (error) {
      clearTokens()
      throw error
    }
  }

  return parseResponse<T>(response)
}

export const api = {
  async register(input: { firstName: string; lastName: string; contact: string; password: string }) {
    return request<{ user: UserProfile; verificationCode?: string }>('/auth/register', { method: 'POST', body: input })
  },

  async verify(contact: string, code: string) {
    const result = await request<{ user: UserProfile } & AuthTokens>('/auth/verify', { method: 'POST', body: { contact, code } })
    storeTokens(result)
    return result.user
  },

  resendCode(contact: string) {
    return request<{ message: string; verificationCode?: string }>('/auth/resend-code', { method: 'POST', body: { contact } })
  },

  async login(email: string, password: string) {
    const result = await request<{ user: UserProfile } & AuthTokens>('/auth/login', { method: 'POST', body: { email, password } })
    storeTokens(result)
    return result.user
  },

  async logout() {
    try {
      if (getRefreshToken()) await request<void>('/auth/logout', { method: 'POST', auth: true })
    } finally {
      clearTokens()
    }
  },

  getProfile() {
    return request<{ user: UserProfile }>('/users/me', { auth: true })
  },

  updateProfile(updates: Partial<UserProfile>) {
    return request<{ user: UserProfile }>('/users/me', { method: 'PATCH', auth: true, body: updates })
  },

  changePassword(currentPassword: string, newPassword: string) {
    return request<void>('/users/me/password', { method: 'PATCH', auth: true, body: { currentPassword, newPassword } })
  },

  setTwoFactor(enabled: boolean) {
    return request<{ user: UserProfile }>('/users/me/two-factor', { method: 'PATCH', auth: true, body: { enabled } })
  },

  async listSessions() {
    const result = await request<{ sessions: Session[] }>('/users/me/sessions', { auth: true })
    return result.sessions
  },

  revokeSession(id: string) {
    return request<void>(`/users/me/sessions/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true })
  },

  revokeOtherSessions() {
    return request<void>('/users/me/sessions/others', { method: 'DELETE', auth: true })
  },
}

export function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    const messages: Record<string, string> = {
      CONTACT_ALREADY_EXISTS: 'Аккаунт с таким контактом уже существует',
      INVALID_CODE: 'Неверный или просроченный код подтверждения',
      ALREADY_VERIFIED: 'Контакт уже подтверждён',
      TOO_MANY_REQUESTS: 'Подождите минуту перед повторной отправкой кода',
      INVALID_CREDENTIALS: 'Неверная почта или пароль',
      CONTACT_NOT_VERIFIED: 'Сначала подтвердите контакт',
      INVALID_CURRENT_PASSWORD: 'Текущий пароль указан неверно',
      CONFLICT: 'Эти данные уже используются другим аккаунтом',
      SESSION_REVOKED: 'Сеанс завершён. Войдите снова',
      INVALID_REFRESH_TOKEN: 'Сеанс истёк. Войдите снова',
      UNAUTHORIZED: 'Необходимо войти в аккаунт',
    }
    return messages[error.code] ?? error.message
  }
  return 'Сервис временно недоступен. Попробуйте ещё раз'
}
