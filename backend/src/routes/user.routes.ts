import { Router } from 'express'
import { z } from 'zod'
import * as controller from '../controllers/user.controller.js'
import { asyncHandler } from '../lib/async-handler.js'
import { requireAuth } from '../middleware/auth.js'
import { uuidSchema, validate } from '../schemas/common.js'
import { changePasswordSchema, twoFactorSchema, updateProfileSchema } from '../schemas/user.schemas.js'

export const userRouter = Router()
userRouter.use(requireAuth)

userRouter.get('/me', asyncHandler(controller.getMe))
userRouter.patch('/me', validate(updateProfileSchema), asyncHandler(controller.updateMe))
userRouter.patch('/me/password', validate(changePasswordSchema), asyncHandler(controller.changePassword))
userRouter.patch('/me/two-factor', validate(twoFactorSchema), asyncHandler(controller.setTwoFactor))
userRouter.get('/me/sessions', asyncHandler(controller.listSessions))
userRouter.delete('/me/sessions/others', asyncHandler(controller.revokeOtherSessions))
userRouter.delete('/me/sessions/:id', validate(z.object({ id: uuidSchema }), 'params'), asyncHandler(controller.revokeSession))
