import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import api from '../services/api'

const STATUS_META = {
  new: { label: 'Новый', color: 'primary', border: 'primary.main' },
  processing: { label: 'В обработке', color: 'warning', border: 'warning.main' },
  shipped: { label: 'Отправлен', color: 'info', border: 'info.main' },
  delivered: { label: 'Доставлен', color: 'success', border: 'success.main' },
  cancelled: { label: 'Отменён', color: 'default', border: 'grey.400' },
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    api.get('/orders/')
      .then((res) => setOrders(res.data.results || res.data))
      .catch(() => setError('Не удалось загрузить заказы.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const cancel = async (id) => {
    try {
      await api.post(`/orders/${id}/cancel/`)
      load()
    } catch (err) {
      setError(err.response?.data?.detail || 'Не удалось отменить заказ.')
    }
  }

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
  }

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Мои заказы</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {orders.length === 0 && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <ReceiptLongIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 1 }} />
            <Typography variant="h6" gutterBottom>У вас пока нет заказов</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Сделайте первый заказ — это займёт пару минут.
            </Typography>
            <Button component={Link} to="/catalog" variant="contained">В каталог</Button>
          </CardContent>
        </Card>
      )}
      {orders.map((order) => {
        const meta = STATUS_META[order.status] || { label: order.status_display, color: 'default', border: 'grey.400' }
        return (
          <Card key={order.id} sx={{ mb: 2, borderLeft: 4, borderLeftColor: meta.border }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 600 }}
                  component={Link}
                  to={`/orders/${order.id}`}
                >
                  Заказ #{order.id}
                </Typography>
                <Chip label={order.status_display || meta.label} color={meta.color} size="small" />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {new Date(order.created_at).toLocaleString('ru-RU')}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Адрес: {order.city ? `${order.city}, ` : ''}{order.address}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Телефон: {order.phone}
              </Typography>
              {order.comment && (
                <Typography variant="body2" color="text.secondary">Комментарий: {order.comment}</Typography>
              )}
              <Divider sx={{ my: 1.5 }} />
              {order.items.map((item, idx) => (
                <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2">
                    {item.product.name} × {item.quantity}
                  </Typography>
                  <Typography variant="body2">
                    {(Number(item.price) * item.quantity).toFixed(2)} ₽
                  </Typography>
                </Box>
              ))}
              <Divider sx={{ my: 1.5 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Товары</Typography>
                <Typography>
                  {(Number(order.total) - Number(order.delivery_cost)).toFixed(2)} ₽
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Доставка</Typography>
                <Typography>
                  {Number(order.delivery_cost) === 0 ? 'Бесплатно' : `${Number(order.delivery_cost).toFixed(2)} ₽`}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="h6">Итого: {Number(order.total).toFixed(2)} ₽</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {order.status === 'new' && (
                    <Button size="small" color="error" variant="outlined" onClick={() => cancel(order.id)}>
                      Отменить заказ
                    </Button>
                  )}
                  <Button size="small" component={Link} to={`/orders/${order.id}`} variant="text">
                    Подробнее
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )
      })}
    </Box>
  )
}
