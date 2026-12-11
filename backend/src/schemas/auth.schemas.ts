import { z } from 'zod'

const password = z.string()
  .min(8, 'Password must contain at least 8 characters')
  .max(128)
  .regex(/[A-ZА-Я]/u, 'Password must contain an uppercase letter')
  .regex(/\d/, 'Password must contain a digit')

const phone = z.string().regex(/^\+?[\d\s()-]{10,32}$/, 'Invalid phone number')

export const registerSchema = z.object({
  firstName: z.string().trim().min(2).max(100),
  lastName: z.string().trim().min(2).max(100),
  contact: z.string().trim().min(1),
  password,
}).transform((value, context) => {
  const normalized = value.contact.toLowerCase()
  const emailResult = z.email().safeParse(normalized)
  const phoneResult = phone.safeParse(value.contact)
  if (!emailResult.success && !phoneResult.success) {
    context.addIssue({ code: 'custom', path: ['contact'], message: 'Contact must be a valid email address or phone number' })
    return z.NEVER
  }
  return {
    firstName: value.firstName,
    lastName: value.lastName,
    password: value.password,
    email: emailResult.success ? normalized : null,
    phone: phoneResult.success ? value.contact.replace(/[\s()-]/g, '') : null,
  }
})

export const loginSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
})

export const verifySchema = z.object({
  contact: z.string().trim().min(1),
  code: z.string().regex(/^\d{6}$/),
})

export const resendSchema = z.object({ contact: z.string().trim().min(1) })
export const refreshSchema = z.object({ refreshToken: z.string().min(1) })
