import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/base.css'
import { ThemeProvider } from './theme/ThemeProvider'
import { BrandProvider } from './theme/BrandProvider'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <BrandProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </BrandProvider>
    </ThemeProvider>
  </StrictMode>,
)
