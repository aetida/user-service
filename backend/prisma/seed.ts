import { PrismaClient } from '@prisma/client'
import argon2 from 'argon2'

const prisma = new PrismaClient()

async function main() {
  await prisma.user.upsert({
    where: { email: 'alexey@keeper.ru' },
    update: {},
    create: {
      firstName: 'Алексей',
      lastName: 'Морозов',
      email: 'alexey@keeper.ru',
      phone: '+79991234567',
      passwordHash: await argon2.hash('Keeper123', { type: argon2.argon2id }),
      role: 'Продуктовый дизайнер',
      company: 'Keeper Studio',
      city: 'Москва',
      bio: 'Создаю понятные цифровые продукты и помогаю командам находить простые решения сложных задач.',
      isVerified: true,
    },
  })
}

main()
  .then(() => console.log('Database seeded'))
  .finally(() => prisma.$disconnect())
