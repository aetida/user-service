import { describe, expect, it } from 'vitest'
import { createVerificationCode, sha256 } from '../src/lib/crypto.js'

describe('crypto helpers', () => {
  it('creates the fixed development verification code', () => {
    expect(createVerificationCode()).toBe('123456')
  })

  it('creates deterministic SHA-256 hashes', () => {
    expect(sha256('keeper')).toBe(sha256('keeper'))
    expect(sha256('keeper')).not.toBe(sha256('Keeper'))
  })
})
