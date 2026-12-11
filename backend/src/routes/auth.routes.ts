import { Router } from 'express'
import * as controller from '../controllers/auth.controller.js'
import { asyncHandler } from '../lib/async-handler.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../schemas/common.js'
import { loginSchema, refreshSchema, registerSchema, resendSchema, verifySchema } from '../schemas/auth.schemas.js'

export const authRouter = Router()

authRouter.post('/register', validate(registerSchema), asyncHandler(controller.register))
authRouter.post('/verify', validate(verifySchema), asyncHandler(controller.verify))
authRouter.post('/resend-code', validate(resendSchema), asyncHandler(controller.resend))
authRouter.post('/login', validate(loginSchema), asyncHandler(controller.login))
authRouter.post('/refresh', validate(refreshSchema), asyncHandler(controller.refresh))
authRouter.post('/logout', requireAuth, asyncHandler(controller.logout))
