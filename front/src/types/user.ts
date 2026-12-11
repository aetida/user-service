export type UserProfile = {
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  company: string
  city: string
  bio: string
}

export const defaultUser: UserProfile = {
  firstName: 'Алексей',
  lastName: 'Морозов',
  email: 'alexey@keeper.ru',
  phone: '+7 (999) 123-45-67',
  role: 'Продуктовый дизайнер',
  company: 'Keeper Studio',
  city: 'Москва',
  bio: 'Создаю понятные цифровые продукты и помогаю командам находить простые решения сложных задач.',
}
