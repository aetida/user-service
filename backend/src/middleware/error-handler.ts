import { Prisma } from '@prisma/client'
import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError, flattenError } from 'zod'
import { env } from '../config/env.js'
import { AppError } from '../lib/errors.js'

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`))
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Request validation failed', details: flattenError(error) } })
    return
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    res.status(409).json({ error: { code: 'CONFLICT', message: 'A record with these values already exists' } })
    return
  }

  const statusCode = error instanceof AppError
    ? error.statusCode
    : typeof error === 'object' && error && 'statusCode' in error && typeof error.statusCode === 'number'
      ? error.statusCode
      : 500
  const code = error instanceof AppError
    ? error.code
    : typeof error === 'object' && error && 'code' in error && typeof error.code === 'string'
      ? error.code
      : 'INTERNAL_SERVER_ERROR'
  const message = error instanceof Error ? error.message : 'Unexpected server error'
  const details = error instanceof AppError ? error.details : undefined

  if (statusCode >= 500) console.error(error)
  res.status(statusCode).json({
    error: {
      code,
      message: statusCode >= 500 && env.NODE_ENV === 'production' ? 'Internal server error' : message,
      ...(details ? { details } : {}),
    },
  })
}
