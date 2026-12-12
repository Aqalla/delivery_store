import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({
    phone: user?.phone || '',
    address: user?.address || '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setSaving(true)
    try {
      await api.patch('/auth/me/', form)
      await refreshUser()
      setMessage('Профиль сохранён.')
    } catch {
      setError('Не удалось сохранить профиль.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 3 }, maxWidth: 500, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>Профиль</Typography>
      <Card>
        <CardContent component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {message && <Alert severity="success">{message}</Alert>}
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Имя пользователя" value={user?.username || ''} disabled />
          <TextField label="Email" value={user?.email || ''} disabled />
          <TextField label="Телефон" fullWidth value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <TextField label="Адрес доставки" fullWidth multiline minRows={2} value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </CardContent>
      </Card>
    </Box>
  )
}
