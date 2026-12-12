import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PaymentsIcon from '@mui/icons-material/Payments'
import api from '../services/api'
import ProductCard from '../components/ProductCard'

function Banner() {
  return (
    <Card
      sx={{
        mb: 3,
        background: 'linear-gradient(120deg, #14653B 0%, #1B7F4B 55%, #2E9E5B 100%)',
        color: '#fff',
        borderRadius: 3,
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 4 }, '&:last-child': { pb: { xs: 2.5, sm: 4 } } }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Доставка продуктов за 60 минут
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9, mb: 3, maxWidth: 520 }}>
          Свежие продукты и товары для дома с бесплатной доставкой от 1500 ₽.
          Закажите онлайн — привезём быстро.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {[
            { icon: <LocalShippingIcon fontSize="small" />, text: 'Бесплатная доставка от 1500 ₽' },
            { icon: <AccessTimeIcon fontSize="small" />, text: 'Доставка за 60 минут' },
            { icon: <PaymentsIcon fontSize="small" />, text: 'Оплата при получении' },
          ].map(({ icon, text }) => (
            <Box
              key={text}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                bgcolor: 'rgba(255,255,255,0.15)',
                borderRadius: 2,
                px: 1.5,
                py: 0.75,
                fontSize: 14,
              }}
            >
              {icon}
              {text}
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  )
}

function ProductSkeleton() {
  return (
    <Card sx={{ height: '100%' }}>
      <Skeleton variant="rectangular" height={180} />
      <CardContent>
        <Skeleton width="80%" />
        <Skeleton width="60%" />
        <Skeleton width="40%" sx={{ mt: 1 }} />
      </CardContent>
    </Card>
  )
}

export default function CatalogPage() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    const timer = setTimeout(() => {
      api.get('/products/', { params: q ? { search: q } : {} })
        .then((res) => {
          if (!cancelled) setProducts(res.data.results || res.data)
        })
        .catch(() => {
          if (!cancelled) setError('Не удалось загрузить товары. Проверьте, что backend запущен.')
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [q])

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 1400, mx: 'auto' }}>
      {!q && <Banner />}
      {q && (
        <Typography variant="h6" sx={{ mb: 2 }}>
          Результаты поиска: «{q}»
        </Typography>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {loading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid item xs={6} sm={4} md={3} key={i}>
              <ProductSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : products.length === 0 && !error ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" gutterBottom>
              {q ? 'Ничего не найдено' : 'Товаров пока нет'}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              {q ? 'Попробуйте изменить запрос.' : 'Загляните позже — мы скоро завезём новые товары.'}
            </Typography>
            {q && <Button variant="contained" href="/">Смотреть все товары</Button>}
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {products.map((p) => (
            <Grid item xs={6} sm={4} md={3} key={p.id}>
              <ProductCard product={p} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}
