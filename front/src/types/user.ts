export type UserProfile = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  company: string
  city: string
  bio: string
  isVerified: boolean
  twoFactorEnabled: boolean
  passwordChangedAt: string
  createdAt: string
  updatedAt: string
}

export type Session = {
  id: string
  userAgent: string | null
  ipAddress: string | null
  createdAt: string
  lastUsedAt: string
  current: boolean
}

export type AuthTokens = {
  accessToken: string
  refreshToken: string
  expiresIn: string
}
