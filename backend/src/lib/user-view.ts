import type { User } from '@prisma/client'

export function toPublicUser(user: User) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email ?? '',
    phone: user.phone ?? '',
    role: user.role,
    company: user.company,
    city: user.city,
    bio: user.bio,
    isVerified: user.isVerified,
    twoFactorEnabled: user.twoFactorEnabled,
    passwordChangedAt: user.passwordChangedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}
