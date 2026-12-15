import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import PaymentsIcon from '@mui/icons-material/Payments'

export default function Banner() {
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
          Свежие продукты и товары для дома. Бесплатная доставка от 1500 ₽,
          иначе — всего 200 ₽. Закажите онлайн — привезём быстро.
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
