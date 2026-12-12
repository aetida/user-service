import { ArrowBack, MarkEmailReadOutlined, PhoneIphoneOutlined } from '@mui/icons-material'
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material'
import { useRef, useState } from 'react'
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom'
import { getErrorMessage, useAuth } from '../context/AuthContext'

export function VerifyPage() {
  const navigate = useNavigate()
  const { pendingContact, verificationCode, verify, resendCode } = useAuth()
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState('')
  const [isSubmitting, setSubmitting] = useState(false)
  const [isResending, setResending] = useState(false)
  const inputs = useRef<Array<HTMLInputElement | null>>([])

  if (!pendingContact) return <Navigate to="/register" replace />

  const changeDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[index] = digit
    setDigits(next)
    setError('')
    if (digit && index < 5) inputs.current[index + 1]?.focus()
  }

  const handlePaste = (event: React.ClipboardEvent) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    event.preventDefault()
    setDigits([...pasted.padEnd(6, '')])
    inputs.current[Math.min(pasted.length, 5)]?.focus()
  }

  const submitCode = async () => {
    setSubmitting(true)
    setError('')
    try {
      await verify(digits.join(''))
      navigate('/dashboard')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    setResending(true)
    setError('')
    try {
      const code = await resendCode()
      if (code) setDigits(code.split(''))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setResending(false)
    }
  }

  const isEmail = pendingContact.includes('@')

  return (
    <Box maxWidth={500} mx="auto">
      <Box sx={{ width: 58, height: 58, borderRadius: 3, bgcolor: 'primary.light', color: 'primary.main', display: 'grid', placeItems: 'center', mb: 3 }}>
        {isEmail ? <MarkEmailReadOutlined fontSize="large" /> : <PhoneIphoneOutlined fontSize="large" />}
      </Box>
      <Typography variant="h3" mb={1}>Подтвердите {isEmail ? 'почту' : 'телефон'}</Typography>
      <Typography color="text.secondary" lineHeight={1.7} mb={3.5}>
        Мы отправили шестизначный код на <Typography component="span" color="text.primary" fontWeight={600}>{pendingContact}</Typography>. Введите его ниже.
      </Typography>

      {verificationCode && <Alert severity="success" sx={{ mb: 3 }}>Код для локальной разработки: <strong>{verificationCode}</strong></Alert>}
      <Stack direction="row" spacing={{ xs: .75, sm: 1.25 }} onPaste={handlePaste} mb={1.25}>
        {digits.map((digit, index) => (
          <TextField
            key={index}
            value={digit}
            onChange={(event) => changeDigit(index, event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !digits[index] && index > 0) inputs.current[index - 1]?.focus()
              if (event.key === 'Enter' && !digits.some((item) => !item)) void submitCode()
            }}
            inputRef={(element) => { inputs.current[index] = element }}
            autoFocus={index === 0}
            error={!!error}
            slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 1, 'aria-label': `Цифра ${index + 1}`, style: { textAlign: 'center', fontSize: 22, fontWeight: 700, padding: '14px 0' } } }}
            sx={{ flex: 1, minWidth: 0 }}
          />
        ))}
      </Stack>
      {error && <Typography color="error" variant="body2" mb={2}>{error}</Typography>}
      <Button fullWidth variant="contained" size="large" onClick={() => void submitCode()} disabled={isSubmitting || digits.some((digit) => !digit)} sx={{ mt: error ? 0 : 2 }}>{isSubmitting ? 'Проверяем…' : 'Подтвердить'}</Button>
      <Typography color="text.secondary" variant="body2" textAlign="center" mt={3}>
        Не получили код? <Link component="button" type="button" disabled={isResending} onClick={() => void resend()} fontWeight={700} underline="hover">{isResending ? 'Отправляем…' : 'Отправить ещё раз'}</Link>
      </Typography>
      <Button component={RouterLink} to="/register" startIcon={<ArrowBack />} color="inherit" fullWidth sx={{ mt: 2 }}>Изменить контакт</Button>
    </Box>
  )
}
