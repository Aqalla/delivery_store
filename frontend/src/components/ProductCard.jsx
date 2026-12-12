import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import { useCart } from '../contexts/CartContext'
import { imageUrl } from '../services/api'

const FALLBACK_IMAGE = 'https://placehold.co/400x240/e8f0e9/1B7F4B?text=Нет+фото'

export default function ProductCard({ product }) {
  const { add } = useCart()

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'box-shadow 0.2s, transform 0.2s',
        '&:hover': { boxShadow: 6, transform: 'translateY(-2px)' },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          image={imageUrl(product.image) || FALLBACK_IMAGE}
          alt={product.name}
          sx={{ height: 160, objectFit: 'cover', bgcolor: '#eef2ef' }}
        />
        {!product.in_stock && (
          <Chip
            label="Нет в наличии"
            size="small"
            sx={{ position: 'absolute', top: 8, left: 8, bgcolor: 'rgba(0,0,0,0.65)', color: '#fff' }}
          />
        )}
      </Box>
      <CardContent sx={{ flexGrow: 1, p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '1rem', lineHeight: 1.3 }} noWrap>
          {product.name}
        </Typography>
        <Typography variant="h6" color="primary" sx={{ mt: 0.5, fontWeight: 700 }}>
          {Number(product.price).toFixed(2)} ₽
        </Typography>
      </CardContent>
      <CardActions sx={{ px: 1.5, pb: 1.5, pt: 0 }}>
        <Button
          size="small"
          variant="contained"
          fullWidth
          disabled={!product.in_stock}
          onClick={() => add(product)}
        >
          В корзину
        </Button>
      </CardActions>
    </Card>
  )
}
