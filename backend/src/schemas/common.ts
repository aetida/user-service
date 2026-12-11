import type { RequestHandler } from 'express'
import { z } from 'zod'
import { AppError } from '../lib/errors.js'

export const uuidSchema = z.uuid('Invalid identifier')

export function validate<T extends z.ZodType>(schema: T, source: 'body' | 'params' | 'query' = 'body'): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      next(new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', z.flattenError(result.error)))
      return
    }
    ;(req as unknown as Record<string, unknown>)[source] = result.data
    next()
  }
}
