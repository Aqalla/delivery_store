import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1B7F4B',
      dark: '#14653B',
      light: '#4CAF7D',
      contrastText: '#fff',
    },
    secondary: {
      main: '#F2A93B',
      contrastText: '#fff',
    },
    background: {
      default: '#F6F8F7',
      paper: '#ffffff',
    },
    success: { main: '#2E9E5B' },
    warning: { main: '#E8A13D' },
    error: { main: '#D64545' },
    info: { main: '#3E8EDE' },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Roboto", "Segoe UI", system-ui, -apple-system, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          boxShadow: '0 1px 3px rgba(16, 42, 30, 0.08)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(90deg, #14653B 0%, #1B7F4B 100%)',
          boxShadow: '0 2px 8px rgba(20, 101, 59, 0.25)',
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 500 },
      },
    },
  },
})

export default theme
