import type { ReactNode } from 'react'
import { CheckCircle2, AlertTriangle, CircleSlash, Circle, CircleDot, CircleCheck } from 'lucide-react'
import { cx } from './cx'
import './Badge.css'

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

interface BadgeProps {
  tone?: BadgeTone
  icon?: ReactNode
  children: ReactNode
  className?: string
}

/** Selo genérico. A cor nunca é a única pista: sempre há texto (e de preferência ícone). */
export function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span className={cx('badge', `badge--${tone}`, className)}>
      {icon}
      {children}
    </span>
  )
}

/* ---------- Status do aluno no radar do mentor ---------- */
export type StudentStatus = 'em-dia' | 'atencao' | 'sumido'

const studentStatus: Record<StudentStatus, { label: string; tone: BadgeTone; icon: ReactNode }> = {
  'em-dia': { label: 'Em dia', tone: 'success', icon: <CheckCircle2 aria-hidden="true" /> },
  atencao: { label: 'Atenção', tone: 'warning', icon: <AlertTriangle aria-hidden="true" /> },
  sumido: { label: 'Sumido', tone: 'danger', icon: <CircleSlash aria-hidden="true" /> },
}

export function StatusBadge({ status }: { status: StudentStatus }) {
  const s = studentStatus[status]
  return (
    <Badge tone={s.tone} icon={s.icon}>
      {s.label}
    </Badge>
  )
}

/* ---------- Status de um material enviado ---------- */
export type MaterialStatus = 'nao-aberto' | 'aberto' | 'concluido'

const materialStatus: Record<MaterialStatus, { label: string; tone: BadgeTone; icon: ReactNode }> = {
  'nao-aberto': { label: 'Não aberto', tone: 'neutral', icon: <Circle aria-hidden="true" /> },
  aberto: { label: 'Aberto', tone: 'info', icon: <CircleDot aria-hidden="true" /> },
  concluido: { label: 'Concluído', tone: 'success', icon: <CircleCheck aria-hidden="true" /> },
}

export function MaterialStatusBadge({ status }: { status: MaterialStatus }) {
  const s = materialStatus[status]
  return (
    <Badge tone={s.tone} icon={s.icon}>
      {s.label}
    </Badge>
  )
}
