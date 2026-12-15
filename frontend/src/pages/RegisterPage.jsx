import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useAuth } from '../contexts/AuthContext'
import { extractErrorMessage, extractFieldErrors } from '../utils/apiErrors'

const EMPTY = { username: '', email: '', password: '', password2: '', phone: '', address: '' }

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const local = {}
    if (!form.username.trim()) local.username = 'Введите имя пользователя'
    if (!form.password) local.password = 'Введите пароль'
    if (!form.password2) local.password2 = 'Повторите пароль'
    if (form.password && form.password !== form.password2) local.password2 = 'Пароли не совпадают'
    if (Object.keys(local).length) {
      setErrors(local)
      return
    }
    setSubmitting(true)
    try {
      const payload = { ...form }
      delete payload.password2
      await register(payload)
      navigate('/')
    } catch (err) {
      const data = err.response?.data
      const fieldErrors = extractFieldErrors(data)
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors)
      } else {
        setError(extractErrorMessage(err, 'Не удалось зарегистрироваться.'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 440, mx: 'auto' }}>
      <Card>
        <CardContent component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h5" align="center">Регистрация</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Имя пользователя" required fullWidth value={form.username}
            onChange={set('username')} error={Boolean(errors.username)} helperText={errors.username} />
          <TextField label="Email" type="email" fullWidth value={form.email}
            onChange={set('email')} error={Boolean(errors.email)} helperText={errors.email} />
          <TextField label="Пароль" type="password" required fullWidth value={form.password}
            onChange={set('password')} error={Boolean(errors.password)} helperText={errors.password} />
          <TextField label="Повторите пароль" type="password" required fullWidth value={form.password2}
            onChange={set('password2')} error={Boolean(errors.password2)} helperText={errors.password2} />
          <TextField label="Телефон" fullWidth value={form.phone}
            onChange={set('phone')} error={Boolean(errors.phone)} helperText={errors.phone} />
          <TextField label="Адрес доставки" fullWidth value={form.address}
            onChange={set('address')} error={Boolean(errors.address)} helperText={errors.address} />
          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? 'Регистрация...' : 'Зарегистрироваться'}
          </Button>
          <Typography variant="body2" align="center">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
