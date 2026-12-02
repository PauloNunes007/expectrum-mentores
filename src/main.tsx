import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/base.css'
import { ThemeProvider } from './theme/ThemeProvider'
import { BrandProvider } from './theme/BrandProvider'
import { AuthProvider } from './auth/AuthProvider'
import { App } from './App'

// Limpa dados antigos do modo de exemplo, que ficavam guardados no navegador
// e apareciam para qualquer conta aberta nele.
try {
  Object.keys(localStorage)
    .filter((k) => k.startsWith('exemplo:'))
    .forEach((k) => localStorage.removeItem(k))
} catch {
  /* sem armazenamento */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <BrandProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </BrandProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
