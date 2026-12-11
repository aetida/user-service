import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircleOutline, DevicesOutlined, KeyOutlined, LaptopMacOutlined, PhoneAndroidOutlined, SecurityOutlined, ShieldOutlined } from '@mui/icons-material'
import { Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Snackbar, Stack, Switch, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { PasswordField } from '../components/PasswordField'

const passwordSchema = z.object({
  currentPassword: z.string().min(6, 'Введите текущий пароль'),
  newPassword: z.string().min(8, 'Минимум 8 символов').regex(/[A-ZА-Я]/, 'Добавьте заглавную букву').regex(/\d/, 'Добавьте цифру'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, { path: ['confirmPassword'], message: 'Пароли не совпадают' })
type PasswordValues = z.infer<typeof passwordSchema>

export function SecurityPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [success, setSuccess] = useState('')
  const [twoFactor, setTwoFactor] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) })

  const changePassword = () => {
    setDialogOpen(false)
    reset()
    setSuccess('Пароль успешно изменён')
  }

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" mb={.75}>Безопасность</Typography>
        <Typography color="text.secondary">Контролируйте пароль, способы входа и активные сеансы.</Typography>
      </Box>
      <Stack spacing={3}>
        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={2.5}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ width: 48, height: 48, borderRadius: 2.5, bgcolor: 'primary.light', color: 'primary.main', display: 'grid', placeItems: 'center', flexShrink: 0 }}><KeyOutlined /></Box>
                <Box><Typography variant="h6">Пароль</Typography><Typography variant="body2" color="text.secondary" mt={.25}>Последнее изменение — 2 месяца назад</Typography></Box>
              </Stack>
              <Button variant="outlined" onClick={() => setDialogOpen(true)}>Изменить пароль</Button>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={2}>
              <Stack direction="row" spacing={2}>
                <Box sx={{ width: 48, height: 48, borderRadius: 2.5, bgcolor: '#FFF4E5', color: '#A64B16', display: 'grid', placeItems: 'center', flexShrink: 0 }}><ShieldOutlined /></Box>
                <Box maxWidth={560}>
                  <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}><Typography variant="h6">Двухфакторная аутентификация</Typography><Chip label={twoFactor ? 'Включена' : 'Рекомендуем'} size="small" color={twoFactor ? 'success' : 'default'} /></Stack>
                  <Typography variant="body2" color="text.secondary" mt={.75} lineHeight={1.6}>Добавьте дополнительный уровень защиты. При входе мы запросим код из приложения-аутентификатора.</Typography>
                </Box>
              </Stack>
              <FormControlLabel control={<Switch checked={twoFactor} onChange={(event) => { setTwoFactor(event.target.checked); setSuccess(event.target.checked ? 'Двухфакторная защита включена' : 'Двухфакторная защита выключена') }} />} label="" sx={{ alignSelf: { sm: 'center' }, ml: { xs: 6.5, sm: 0 } }} />
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
            <Stack direction="row" spacing={2} alignItems="center" mb={3}>
              <Box sx={{ width: 48, height: 48, borderRadius: 2.5, bgcolor: '#EEF2FF', color: '#4338CA', display: 'grid', placeItems: 'center' }}><DevicesOutlined /></Box>
              <Box><Typography variant="h6">Активные сеансы</Typography><Typography variant="body2" color="text.secondary">Устройства, на которых выполнен вход в аккаунт</Typography></Box>
            </Stack>
            <Divider />
            <Session icon={<LaptopMacOutlined />} title="Windows · Chrome" location="Москва, Россия" meta="Текущее устройство" current />
            <Divider />
            <Session icon={<PhoneAndroidOutlined />} title="iPhone · Safari" location="Москва, Россия" meta="Был в сети 3 часа назад" onLogout={() => setSuccess('Сеанс на iPhone завершён')} />
            <Divider />
            <Box pt={2.5}><Button color="error" onClick={() => setSuccess('Все остальные сеансы завершены')}>Завершить все другие сеансы</Button></Box>
          </CardContent>
        </Card>

        <Alert icon={<SecurityOutlined />} severity="success" variant="outlined"><Typography fontWeight={700} variant="body2">Аккаунт защищён</Typography><Typography variant="body2">Почта и телефон подтверждены, подозрительной активности не обнаружено.</Typography></Alert>
      </Stack>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="xs" PaperProps={{ component: 'form', onSubmit: handleSubmit(changePassword) }}>
        <DialogTitle>Изменить пароль</DialogTitle>
        <DialogContent><Stack spacing={2.25} pt={1}><PasswordField label="Текущий пароль" fullWidth error={!!errors.currentPassword} helperText={errors.currentPassword?.message} {...register('currentPassword')} /><PasswordField label="Новый пароль" fullWidth error={!!errors.newPassword} helperText={errors.newPassword?.message} {...register('newPassword')} /><PasswordField label="Повторите новый пароль" fullWidth error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message} {...register('confirmPassword')} /></Stack></DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}><Button color="inherit" onClick={() => setDialogOpen(false)}>Отмена</Button><Button type="submit" variant="contained">Сохранить</Button></DialogActions>
      </Dialog>
      <Snackbar open={!!success} autoHideDuration={3500} onClose={() => setSuccess('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity="success" icon={<CheckCircleOutline />} variant="filled" onClose={() => setSuccess('')}>{success}</Alert></Snackbar>
    </Box>
  )
}

function Session({ icon, title, location, meta, current, onLogout }: { icon: React.ReactNode; title: string; location: string; meta: string; current?: boolean; onLogout?: () => void }) {
  return (
    <Stack direction="row" alignItems="center" py={2.5} spacing={2}>
      <Box sx={{ color: 'text.secondary', display: 'grid', placeItems: 'center' }}>{icon}</Box>
      <Box flex={1}><Stack direction="row" gap={1} alignItems="center" flexWrap="wrap"><Typography fontWeight={700} variant="body2">{title}</Typography>{current && <Chip label="Сейчас" size="small" color="success" variant="outlined" />}</Stack><Typography variant="caption" color="text.secondary">{location} · {meta}</Typography></Box>
      {!current && <Button size="small" color="inherit" onClick={onLogout} sx={{ minWidth: 'auto' }}>Выйти</Button>}
    </Stack>
  )
}
