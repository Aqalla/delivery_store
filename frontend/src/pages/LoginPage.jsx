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
import { extractErrorMessage } from '../utils/apiErrors'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setFieldErrors((er) => ({ ...er, [field]: '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const local = {}
    if (!form.username.trim()) local.username = 'Введите имя пользователя'
    if (!form.password) local.password = 'Введите пароль'
    if (Object.keys(local).length) {
      setFieldErrors(local)
      return
    }
    setSubmitting(true)
    try {
      await login(form.username, form.password)
      navigate('/')
    } catch (err) {
      setError(extractErrorMessage(err, 'Неверное имя пользователя или пароль.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 400, mx: 'auto' }}>
      <Card>
        <CardContent component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h5" align="center">Вход</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Имя пользователя" required fullWidth value={form.username}
            onChange={set('username')} error={Boolean(fieldErrors.username)} helperText={fieldErrors.username} />
          <TextField label="Пароль" type="password" required fullWidth value={form.password}
            onChange={set('password')} error={Boolean(fieldErrors.password)} helperText={fieldErrors.password} />
          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? 'Вход...' : 'Войти'}
          </Button>
          <Typography variant="body2" align="center">
            Нет аккаунта? <Link to="/register">Регистрация</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
