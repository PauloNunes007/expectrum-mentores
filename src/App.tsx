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
import { WeekBuilderPage } from './features/mentor/WeekBuilderPage'
import { LibraryPage } from './features/mentor/LibraryPage'
import { MentorMuralPage } from './features/mentor/MentorMuralPage'
import { ForgotPasswordPage, InvitePage, LinkMentorPage, LoginPage, ResetPasswordPage, SignupPage } from './auth/AuthPages'
import { HomeRedirect, RequireRole } from './auth/RequireRole'

/** Rotas do site. */
export function App() {
  return (
    <Routes>
      <Route path="/style-guide" element={<StyleGuidePage />} />

      {/* Aluno */}
      <Route path="/aluno/trilha/editar" element={<RequireRole role="aluno"><TrackPage /></RequireRole>} />
      <Route path="/aluno" element={<RequireRole role="aluno"><StudentLayout /></RequireRole>}>
        <Route index element={<HomePage />} />
        <Route path="metas" element={<GoalsPage />} />
        <Route path="materiais" element={<MaterialsPage />} />
        <Route path="mural" element={<MuralPage />} />
        <Route path="checkin" element={<CheckinPage />} />
        <Route path="trilha" element={<TrackOverviewPage />} />
        <Route path="perfil" element={<ProfilePage />} />
      </Route>

      {/* Mentor */}
      <Route path="/mentor" element={<RequireRole role="mentor"><MentorLayout /></RequireRole>}>
        <Route index element={<DashboardPage />} />
        <Route path="alunos/:id" element={<StudentPage />} />
        <Route path="metas" element={<WeekBuilderPage />} />
        <Route path="materiais" element={<LibraryPage />} />
        <Route path="mural" element={<MentorMuralPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
      </Route>

      {/* Entrada e conta */}
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/entrar" element={<LoginPage />} />
      <Route path="/cadastro" element={<SignupPage />} />
      <Route path="/convite/:code" element={<InvitePage />} />
      <Route path="/vincular" element={<LinkMentorPage />} />
      <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
      <Route path="/nova-senha" element={<ResetPasswordPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
