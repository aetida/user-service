import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { PasswordField } from '../components/PasswordField'
import { getErrorMessage, useAuth } from '../context/AuthContext'

const schema = z.object({
  firstName: z.string().min(2, 'Введите имя'),
  lastName: z.string().min(2, 'Введите фамилию'),
  contact: z.string().refine((value) => z.email().safeParse(value).success || /^\+?[\d\s()-]{10,}$/.test(value), 'Введите корректную почту или телефон'),
  password: z.string().min(8, 'Минимум 8 символов').regex(/[A-ZА-Я]/, 'Добавьте заглавную букву').regex(/\d/, 'Добавьте цифру'),
})
type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerAccount } = useAuth()
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', contact: '', password: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      await registerAccount(values)
      navigate('/verify')
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <Box>
      <Typography variant="h4" textAlign="center" mb={1}>Регистрация</Typography>
      <Typography color="text.secondary" textAlign="center" mb={4}>Создайте аккаунт Keeper</Typography>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          {serverError && <Alert severity="error">{serverError}</Alert>}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField fullWidth label="Имя" autoComplete="given-name" error={!!errors.firstName} helperText={errors.firstName?.message} {...register('firstName')} />
            <TextField fullWidth label="Фамилия" autoComplete="family-name" error={!!errors.lastName} helperText={errors.lastName?.message} {...register('lastName')} />
          </Stack>
          <TextField fullWidth label="Почта или телефон" autoComplete="email" error={!!errors.contact} helperText={errors.contact?.message} {...register('contact')} />
          <PasswordField fullWidth label="Пароль" autoComplete="new-password" error={!!errors.password} helperText={errors.password?.message || 'Минимум 8 символов, заглавная буква и цифра'} {...register('password')} />
          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>{isSubmitting ? 'Создаём…' : 'Создать аккаунт'}</Button>
        </Stack>
      </Box>
      <Typography textAlign="center" mt={3} color="text.secondary" variant="body2">
        Уже есть аккаунт? <Link component={RouterLink} to="/login" fontWeight={600} underline="hover">Войти</Link>
      </Typography>
    </Box>
  )
}
