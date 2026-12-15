import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { extractErrorMessage, extractFieldErrors } from '../utils/apiErrors'

const FREE_DELIVERY_FROM = 1500
const DELIVERY_COST = 200

export default function CheckoutPage() {
  const { user } = useAuth()
  const { items, total, clear } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city: '',
    postal_code: '',
    address: user?.address || '',
    comment: '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  const deliveryFree = total >= FREE_DELIVERY_FROM
  const grandTotal = total + (deliveryFree ? 0 : DELIVERY_COST)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await api.post('/orders/', {
        items: items.map((i) => ({ product: i.product.id, quantity: i.quantity })),
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        city: form.city,
        postal_code: form.postal_code,
        address: form.address,
        comment: form.comment,
      })
      clear()
      navigate(`/orders/${res.data.id}`)
    } catch (err) {
      const fieldErrors = extractFieldErrors(err.response?.data)
      if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors)
        setError('Проверьте выделенные поля.')
      } else {
        setError(extractErrorMessage(err, 'Ошибка оформления заказа.'))
      }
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
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 720, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Оформление заказа</Typography>
      <Card>
        <CardContent component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="ФИО" required fullWidth value={form.full_name} onChange={set('full_name')}
            error={Boolean(errors.full_name)} helperText={errors.full_name} />
          <TextField label="Email" type="email" required fullWidth value={form.email} onChange={set('email')}
            error={Boolean(errors.email)} helperText={errors.email} />
          <TextField label="Телефон" required fullWidth value={form.phone} onChange={set('phone')}
            error={Boolean(errors.phone)} helperText={errors.phone} />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField label="Город" required fullWidth value={form.city} onChange={set('city')}
              error={Boolean(errors.city)} helperText={errors.city} />
            <TextField label="Почтовый индекс" fullWidth value={form.postal_code} onChange={set('postal_code')}
              error={Boolean(errors.postal_code)} helperText={errors.postal_code} />
          </Box>
          <TextField label="Адрес доставки" required fullWidth multiline minRows={2} value={form.address}
            onChange={set('address')} error={Boolean(errors.address)} helperText={errors.address} />
          <TextField label="Комментарий" fullWidth multiline minRows={2} value={form.comment} onChange={set('comment')} />
          <Divider />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography color="text.secondary">Товары</Typography>
            <Typography>{total.toFixed(2)} ₽</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography color="text.secondary">Доставка</Typography>
            <Typography>{deliveryFree ? 'Бесплатно' : `${DELIVERY_COST} ₽`}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6">Итого</Typography>
            <Typography variant="h6" color="primary">{grandTotal.toFixed(2)} ₽</Typography>
          </Box>
          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? 'Отправка...' : 'Подтвердить заказ'}
          </Button>
        </CardContent>
      </Card>
    </Box>
  )
}
