import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'

export default function CheckoutPage() {
  const { user } = useAuth()
  const { items, total, clear } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    phone: user?.phone || '',
    address: user?.address || '',
    comment: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.post('/orders/', {
        items: items.map((i) => ({ product: i.product.id, quantity: i.quantity })),
        phone: form.phone,
        address: form.address,
        comment: form.comment,
      })
      clear()
      navigate('/orders')
    } catch (err) {
      const data = err.response?.data
      setError(typeof data === 'object' ? JSON.stringify(data) : 'Ошибка оформления заказа.')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Корзина пуста</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 3 }, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>Оформление заказа</Typography>
      <Card>
        <CardContent component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Телефон" required fullWidth value={form.phone} onChange={set('phone')} />
          <TextField label="Адрес доставки" required fullWidth multiline minRows={2} value={form.address} onChange={set('address')} />
          <TextField label="Комментарий" fullWidth multiline minRows={2} value={form.comment} onChange={set('comment')} />
          <Typography variant="h6">Сумма: {total.toFixed(2)} ₽</Typography>
          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? 'Отправка...' : 'Подтвердить заказ'}
          </Button>
        </CardContent>
      </Card>
    </Box>
  )
}
