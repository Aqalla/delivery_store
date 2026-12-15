import { useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera'
import api, { imageUrl } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({
    phone: user?.phone || '',
    address: user?.address || '',
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const fileInputRef = useRef(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const pickAvatar = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const submit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setSaving(true)
    try {
      const data = new FormData()
      data.append('phone', form.phone)
      data.append('address', form.address)
      if (avatarFile) data.append('avatar', avatarFile)
      await api.patch('/auth/me/', data)
      await refreshUser()
      setAvatarFile(null)
      setAvatarPreview(null)
      setMessage('Профиль сохранён.')
    } catch {
      setError('Не удалось сохранить профиль.')
    } finally {
      setSaving(false)
    }
  }

  const avatarSrc = avatarPreview || (user?.avatar ? imageUrl(user.avatar) : null)

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 500, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Профиль</Typography>
      <Card>
        <CardContent component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {message && <Alert severity="success">{message}</Alert>}
          {error && <Alert severity="error">{error}</Alert>}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar src={avatarSrc || undefined} sx={{ width: 72, height: 72, fontSize: 28 }}>
              {user?.username?.[0]?.toUpperCase()}
            </Avatar>
            <Box>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={pickAvatar}
              />
              <Button
                variant="outlined"
                size="small"
                startIcon={<PhotoCameraIcon />}
                onClick={() => fileInputRef.current?.click()}
              >
                {avatarSrc ? 'Сменить фото' : 'Загрузить фото'}
              </Button>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                JPG или PNG, до 2 МБ
              </Typography>
            </Box>
          </Box>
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
