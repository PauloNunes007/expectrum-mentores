import { Navigate, Route, Routes } from 'react-router-dom'
import { StyleGuidePage } from './pages/style-guide/StyleGuidePage'
import { StudentLayout } from './features/aluno/StudentLayout'
import { HomePage } from './features/aluno/HomePage'
import { TrackPage } from './features/aluno/TrackPage'
import { ProfilePage } from './features/aluno/ProfilePage'
import { ComingSoonPage } from './features/aluno/ComingSoonPage'
import { GoalsPage } from './features/aluno/GoalsPage'
import { CheckinPage } from './features/aluno/CheckinPage'
import { TrackOverviewPage } from './features/aluno/TrackOverviewPage'

/** Rotas do site. */
export function App() {
  return (
    <Routes>
      <Route path="/style-guide" element={<StyleGuidePage />} />

      {/* Aluno */}
      <Route path="/aluno/trilha/editar" element={<TrackPage />} />
      <Route path="/aluno" element={<StudentLayout />}>
        <Route index element={<HomePage />} />
        <Route path="metas" element={<GoalsPage />} />
        <Route path="materiais" element={<ComingSoonPage title="Materiais" />} />
        <Route path="checkin" element={<CheckinPage />} />
        <Route path="trilha" element={<TrackOverviewPage />} />
        <Route path="perfil" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/aluno" replace />} />
    </Routes>
  )
}
