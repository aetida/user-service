import { Prisma } from '@prisma/client'
import argon2 from 'argon2'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { toPublicUser } from '../lib/user-view.js'

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found')
  return toPublicUser(user)
}

export async function updateProfile(userId: string, input: Record<string, unknown>) {
  const user = await prisma.user.update({ where: { id: userId }, data: input as Prisma.UserUpdateInput })
  return toPublicUser(user)
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string, currentSessionId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || !(await argon2.verify(user.passwordHash, currentPassword))) throw new AppError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect')
  const now = new Date()
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash: await argon2.hash(newPassword, { type: argon2.argon2id }), passwordChangedAt: now } }),
    prisma.session.updateMany({ where: { userId, id: { not: currentSessionId }, revokedAt: null }, data: { revokedAt: now } }),
  ])
}

export async function setTwoFactor(userId: string, enabled: boolean) {
  const user = await prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: enabled } })
  return toPublicUser(user)
}

export async function listSessions(userId: string, currentSessionId: string) {
  const sessions = await prisma.session.findMany({ where: { userId, revokedAt: null, expiresAt: { gt: new Date() } }, orderBy: { lastUsedAt: 'desc' } })
  return sessions.map((session) => ({
    id: session.id,
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
    createdAt: session.createdAt,
    lastUsedAt: session.lastUsedAt,
    current: session.id === currentSessionId,
  }))
}

export async function revokeSession(userId: string, sessionId: string, currentSessionId: string) {
  if (sessionId === currentSessionId) throw new AppError(400, 'CURRENT_SESSION', 'Use logout to close the current session')
  const result = await prisma.session.updateMany({ where: { id: sessionId, userId, revokedAt: null }, data: { revokedAt: new Date() } })
  if (!result.count) throw new AppError(404, 'SESSION_NOT_FOUND', 'Session not found')
}

export async function revokeOtherSessions(userId: string, currentSessionId: string) {
  await prisma.session.updateMany({ where: { userId, id: { not: currentSessionId }, revokedAt: null }, data: { revokedAt: new Date() } })
}
