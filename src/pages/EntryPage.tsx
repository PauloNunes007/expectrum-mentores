/**
 * TEMPORÁRIA: escolha de visão (aluno ou mentor) enquanto o login não existe.
 * Quando o Supabase estiver ligado, esta tela vira a tela de entrar.
 */
import { Link } from 'react-router-dom'
import { ArrowRight, GraduationCap, Users } from 'lucide-react'
import { Brand } from '../components/nav'
import './entry.css'

export function EntryPage() {
  return (
    <main className="entry">
      <div className="entry__box">
        <Brand />
        <h1 className="entry__title">Como você quer ver a plataforma?</h1>
        <p className="entry__sub">Tela provisória para testes, até o login ficar pronto. Todos os dados são de exemplo.</p>
        <div className="entry__options">
          <Link to="/aluno" className="entry__option">
            <span className="entry__icon" aria-hidden="true">
              <GraduationCap />
            </span>
            <span className="entry__text">
              <strong>Aluno</strong>
              <span>Metas do dia, trilha, materiais e check-in.</span>
            </span>
            <ArrowRight className="entry__arrow" aria-hidden="true" />
          </Link>
          <Link to="/mentor" className="entry__option">
            <span className="entry__icon" aria-hidden="true">
              <Users />
            </span>
            <span className="entry__text">
              <strong>Mentor</strong>
              <span>Radar dos alunos, fichas e regras.</span>
            </span>
            <ArrowRight className="entry__arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  )
}
