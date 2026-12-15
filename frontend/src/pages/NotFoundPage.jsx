import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import HomeIcon from '@mui/icons-material/Home'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <Box sx={{ p: 3, textAlign: 'center', py: 8 }}>
      <Typography variant="h3" color="primary" sx={{ fontWeight: 700 }}>404</Typography>
      <Typography variant="h6" sx={{ mb: 3 }}>Страница не найдена</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Возможно, страница была удалена или вы ошиблись адресом.
      </Typography>
      <Button component={Link} to="/" variant="contained" startIcon={<HomeIcon />}>
        На главную
      </Button>
    </Box>
  )
}
