import type { ReactNode } from 'react'
import { CalendarCheck, LineChart, Megaphone } from 'lucide-react'
import { Brand } from '../components/nav'
import './auth.css'

interface Props {
  title: string
  description?: ReactNode
  children: ReactNode
  /** Conteúdo do painel azul (ex.: quem convidou). */
  aside?: ReactNode
}

/**
 * Layout das telas de entrada: painel da marca + formulário.
 * Computador: lado a lado. Celular: painel compacto em cima.
 */
export function AuthLayout({ title, description, children, aside }: Props) {
  return (
    <div className="auth">
      <aside className="auth__panel">
        <div className="auth__brand">
          <Brand />
        </div>
        <div className="auth__panel-body">
          {aside ?? (
            <>
              <p className="auth__panel-title">Sua preparação, organizada com o seu mentor.</p>
              <ul className="auth__points">
                <li>
                  <CalendarCheck aria-hidden="true" /> Metas da semana, dia a dia
                </li>
                <li>
                  <LineChart aria-hidden="true" /> Horas, consistência e evolução
                </li>
                <li>
                  <Megaphone aria-hidden="true" /> Avisos e materiais do mentor
                </li>
              </ul>
            </>
          )}
        </div>
      </aside>
      <main className="auth__main">
        <div className="auth__box">
          <header className="auth__header">
            <h1 className="auth__title">{title}</h1>
            {description && <p className="auth__description">{description}</p>}
          </header>
          {children}
        </div>
      </main>
    </div>
  )
}
