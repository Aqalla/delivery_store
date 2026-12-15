import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import api from '../services/api'

const STATUS_META = {
  new: { color: 'primary' },
  processing: { color: 'warning' },
  shipped: { color: 'info' },
  delivered: { color: 'success' },
  cancelled: { color: 'default' },
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/orders/${id}/`)
      .then((res) => setOrder(res.data))
      .catch(() => setError('Заказ не найден или недоступен.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
  }

  if (error || !order) {
    return (
      <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error || 'Заказ не найден.'}</Alert>
        <Button component={Link} to="/orders" startIcon={<ArrowBackIcon />}>Мои заказы</Button>
      </Box>
    )
  }

  const meta = STATUS_META[order.status] || { color: 'default' }

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 800, mx: 'auto' }}>
      <Button component={Link} to="/orders" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        Мои заказы
      </Button>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Заказ #{order.id}</Typography>
            <Chip label={order.status_display} color={meta.color} />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {new Date(order.created_at).toLocaleString('ru-RU')}
          </Typography>

          <Typography variant="subtitle2" gutterBottom>Получатель</Typography>
          <Typography variant="body2">{order.full_name || '—'}</Typography>
          <Typography variant="body2" color="text.secondary">{order.email || '—'}</Typography>
          <Typography variant="body2" color="text.secondary">{order.phone}</Typography>

          <Typography variant="subtitle2" sx={{ mt: 2 }} gutterBottom>Доставка</Typography>
          <Typography variant="body2">{order.city || '—'}, {order.postal_code || '—'}</Typography>
          <Typography variant="body2">{order.address}</Typography>
          {order.comment && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Комментарий: {order.comment}
            </Typography>
          )}

          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" gutterBottom>Состав заказа</Typography>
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
          <Divider sx={{ my: 1.5 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h6">Итого</Typography>
            <Typography variant="h6" color="primary">{Number(order.total).toFixed(2)} ₽</Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
