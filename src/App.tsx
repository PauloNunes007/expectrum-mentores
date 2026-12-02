import { Navigate, Route, Routes } from 'react-router-dom'
import { StyleGuidePage } from './pages/style-guide/StyleGuidePage'
import { StudentLayout } from './features/aluno/StudentLayout'
import { HomePage } from './features/aluno/HomePage'
import { TrackPage } from './features/aluno/TrackPage'
import { ProfilePage } from './features/aluno/ProfilePage'
import { GoalsPage } from './features/aluno/GoalsPage'
import { CheckinPage } from './features/aluno/CheckinPage'
import { MaterialsPage } from './features/aluno/MaterialsPage'
import { MuralPage } from './features/aluno/MuralPage'
import { TrackOverviewPage } from './features/aluno/TrackOverviewPage'
import { MentorLayout } from './features/mentor/MentorLayout'
import { DashboardPage } from './features/mentor/DashboardPage'
import { StudentPage } from './features/mentor/StudentPage'
import { SettingsPage } from './features/mentor/SettingsPage'
import { PlannedPage } from './features/mentor/PlannedPage'
import { EntryPage } from './pages/EntryPage'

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
        <Route path="materiais" element={<MaterialsPage />} />
        <Route path="mural" element={<MuralPage />} />
        <Route path="checkin" element={<CheckinPage />} />
        <Route path="trilha" element={<TrackOverviewPage />} />
        <Route path="perfil" element={<ProfilePage />} />
      </Route>

      {/* Mentor */}
      <Route path="/mentor" element={<MentorLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="alunos/:id" element={<StudentPage />} />
        <Route path="metas" element={<PlannedPage title="Metas da semana" description="Aqui você vai montar a semana de cada aluno, com dia e tempo de cada meta, e duplicar a semana anterior." />} />
        <Route path="materiais" element={<PlannedPage title="Materiais" description="Aqui você vai subir PDFs ou colar links e enviar para um ou vários alunos." />} />
        <Route path="mural" element={<PlannedPage title="Mural" description="Aqui você vai publicar avisos para todos os alunos ou para um aluno só." />} />
        <Route path="configuracoes" element={<SettingsPage />} />
      </Route>

      {/* Provisória até existir login */}
      <Route path="/" element={<EntryPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
