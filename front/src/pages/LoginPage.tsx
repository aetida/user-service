import { zodResolver } from '@hookform/resolvers/zod'
import { Box, Button, Link, Stack, TextField, Typography } from '@mui/material'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { PasswordField } from '../components/PasswordField'
import { useAuth } from '../context/AuthContext'

const schema = z.object({
  email: z.email('Введите корректную почту'),
  password: z.string().min(6, 'Введите пароль'),
})
type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: 'alexey@keeper.ru', password: 'Keeper123' },
  })

  const onSubmit = () => {
    login()
    navigate('/dashboard')
  }

  return (
    <Box>
      <Typography variant="h4" textAlign="center" mb={1}>Вход</Typography>
      <Typography color="text.secondary" textAlign="center" mb={4}>Войдите в аккаунт Keeper</Typography>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          <TextField fullWidth label="Электронная почта" autoComplete="email" error={!!errors.email} helperText={errors.email?.message} {...register('email')} />
          <PasswordField fullWidth label="Пароль" autoComplete="current-password" error={!!errors.password} helperText={errors.password?.message} {...register('password')} />
          <Button type="submit" variant="contained" size="large">Войти</Button>
        </Stack>
      </Box>
      <Typography textAlign="center" mt={3} color="text.secondary" variant="body2">
        Нет аккаунта? <Link component={RouterLink} to="/register" fontWeight={600} underline="hover">Зарегистрироваться</Link>
      </Typography>
    </Box>
  )
}
