import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircleOutline, DevicesOutlined, KeyOutlined, LaptopMacOutlined, PhoneAndroidOutlined, SecurityOutlined, ShieldOutlined } from '@mui/icons-material'
import { Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Snackbar, Stack, Switch, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { PasswordField } from '../components/PasswordField'
import { getErrorMessage, useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { Session } from '../types/user'

const passwordSchema = z.object({
  currentPassword: z.string().min(6, 'Введите текущий пароль'),
  newPassword: z.string().min(8, 'Минимум 8 символов').regex(/[A-ZА-Я]/, 'Добавьте заглавную букву').regex(/\d/, 'Добавьте цифру'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, { path: ['confirmPassword'], message: 'Пароли не совпадают' })
type PasswordValues = z.infer<typeof passwordSchema>

export function SecurityPage() {
  const { user, setUser } = useAuth()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [success, setSuccess] = useState('')
  const [serverError, setServerError] = useState('')
  const [sessions, setSessions] = useState<Session[]>([])
  const [sessionsLoading, setSessionsLoading] = useState(true)
  const [twoFactorLoading, setTwoFactorLoading] = useState(false)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) })

  useEffect(() => {
    let active = true
    api.listSessions()
      .then((result) => { if (active) setSessions(result) })
      .catch((error) => { if (active) setServerError(getErrorMessage(error)) })
      .finally(() => { if (active) setSessionsLoading(false) })
    return () => { active = false }
  }, [])

  if (!user) return null

  const changePassword = async (values: PasswordValues) => {
    setServerError('')
    try {
      await api.changePassword(values.currentPassword, values.newPassword)
      setDialogOpen(false)
      reset()
      setSuccess('Пароль успешно изменён')
      setSessions((current) => current.filter((session) => session.current))
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  const toggleTwoFactor = async (enabled: boolean) => {
    setTwoFactorLoading(true)
    setServerError('')
    try {
      const result = await api.setTwoFactor(enabled)
      setUser(result.user)
      setSuccess(enabled ? 'Двухфакторная защита включена' : 'Двухфакторная защита выключена')
    } catch (error) {
      setServerError(getErrorMessage(error))
    } finally {
      setTwoFactorLoading(false)
    }
  }

  const revokeSession = async (id: string) => {
    setServerError('')
    try {
      await api.revokeSession(id)
      setSessions((current) => current.filter((session) => session.id !== id))
      setSuccess('Сеанс завершён')
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  const revokeOthers = async () => {
    setServerError('')
    try {
      await api.revokeOtherSessions()
      setSessions((current) => current.filter((session) => session.current))
      setSuccess('Все остальные сеансы завершены')
    } catch (error) {
      setServerError(getErrorMessage(error))
    }
  }

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" mb={.75}>Безопасность</Typography>
        <Typography color="text.secondary">Контролируйте пароль, способы входа и активные сеансы.</Typography>
      </Box>
      <Stack spacing={3}>
        {serverError && <Alert severity="error" onClose={() => setServerError('')}>{serverError}</Alert>}
        <Card>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={2.5}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ width: 48, height: 48, borderRadius: 2.5, bgcolor: 'primary.light', color: 'primary.main', display: 'grid', placeItems: 'center', flexShrink: 0 }}><KeyOutlined /></Box>
                <Box><Typography variant="h6">Пароль</Typography><Typography variant="body2" color="text.secondary" mt={.25}>Изменён {new Date(user.passwordChangedAt).toLocaleDateString('ru-RU')}</Typography></Box>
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
                  <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}><Typography variant="h6">Двухфакторная аутентификация</Typography><Chip label={user.twoFactorEnabled ? 'Включена' : 'Рекомендуем'} size="small" color={user.twoFactorEnabled ? 'success' : 'default'} /></Stack>
                  <Typography variant="body2" color="text.secondary" mt={.75} lineHeight={1.6}>Сохраняет настройку дополнительной защиты аккаунта.</Typography>
                </Box>
              </Stack>
              <FormControlLabel control={<Switch checked={user.twoFactorEnabled} disabled={twoFactorLoading} onChange={(event) => void toggleTwoFactor(event.target.checked)} />} label="" sx={{ alignSelf: { sm: 'center' }, ml: { xs: 6.5, sm: 0 } }} />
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
            {sessionsLoading && <Typography color="text.secondary" py={3}>Загрузка сеансов…</Typography>}
            {!sessionsLoading && sessions.map((session, index) => (
              <Box key={session.id}>
                {index > 0 && <Divider />}
                <SessionRow session={session} onLogout={() => void revokeSession(session.id)} />
              </Box>
            ))}
            {!sessionsLoading && sessions.length === 0 && <Typography color="text.secondary" py={3}>Активные сеансы не найдены</Typography>}
            <Divider />
            <Box pt={2.5}><Button color="error" disabled={!sessions.some((session) => !session.current)} onClick={() => void revokeOthers()}>Завершить все другие сеансы</Button></Box>
          </CardContent>
        </Card>

        <Alert icon={<SecurityOutlined />} severity="success" variant="outlined"><Typography fontWeight={700} variant="body2">Аккаунт защищён</Typography><Typography variant="body2">Контакт подтверждён, активные сеансы контролируются сервером.</Typography></Alert>
      </Stack>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="xs" PaperProps={{ component: 'form', onSubmit: handleSubmit(changePassword) }}>
        <DialogTitle>Изменить пароль</DialogTitle>
        <DialogContent><Stack spacing={2.25} pt={1}><PasswordField label="Текущий пароль" fullWidth error={!!errors.currentPassword} helperText={errors.currentPassword?.message} {...register('currentPassword')} /><PasswordField label="Новый пароль" fullWidth error={!!errors.newPassword} helperText={errors.newPassword?.message} {...register('newPassword')} /><PasswordField label="Повторите новый пароль" fullWidth error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message} {...register('confirmPassword')} /></Stack></DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}><Button color="inherit" onClick={() => setDialogOpen(false)}>Отмена</Button><Button type="submit" variant="contained" disabled={isSubmitting}>{isSubmitting ? 'Сохраняем…' : 'Сохранить'}</Button></DialogActions>
      </Dialog>
      <Snackbar open={!!success} autoHideDuration={3500} onClose={() => setSuccess('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity="success" icon={<CheckCircleOutline />} variant="filled" onClose={() => setSuccess('')}>{success}</Alert></Snackbar>
    </Box>
  )
}

function SessionRow({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const mobile = /mobile|iphone|android/i.test(session.userAgent ?? '')
  const title = session.userAgent ? formatUserAgent(session.userAgent) : 'Неизвестное устройство'
  const meta = session.current ? 'Текущее устройство' : `Активность ${new Date(session.lastUsedAt).toLocaleString('ru-RU')}`

  return (
    <Stack direction="row" alignItems="center" py={2.5} spacing={2}>
      <Box sx={{ color: 'text.secondary', display: 'grid', placeItems: 'center' }}>{mobile ? <PhoneAndroidOutlined /> : <LaptopMacOutlined />}</Box>
      <Box flex={1}><Stack direction="row" gap={1} alignItems="center" flexWrap="wrap"><Typography fontWeight={700} variant="body2">{title}</Typography>{session.current && <Chip label="Сейчас" size="small" color="success" variant="outlined" />}</Stack><Typography variant="caption" color="text.secondary">{session.ipAddress ?? 'IP не определён'} · {meta}</Typography></Box>
      {!session.current && <Button size="small" color="inherit" onClick={onLogout} sx={{ minWidth: 'auto' }}>Выйти</Button>}
    </Stack>
  )
}

function formatUserAgent(userAgent: string): string {
  const browser = userAgent.includes('Edg/') ? 'Edge' : userAgent.includes('Chrome/') ? 'Chrome' : userAgent.includes('Firefox/') ? 'Firefox' : userAgent.includes('Safari/') ? 'Safari' : 'Браузер'
  const platform = /iphone|ipad/i.test(userAgent) ? 'iOS' : /android/i.test(userAgent) ? 'Android' : /windows/i.test(userAgent) ? 'Windows' : /macintosh/i.test(userAgent) ? 'macOS' : /linux/i.test(userAgent) ? 'Linux' : 'Устройство'
  return `${platform} · ${browser}`
}
