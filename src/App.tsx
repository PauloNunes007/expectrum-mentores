import { Navigate, Route, Routes } from 'react-router-dom'
import { StyleGuidePage } from './pages/style-guide/StyleGuidePage'

/** Rotas. As telas do produto entram nas próximas etapas. */
export function App() {
  return (
    <Routes>
      <Route path="/style-guide" element={<StyleGuidePage />} />
      <Route path="*" element={<Navigate to="/style-guide" replace />} />
    </Routes>
  )
}
