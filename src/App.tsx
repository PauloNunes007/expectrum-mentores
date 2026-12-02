import { Suspense, lazy, type ComponentType } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PageFallback } from './components/ui/PageFallback'
import { StudentLayout } from './features/aluno/StudentLayout'
import { MentorLayout } from './features/mentor/MentorLayout'
import { ForgotPasswordPage, InvitePage, LinkMentorPage, LoginPage, ResetPasswordPage, SignupPage } from './auth/AuthPages'
import { HomeRedirect, RequireRole } from './auth/RequireRole'

/** Carrega o código de cada tela só quando ela é aberta (o site fica leve no celular). */
function page<K extends string>(loader: () => Promise<Record<K, ComponentType>>, name: K) {
  return lazy(() => loader().then((m) => ({ default: m[name] })))
}
const StyleGuidePage = page(() => import('./pages/style-guide/StyleGuidePage'), 'StyleGuidePage')
const HomePage = page(() => import('./features/aluno/HomePage'), 'HomePage')
const TrackPage = page(() => import('./features/aluno/TrackPage'), 'TrackPage')
const ProfilePage = page(() => import('./features/aluno/ProfilePage'), 'ProfilePage')
const GoalsPage = page(() => import('./features/aluno/GoalsPage'), 'GoalsPage')
const CheckinPage = page(() => import('./features/aluno/CheckinPage'), 'CheckinPage')
const MaterialsPage = page(() => import('./features/aluno/MaterialsPage'), 'MaterialsPage')
const MuralPage = page(() => import('./features/aluno/MuralPage'), 'MuralPage')
const TrackOverviewPage = page(() => import('./features/aluno/TrackOverviewPage'), 'TrackOverviewPage')
const DashboardPage = page(() => import('./features/mentor/DashboardPage'), 'DashboardPage')
const StudentPage = page(() => import('./features/mentor/StudentPage'), 'StudentPage')
const SettingsPage = page(() => import('./features/mentor/SettingsPage'), 'SettingsPage')
const WeekBuilderPage = page(() => import('./features/mentor/WeekBuilderPage'), 'WeekBuilderPage')
const LibraryPage = page(() => import('./features/mentor/LibraryPage'), 'LibraryPage')
const ListsPage = page(() => import('./features/mentor/listas/ListsPage'), 'ListsPage')
const ListEditorPage = page(() => import('./features/mentor/listas/ListEditorPage'), 'ListEditorPage')
const CatalogPage = page(() => import('./features/mentor/CatalogPage'), 'CatalogPage')
const MentorMuralPage = page(() => import('./features/mentor/MentorMuralPage'), 'MentorMuralPage')

/** Rotas do site. */
export function App() {
  return (
    <Routes>
      <Route path="/style-guide" element={<Suspense fallback={<PageFallback />}><StyleGuidePage /></Suspense>} />

      {/* Aluno */}
      <Route path="/aluno/trilha/editar" element={<RequireRole role="aluno"><Suspense fallback={<PageFallback />}><TrackPage /></Suspense></RequireRole>} />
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
        <Route path="atividades" element={<ListsPage />} />
        <Route path="atividades/listas/:id" element={<ListEditorPage />} />
        <Route path="atividades/materiais" element={<LibraryPage />} />
        <Route path="atividades/catalogo" element={<CatalogPage />} />
        {/* endereços antigos continuam funcionando */}
        <Route path="materiais" element={<Navigate to="/mentor/atividades/materiais" replace />} />
        <Route path="mural" element={<MentorMuralPage />} />
        <Route path="catalogo" element={<Navigate to="/mentor/atividades/catalogo" replace />} />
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
