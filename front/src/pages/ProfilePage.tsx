import { zodResolver } from '@hookform/resolvers/zod'
import { CameraAltOutlined, CheckCircle, EditOutlined } from '@mui/icons-material'
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Divider, Snackbar, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { getErrorMessage, useAuth } from '../context/AuthContext'

const schema = z.object({
  firstName: z.string().min(2, 'Введите имя'),
  lastName: z.string().min(2, 'Введите фамилию'),
  email: z.email('Введите корректную почту'),
  phone: z.string().min(10, 'Введите корректный телефон'),
  role: z.string().min(2, 'Укажите должность'),
  company: z.string().min(2, 'Укажите компанию'),
  city: z.string().min(2, 'Укажите город'),
  bio: z.string().max(240, 'Не более 240 символов'),
})
type FormValues = z.infer<typeof schema>

export function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: user ?? { firstName: '', lastName: '', email: '', phone: '', role: '', company: '', city: '', bio: '' },
  })
  const bioLength = useWatch({ control, name: 'bio' })?.length ?? 0
  if (!user) return null

  const onSubmit = async (values: FormValues) => {
    setServerError('')
    try {
      await updateUser(values)
      setEditing(false)
      setSaved(true)
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }
  const cancel = () => { reset(user); setEditing(false) }
  const fieldProps = (name: keyof FormValues) => ({ disabled: !editing, error: !!errors[name], helperText: errors[name]?.message })

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={2} mb={4}>
        <Box>
          <Typography variant="h4" mb={.75}>Общие данные</Typography>
          <Typography color="text.secondary">Управляйте личной информацией и публичным профилем.</Typography>
        </Box>
        {!editing && <Button variant="outlined" startIcon={<EditOutlined />} onClick={() => setEditing(true)}>Редактировать</Button>}
      </Stack>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={3}>
          {serverError && <Alert severity="error" onClose={() => setServerError('')}>{serverError}</Alert>}
          <Card>
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                <Box position="relative">
                  <Avatar sx={{ width: 88, height: 88, bgcolor: 'primary.main', fontSize: 28, fontWeight: 700 }}>{user.firstName[0]}{user.lastName[0]}</Avatar>
                  {editing && <Box sx={{ position: 'absolute', right: -4, bottom: -4, width: 32, height: 32, bgcolor: 'background.paper', color: 'primary.main', border: '1px solid', borderColor: 'divider', borderRadius: '50%', display: 'grid', placeItems: 'center' }}><CameraAltOutlined fontSize="small" /></Box>}
                </Box>
                <Box flex={1}>
                  <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
                    <Typography variant="h5">{user.firstName} {user.lastName}</Typography>
                    <Chip icon={<CheckCircle />} label="Подтверждён" size="small" sx={{ bgcolor: '#E8F7ED', color: '#166534', '& .MuiChip-icon': { color: '#15803D' } }} />
                  </Stack>
                  <Typography color="text.secondary" mt={.5}>{user.role} · {user.company}</Typography>
                  {editing && <Button size="small" sx={{ mt: 1, p: 0, minHeight: 28 }}>Загрузить фотографию</Button>}
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
              <Typography variant="h6">Личная информация</Typography>
              <Typography variant="body2" color="text.secondary" mt={.5} mb={3}>Эти данные используются для связи и персонализации сервиса.</Typography>
              <Divider sx={{ mb: 3 }} />
              <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2.5}>
                <TextField label="Имя" {...fieldProps('firstName')} {...register('firstName')} />
                <TextField label="Фамилия" {...fieldProps('lastName')} {...register('lastName')} />
                <TextField label="Электронная почта" {...fieldProps('email')} {...register('email')} />
                <TextField label="Телефон" {...fieldProps('phone')} {...register('phone')} />
                <TextField label="Должность" {...fieldProps('role')} {...register('role')} />
                <TextField label="Компания" {...fieldProps('company')} {...register('company')} />
                <TextField label="Город" {...fieldProps('city')} {...register('city')} />
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
              <Typography variant="h6" mb={.5}>О себе</Typography>
              <Typography variant="body2" color="text.secondary" mb={2.5}>Коротко расскажите о себе — это увидят участники вашей команды.</Typography>
              <TextField multiline minRows={4} fullWidth {...fieldProps('bio')} {...register('bio')} helperText={editing ? `${bioLength}/240` : errors.bio?.message} />
            </CardContent>
          </Card>

          {editing && <Stack direction="row" justifyContent="flex-end" spacing={1.5}><Button color="inherit" onClick={cancel}>Отмена</Button><Button variant="contained" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Сохраняем…' : 'Сохранить изменения'}</Button></Stack>}
        </Stack>
      </Box>
      <Snackbar open={saved} autoHideDuration={3500} onClose={() => setSaved(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity="success" variant="filled" onClose={() => setSaved(false)}>Изменения сохранены</Alert></Snackbar>
    </Box>
  )
}
