import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import api from '../services/api'
import Banner from '../components/Banner'
import ProductCard from '../components/ProductCard'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/products/'),
      api.get('/categories/'),
    ])
      .then(([pRes, cRes]) => {
        setProducts((pRes.data.results || pRes.data).slice(0, 8))
        setCategories(cRes.data.results || cRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 }, maxWidth: 1400, mx: 'auto' }}>
      <Banner />
      {categories.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
          {categories.map((c) => (
            <Chip
              key={c.id}
              component={Link}
              to={`/catalog?category=${c.id}`}
              label={c.name}
              clickable
              sx={{ fontSize: 14, py: 2.5 }}
            />
          ))}
        </Box>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">Популярные товары</Typography>
        <Button component={Link} to="/catalog" variant="outlined">Весь каталог</Button>
      </Box>
      {loading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
              <Card sx={{ height: '100%' }}>
                <Skeleton variant="rectangular" height={160} />
                <CardContent>
                  <Skeleton width="80%" />
                  <Skeleton width="40%" sx={{ mt: 1 }} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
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
