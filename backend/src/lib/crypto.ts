import { createHash, randomInt } from 'node:crypto'

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export function createVerificationCode(): string {
  return randomInt(100_000, 1_000_000).toString()
}
