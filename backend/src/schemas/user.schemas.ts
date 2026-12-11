import { z } from 'zod'

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(2).max(100),
  lastName: z.string().trim().min(2).max(100),
  email: z.email().transform((value) => value.toLowerCase()),
  phone: z.string().regex(/^\+?[\d\s()-]{10,32}$/).transform((value) => value.replace(/[\s()-]/g, '')),
  role: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(160),
  city: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(240),
}).partial()

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128).regex(/[A-ZА-Я]/u).regex(/\d/),
}).refine((value) => value.currentPassword !== value.newPassword, {
  path: ['newPassword'],
  message: 'New password must differ from current password',
})

export const twoFactorSchema = z.object({ enabled: z.boolean() })
