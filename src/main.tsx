import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import App from './App.tsx'
import './print.css'

const themeLight = createTheme({
  palette: {
    mode: "light",
    background: {
      default: "#f2f2f2",
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={themeLight}>
      <CssBaseline />
      <Container maxWidth="md" sx={{
        backgroundColor: "white",
        mt: 4,
        mb:4,
        p: 3,
        borderRadius: 3,
      }} >
        <Box>
          <App />
        </Box>
      </Container>
    </ThemeProvider>
  </StrictMode>,
)
