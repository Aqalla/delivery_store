import { useEffect, useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import SearchIcon from '@mui/icons-material/Search'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { imageUrl } from '../services/api'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [anchorEl, setAnchorEl] = useState(null)
  const [search, setSearch] = useState(searchParams.get('q') || '')

  const onCatalog = location.pathname === '/catalog'

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [location.search, searchParams])

  const submitSearch = (e) => {
    e.preventDefault()
    const q = search.trim()
    if (onCatalog) {
      const next = new URLSearchParams(searchParams)
      if (q) next.set('q', q)
      else next.delete('q')
      setSearchParams(next, { replace: true })
    } else {
      navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog')
    }
  }

  const handleLogout = () => {
    logout()
    setAnchorEl(null)
    navigate('/')
  }

  const searchField = (
    <Box component="form" onSubmit={submitSearch} sx={{ flexGrow: 1, maxWidth: 520, mx: { xs: 0, sm: 2 } }}>
      <TextField
        fullWidth
        size="small"
        placeholder="Поиск товаров..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            sx: { bgcolor: 'rgba(255,255,255,0.95)', borderRadius: 2 },
          },
        }}
      />
    </Box>
  )

  return (
    <AppBar position="sticky">
      <Toolbar sx={{ gap: 1, flexWrap: 'wrap', py: { xs: 0.5, sm: 0 } }}>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{
            color: 'inherit',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            fontWeight: 700,
            mr: { xs: 'auto', sm: 0 },
          }}
        >
          <LocalShippingIcon />
          Delivery Store
        </Typography>
        <Box sx={{ display: { xs: 'none', sm: 'block' }, flexGrow: 1 }}>
          {searchField}
        </Box>
        <Button color="inherit" component={Link} to="/catalog" size="small" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
          Каталог
        </Button>
        <IconButton color="inherit" component={Link} to="/cart" aria-label="Корзина">
          <Badge badgeContent={count} color="error">
            <ShoppingCartIcon />
          </Badge>
        </IconButton>
        {user ? (
          <>
            <IconButton color="inherit" onClick={(e) => setAnchorEl(e.currentTarget)} aria-label="Меню пользователя">
              {user.avatar ? (
                <Avatar src={imageUrl(user.avatar)} sx={{ width: 32, height: 32 }} />
              ) : (
                <AccountCircleIcon />
              )}
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem disabled>{user.username}</MenuItem>
              <MenuItem component={Link} to="/profile" onClick={() => setAnchorEl(null)}>Профиль</MenuItem>
              <MenuItem component={Link} to="/orders" onClick={() => setAnchorEl(null)}>Мои заказы</MenuItem>
              <MenuItem onClick={handleLogout}>Выйти</MenuItem>
            </Menu>
          </>
        ) : (
          <>
            <Button color="inherit" component={Link} to="/login" size="small">Вход</Button>
            <Button
              color="inherit"
              variant="outlined"
              component={Link}
              to="/register"
              size="small"
              sx={{ borderColor: 'rgba(255,255,255,0.6)', '&:hover': { borderColor: '#fff' } }}
            >
              Регистрация
            </Button>
          </>
        )}
      </Toolbar>
      <Box sx={{ display: { xs: 'block', sm: 'none' }, px: 1.5, pb: 1 }}>
        {searchField}
      </Box>
    </AppBar>
  )
}
