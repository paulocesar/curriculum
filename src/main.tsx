import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Root from './Root.tsx'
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
      <Root />
    </ThemeProvider>
  </StrictMode>,
)
