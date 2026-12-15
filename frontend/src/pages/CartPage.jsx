import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { imageUrl } from '../services/api'

const FREE_DELIVERY_FROM = 1500
const DELIVERY_COST = 200

export default function CartPage() {
  const { items, setQuantity, remove, total } = useCart()

  if (items.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center', maxWidth: 480, mx: 'auto' }}>
        <ShoppingCartIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 1 }} />
        <Typography variant="h6" gutterBottom>Корзина пуста</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Добавьте товары из каталога — мы привезём их за 60 минут.
        </Typography>
        <Button component={Link} to="/catalog" variant="contained" size="large">
          Перейти в каталог
        </Button>
      </Box>
    )
  }

  const deliveryFree = total >= FREE_DELIVERY_FROM

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 860, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Корзина</Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 320px' },
          gap: 2,
          alignItems: 'start',
        }}
      >
        <Box>
          {items.map(({ product, quantity }) => (
            <Card key={product.id} sx={{ mb: 1.5 }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box
                  component="img"
                  src={imageUrl(product.image) || undefined}
                  alt={product.name}
                  sx={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 2, bgcolor: '#eef2ef', flexShrink: 0 }}
                />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap>{product.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {Number(product.price).toFixed(2)} ₽ / шт.
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  <IconButton size="small" onClick={() => setQuantity(product.id, quantity - 1)} aria-label="Уменьшить">
                    <RemoveIcon fontSize="small" />
                  </IconButton>
                  <Typography sx={{ minWidth: 36, textAlign: 'center', fontWeight: 600 }}>{quantity}</Typography>
                  <IconButton size="small" onClick={() => setQuantity(product.id, quantity + 1)} aria-label="Увеличить">
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Typography sx={{ minWidth: 80, textAlign: 'right', fontWeight: 600, flexShrink: 0 }}>
                  {(Number(product.price) * quantity).toFixed(2)} ₽
                </Typography>
                <IconButton color="error" size="small" onClick={() => remove(product.id)} aria-label="Удалить">
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </CardContent>
            </Card>
          ))}
        </Box>
        <Card sx={{ position: { md: 'sticky' }, top: 90 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Ваш заказ</Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography color="text.secondary">Товары ({items.reduce((s, i) => s + i.quantity, 0)})</Typography>
              <Typography>{total.toFixed(2)} ₽</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography color="text.secondary">Доставка</Typography>
              <Typography color={deliveryFree ? 'success.main' : 'text.secondary'}>
                {deliveryFree ? 'Бесплатно' : `${DELIVERY_COST} ₽`}
              </Typography>
            </Box>
            {!deliveryFree && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Добавьте ещё {(FREE_DELIVERY_FROM - total).toFixed(2)} ₽ — и доставка будет бесплатной
              </Typography>
            )}
            <Divider sx={{ my: 1.5 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography color="text.secondary">Товары</Typography>
              <Typography>{total.toFixed(2)} ₽</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography color="text.secondary">Доставка</Typography>
              <Typography>{deliveryFree ? 'Бесплатно' : `${DELIVERY_COST} ₽`}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Итого</Typography>
              <Typography variant="h6" color="primary">
                {(total + (deliveryFree ? 0 : DELIVERY_COST)).toFixed(2)} ₽
              </Typography>
            </Box>
            <Button component={Link} to="/checkout" variant="contained" size="large" fullWidth>
              Оформить заказ
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}
