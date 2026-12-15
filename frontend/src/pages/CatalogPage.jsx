import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import api from '../services/api'
import ProductCard from '../components/ProductCard'

function ProductSkeleton() {
  return (
    <Card sx={{ height: '100%' }}>
      <Skeleton variant="rectangular" height={160} />
      <CardContent>
        <Skeleton width="80%" />
        <Skeleton width="60%" />
        <Skeleton width="40%" sx={{ mt: 1 }} />
      </CardContent>
    </Card>
  )
}

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const categoryId = searchParams.get('category') || ''
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/categories/')
      .then((res) => setCategories(res.data.results || res.data))
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    const params = {}
    if (q) params.search = q
    if (categoryId) params.category = categoryId
    const timer = setTimeout(() => {
      api.get('/products/', { params })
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
  }, [q, categoryId])

  const selectCategory = (id) => {
    const next = new URLSearchParams(searchParams)
    if (id) next.set('category', id)
    else next.delete('category')
    setSearchParams(next, { replace: true })
  }

  const resetFilters = () => setSearchParams({}, { replace: true })

  const activeCategory = categories.find((c) => String(c.id) === categoryId)

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 1400, mx: 'auto' }}>
      {categories.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Chip
            label="Все товары"
            clickable
            color={!categoryId ? 'primary' : 'default'}
            variant={!categoryId ? 'filled' : 'outlined'}
            onClick={() => selectCategory('')}
          />
          {categories.map((c) => (
            <Chip
              key={c.id}
              label={c.name}
              clickable
              color={String(c.id) === categoryId ? 'primary' : 'default'}
              variant={String(c.id) === categoryId ? 'filled' : 'outlined'}
              onClick={() => selectCategory(c.id)}
            />
          ))}
        </Box>
      )}
      {(q || categoryId) && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Typography variant="h6">
            {q ? `Результаты поиска: «${q}»` : `Категория: ${activeCategory?.name || ''}`}
          </Typography>
          <Button size="small" onClick={resetFilters}>Сбросить</Button>
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
              <ProductSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : products.length === 0 && !error ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" gutterBottom>Ничего не найдено</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Попробуйте изменить запрос или выбрать другую категорию.
            </Typography>
            <Button component={Link} to="/catalog" variant="contained">Все товары</Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {products.map((p) => (
            <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <ProductCard product={p} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}
