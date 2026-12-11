import type { RequestHandler } from 'express'
import { AppError } from '../lib/errors.js'
import { verifyAccessToken } from '../lib/jwt.js'
import { prisma } from '../lib/prisma.js'

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const authorization = req.headers.authorization
  if (!authorization?.startsWith('Bearer ')) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required'))
    return
  }

  try {
    const payload = verifyAccessToken(authorization.slice(7))
    const session = await prisma.session.findFirst({
      where: { id: payload.sid, userId: payload.sub, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true },
    })
    if (!session) throw new AppError(401, 'SESSION_REVOKED', 'Session is no longer active')
    req.auth = { userId: payload.sub, sessionId: payload.sid }
    next()
  } catch (error) {
    next(error)
  }
}
