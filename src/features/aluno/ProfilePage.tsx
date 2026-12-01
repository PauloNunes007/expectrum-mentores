import { useNavigate } from 'react-router-dom'
import { Map } from 'lucide-react'
import { Button, Card, CardHeader, PageHeader } from '../../components/ui'
import { ThemeToggle } from '../../components/nav'

/** Perfil (parcial nesta etapa): aparência e atalho para a trilha. */
export function ProfilePage() {
  const navigate = useNavigate()
  return (
    <div className="home">
      <PageHeader title="Perfil" description="Preferências da sua conta." />
      <div className="profile-grid">
      <Card as="section">
        <CardHeader title="Aparência" description="Automático segue o tema do seu celular ou computador." level={2} />
        <div className="student-spacer" />
        <ThemeToggle alwaysLabels />
      </Card>
      <Card as="section">
        <CardHeader title="Trilha" description="Vestibulares, foco, curso e horas por dia." level={2} />
        <div className="student-spacer" />
        <Button variant="secondary" iconLeft={<Map />} onClick={() => navigate('/aluno/trilha/editar')}>
          Editar trilha
        </Button>
      </Card>
      </div>
    </div>
  )
}
