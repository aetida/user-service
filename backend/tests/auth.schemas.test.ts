import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema, verifySchema } from '../src/schemas/auth.schemas.js'

describe('auth schemas', () => {
  it('normalizes an email registration', () => {
    const result = registerSchema.parse({
      firstName: 'Alexey',
      lastName: 'Morozov',
      contact: 'ALEXEY@KEEPER.RU',
      password: 'Keeper123',
    })
    expect(result.email).toBe('alexey@keeper.ru')
    expect(result.phone).toBeNull()
  })

  it('normalizes a phone registration', () => {
    const result = registerSchema.parse({
      firstName: 'Alexey',
      lastName: 'Morozov',
      contact: '+7 (999) 123-45-67',
      password: 'Keeper123',
    })
    expect(result.phone).toBe('+79991234567')
    expect(result.email).toBeNull()
  })

  it('rejects weak passwords and malformed codes', () => {
    expect(registerSchema.safeParse({ firstName: 'Alexey', lastName: 'Morozov', contact: 'alexey@keeper.ru', password: 'password' }).success).toBe(false)
    expect(verifySchema.safeParse({ contact: 'alexey@keeper.ru', code: '12345' }).success).toBe(false)
  })

  it('normalizes login email', () => {
    expect(loginSchema.parse({ email: 'ALEXEY@KEEPER.RU', password: 'secret' }).email).toBe('alexey@keeper.ru')
  })
})
