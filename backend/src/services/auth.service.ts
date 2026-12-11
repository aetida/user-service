import { randomUUID } from 'node:crypto'
import argon2 from 'argon2'
import type { Request } from 'express'
import { env } from '../config/env.js'
import { createVerificationCode, sha256 } from '../lib/crypto.js'
import { AppError } from '../lib/errors.js'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt.js'
import { prisma } from '../lib/prisma.js'
import { toPublicUser } from '../lib/user-view.js'

type ClientData = Pick<Request, 'ip' | 'headers'>

function normalizeContact(contact: string): { email?: string; phone?: string } {
  return contact.includes('@')
    ? { email: contact.trim().toLowerCase() }
    : { phone: contact.replace(/[\s()-]/g, '') }
}

function clientFields(req: ClientData) {
  return { ipAddress: req.ip, userAgent: req.headers['user-agent'] }
}

async function issueTokens(userId: string, req: ClientData) {
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86_400_000)
  const session = await prisma.session.create({
    data: { userId, refreshTokenHash: `pending-${randomUUID()}`, expiresAt, ...clientFields(req) },
  })
  const refreshToken = signRefreshToken(userId, session.id)
  await prisma.session.update({ where: { id: session.id }, data: { refreshTokenHash: sha256(refreshToken) } })
  return { accessToken: signAccessToken(userId, session.id), refreshToken, expiresIn: env.ACCESS_TOKEN_TTL }
}

export async function register(input: { firstName: string; lastName: string; password: string; email: string | null; phone: string | null }) {
  const existing = input.email
    ? await prisma.user.findUnique({ where: { email: input.email } })
    : await prisma.user.findUnique({ where: { phone: input.phone! } })
  if (existing) throw new AppError(409, 'CONTACT_ALREADY_EXISTS', 'An account with this contact already exists')

  const code = createVerificationCode()
  const user = await prisma.user.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      passwordHash: await argon2.hash(input.password, { type: argon2.argon2id }),
      verificationCodes: { create: { codeHash: sha256(code), expiresAt: new Date(Date.now() + 10 * 60_000) } },
    },
  })
  return { user: toPublicUser(user), ...(env.NODE_ENV !== 'production' ? { verificationCode: code } : {}) }
}

export async function verifyContact(contact: string, code: string, req: ClientData) {
  const user = await prisma.user.findFirst({ where: normalizeContact(contact) })
  if (!user) throw new AppError(400, 'INVALID_CODE', 'Verification code is invalid or expired')
  if (user.isVerified) throw new AppError(409, 'ALREADY_VERIFIED', 'Contact is already verified')

  const verification = await prisma.verificationCode.findFirst({
    where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  })
  if (!verification || verification.codeHash !== sha256(code)) throw new AppError(400, 'INVALID_CODE', 'Verification code is invalid or expired')

  const verified = await prisma.$transaction(async (tx) => {
    await tx.verificationCode.update({ where: { id: verification.id }, data: { usedAt: new Date() } })
    return tx.user.update({ where: { id: user.id }, data: { isVerified: true } })
  })
  return { user: toPublicUser(verified), ...(await issueTokens(user.id, req)) }
}

export async function resendCode(contact: string) {
  const user = await prisma.user.findFirst({ where: normalizeContact(contact) })
  if (!user) return {}
  if (user.isVerified) throw new AppError(409, 'ALREADY_VERIFIED', 'Contact is already verified')

  const latest = await prisma.verificationCode.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } })
  if (latest && Date.now() - latest.createdAt.getTime() < 60_000) throw new AppError(429, 'TOO_MANY_REQUESTS', 'Wait one minute before requesting another code')
  const code = createVerificationCode()
  await prisma.verificationCode.create({ data: { userId: user.id, codeHash: sha256(code), expiresAt: new Date(Date.now() + 10 * 60_000) } })
  return env.NODE_ENV !== 'production' ? { verificationCode: code } : {}
}

export async function login(email: string, password: string, req: ClientData) {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !(await argon2.verify(user.passwordHash, password))) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password')
  if (!user.isVerified) throw new AppError(403, 'CONTACT_NOT_VERIFIED', 'Verify your contact before signing in')
  return { user: toPublicUser(user), ...(await issueTokens(user.id, req)) }
}

export async function refresh(rawToken: string, req: ClientData) {
  const payload = verifyRefreshToken(rawToken)
  const session = await prisma.session.findUnique({ where: { id: payload.sid } })
  if (!session || session.userId !== payload.sub || session.revokedAt || session.expiresAt <= new Date() || session.refreshTokenHash !== sha256(rawToken)) {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired')
  }

  const nextToken = signRefreshToken(payload.sub, session.id)
  await prisma.session.update({
    where: { id: session.id },
    data: { refreshTokenHash: sha256(nextToken), lastUsedAt: new Date(), ...clientFields(req) },
  })
  return { accessToken: signAccessToken(payload.sub, session.id), refreshToken: nextToken, expiresIn: env.ACCESS_TOKEN_TTL }
}

export async function logout(sessionId: string) {
  await prisma.session.updateMany({ where: { id: sessionId, revokedAt: null }, data: { revokedAt: new Date() } })
}
