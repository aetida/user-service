import { randomUUID } from 'node:crypto'
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AppError } from './errors.js'

export type AccessTokenPayload = JwtPayload & {
  sub: string
  sid: string
  type: 'access'
}

export type RefreshTokenPayload = JwtPayload & {
  sub: string
  sid: string
  type: 'refresh'
}

export function signAccessToken(userId: string, sessionId: string): string {
  return jwt.sign(
    { sid: sessionId, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { subject: userId, expiresIn: env.ACCESS_TOKEN_TTL as SignOptions['expiresIn'] },
  )
}

export function signRefreshToken(userId: string, sessionId: string): string {
  return jwt.sign(
    { sid: sessionId, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { subject: userId, jwtid: randomUUID(), expiresIn: `${env.REFRESH_TOKEN_DAYS}d` as SignOptions['expiresIn'] },
  )
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET)
    if (typeof payload === 'string' || payload.type !== 'access' || !payload.sub || typeof payload.sid !== 'string') throw new Error()
    return payload as AccessTokenPayload
  } catch {
    throw new AppError(401, 'INVALID_ACCESS_TOKEN', 'Access token is invalid or expired')
  }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET)
    if (typeof payload === 'string' || payload.type !== 'refresh' || !payload.sub || typeof payload.sid !== 'string') throw new Error()
    return payload as RefreshTokenPayload
  } catch {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired')
  }
}
