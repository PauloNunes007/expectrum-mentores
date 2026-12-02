/**
 * Telas de entrada: entrar, criar conta (mentor), convite (aluno),
 * esqueci a senha, nova senha e vincular a um mentor.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, LogOut, MailCheck } from 'lucide-react'
import { Button, Field, PasswordInput, Skeleton, TextInput } from '../components/ui'
import { supabase } from '../lib/supabase'
import { authErrorMessage, useAuth } from './AuthProvider'
import { AuthLayout } from './AuthLayout'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const homeFor = (role: 'mentor' | 'aluno') => (role === 'mentor' ? '/mentor' : '/aluno')

function Alert({ tone, children }: { tone: 'error' | 'ok' | 'info'; children: ReactNode }) {
  const Icon = tone === 'error' ? AlertCircle : tone === 'ok' ? CheckCircle2 : MailCheck
  return (
    <div className={`auth-alert auth-alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

/* =========================================================
   Entrar
   ========================================================= */
export function LoginPage() {
  const { session, profile, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  if (!loading && session && profile) return <Navigate to={homeFor(profile.role)} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!EMAIL_RE.test(email.trim())) next.email = 'Digite seu e-mail completo. Ex.: nome@email.com'
    if (!password) next.password = 'Digite sua senha.'
    setErrors(next)
    if (next.email || next.password) return
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setErrors({ form: authErrorMessage(error.message) })
  }

  return (
    <AuthLayout title="Entrar" description="Que bom ver você de novo.">
      <form className="auth-form" onSubmit={submit} noValidate>
        {errors.form && <Alert tone="error">{errors.form}</Alert>}
        <Field label="E-mail" error={errors.email}>
          <TextInput type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Senha" error={errors.password}>
          <PasswordInput autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <p className="auth-form__row">
          <Link to="/recuperar-senha">Esqueci minha senha</Link>
        </p>
        <Button type="submit" size="lg" fullWidth loading={busy}>
          Entrar
        </Button>
      </form>
      <div className="auth-form__links">
        <p>
          É mentor e ainda não tem conta? <Link to="/cadastro">Criar conta de mentor</Link>
        </p>
        <p>É aluno? Use o link de convite que seu mentor enviou.</p>
      </div>
    </AuthLayout>
  )
}

/* =========================================================
   Formulário de cadastro (mentor ou aluno com convite)
   ========================================================= */
function SignupForm({ role, inviteCode, submitLabel }: { role: 'mentor' | 'aluno'; inviteCode?: string; submitLabel: string }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (name.trim().length < 2) next.name = 'Digite seu nome.'
    if (!EMAIL_RE.test(email.trim())) next.email = 'Digite seu e-mail completo. Ex.: nome@email.com'
    if (password.length < 8) next.password = 'Use pelo menos 8 caracteres.'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim(), role, ...(inviteCode ? { invite_code: inviteCode } : {}) },
        emailRedirectTo: `${window.location.origin}/entrar`,
      },
    })
    setBusy(false)
    if (error) return setErrors({ form: authErrorMessage(error.message) })
    // Com confirmação de e-mail ligada, não há sessão até a pessoa confirmar.
    if (!data.session) setConfirmEmail(email.trim())
  }

  if (confirmEmail)
    return (
      <Alert tone="info">
        <strong>Falta só confirmar seu e-mail.</strong> Enviamos um link para <strong>{confirmEmail}</strong>. Abra o e-mail
        (veja também o spam) e clique no link para entrar.
      </Alert>
    )

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      {errors.form && <Alert tone="error">{errors.form}</Alert>}
      <Field label="Seu nome" error={errors.name}>
        <TextInput autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
      </Field>
      <Field label="E-mail" error={errors.email}>
        <TextInput type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Senha" error={errors.password} hint={errors.password ? undefined : 'Pelo menos 8 caracteres.'}>
        <PasswordInput autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Button type="submit" size="lg" fullWidth loading={busy}>
        {submitLabel}
      </Button>
    </form>
  )
}

/* =========================================================
   Criar conta de mentor
   ========================================================= */
export function SignupPage() {
  const { session, profile, loading } = useAuth()
  if (!loading && session && profile) return <Navigate to={homeFor(profile.role)} replace />
  return (
    <AuthLayout title="Criar conta de mentor" description="Acompanhe seus alunos com metas, materiais e o radar de abandono.">
      <SignupForm role="mentor" submitLabel="Criar conta" />
      <div className="auth-form__links">
        <p>
          Já tem conta? <Link to="/entrar">Entrar</Link>
        </p>
      </div>
    </AuthLayout>
  )
}

/* =========================================================
   Convite (aluno)
   ========================================================= */
interface InviteInfo {
  mentor_name: string
  brand_name: string
}

export function InvitePage() {
  const { code = '' } = useParams()
  const { session, profile, loading, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const [info, setInfo] = useState<InviteInfo | null | 'loading' | 'error'>('loading')
  const [acceptError, setAcceptError] = useState<string | null>(null)
  const [accepting, setAccepting] = useState(false)

  useEffect(() => {
    supabase.rpc('invite_info', { invite_code: code }).then(({ data, error }) => {
      if (error) return setInfo('error')
      setInfo((data as InviteInfo[])?.[0] ?? null)
    })
  }, [code])

  // Aluno já vinculado (ex.: acabou de criar a conta por este convite): vai direto para a área dele.
  if (!loading && session && profile?.role === 'aluno' && profile.mentor_id) return <Navigate to="/aluno" replace />

  const who = info && typeof info === 'object' ? info.brand_name || info.mentor_name : ''
  const aside =
    info && typeof info === 'object' ? (
      <div className="invite-card">
        <p className="invite-card__label">Convite</p>
        <p className="invite-card__name">{info.mentor_name} convidou você</p>
        {info.brand_name && <p className="invite-card__text">para a {info.brand_name}.</p>}
      </div>
    ) : undefined

  if (info === 'loading' || loading)
    return (
      <AuthLayout title="Abrindo convite…">
        <Skeleton shape="block" height="14rem" />
      </AuthLayout>
    )

  if (info === 'error' || info === null)
    return (
      <AuthLayout title="Convite inválido" description="Este link não funciona mais. Ele pode ter sido usado ou expirado.">
        <Alert tone="error">Peça um novo link de convite ao seu mentor.</Alert>
        <div className="auth-form__links">
          <p>
            Já tem conta? <Link to="/entrar">Entrar</Link>
          </p>
        </div>
      </AuthLayout>
    )

  // Já conectado
  if (session && profile) {
    if (profile.role === 'mentor')
      return (
        <AuthLayout title="Você já está conectado" aside={aside}>
          <Alert tone="info">
            Convites são para alunos. Saia da sua conta de mentor para usar este link.
          </Alert>
          <Button variant="secondary" iconLeft={<LogOut />} onClick={() => signOut()}>
            Sair da conta
          </Button>
        </AuthLayout>
      )
    return (
      <AuthLayout title={`Entrar na mentoria de ${who}`} aside={aside}>
        {acceptError && <Alert tone="error">{acceptError}</Alert>}
        <Button
          size="lg"
          fullWidth
          loading={accepting}
          onClick={async () => {
            setAccepting(true)
            const { error } = await supabase.rpc('accept_invite', { invite_code: code })
            setAccepting(false)
            if (error) return setAcceptError(error.message)
            await refreshProfile()
            navigate('/aluno', { replace: true })
          }}
        >
          Aceitar convite
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Crie sua conta" description={`Você vai acompanhar suas metas com ${who}.`} aside={aside}>
      <SignupForm role="aluno" inviteCode={code} submitLabel="Criar conta e entrar" />
      <div className="auth-form__links">
        <p>
          Já tem conta? <Link to="/entrar">Entre</Link> e abra este link de novo.
        </p>
      </div>
    </AuthLayout>
  )
}

/* =========================================================
   Aluno sem mentor: digitar o código
   ========================================================= */
export function LinkMentorPage() {
  const { profile, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (profile?.role === 'mentor') return <Navigate to="/mentor" replace />
  if (profile?.mentor_id) return <Navigate to="/aluno" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (code.trim().length < 4) return setError('Digite o código que seu mentor enviou.')
    setBusy(true)
    const { error: err } = await supabase.rpc('accept_invite', { invite_code: code })
    setBusy(false)
    if (err) return setError(err.message)
    await refreshProfile()
    navigate('/aluno', { replace: true })
  }

  return (
    <AuthLayout title="Falta o código do seu mentor" description="Sua conta ainda não está ligada a um mentor. Digite o código de convite que ele enviou.">
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field label="Código de convite" error={error ?? undefined}>
          <TextInput value={code} onChange={(e) => { setError(null); setCode(e.target.value.toUpperCase()) }} placeholder="Ex.: 7F3A9C21" maxLength={12} autoCapitalize="characters" />
        </Field>
        <Button type="submit" size="lg" fullWidth loading={busy}>
          Vincular ao mentor
        </Button>
      </form>
      <Button variant="ghost" iconLeft={<LogOut />} onClick={() => signOut()}>
        Sair da conta
      </Button>
    </AuthLayout>
  )
}

/* =========================================================
   Esqueci a senha / nova senha
   ========================================================= */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) return setError('Digite seu e-mail completo. Ex.: nome@email.com')
    setBusy(true)
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/nova-senha` })
    setBusy(false)
    if (err) return setError(authErrorMessage(err.message))
    setSent(true)
  }

  return (
    <AuthLayout title="Recuperar senha" description="Enviamos um link para você criar uma senha nova.">
      {sent ? (
        <Alert tone="ok">
          Se existir uma conta com <strong>{email.trim()}</strong>, o link chega em alguns minutos. Veja também o spam.
        </Alert>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <Field label="E-mail" error={error ?? undefined}>
            <TextInput type="email" autoComplete="email" value={email} onChange={(e) => { setError(null); setEmail(e.target.value) }} />
          </Field>
          <Button type="submit" size="lg" fullWidth loading={busy}>
            Enviar link
          </Button>
        </form>
      )}
      <div className="auth-form__links">
        <p>
          <Link to="/entrar">Voltar para entrar</Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export function ResetPasswordPage() {
  const { session, profile, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (loading)
    return (
      <AuthLayout title="Nova senha">
        <Skeleton shape="block" height="10rem" />
      </AuthLayout>
    )
  if (!session)
    return (
      <AuthLayout title="Link expirado" description="Este link de nova senha não é mais válido.">
        <Button onClick={() => navigate('/recuperar-senha')}>Pedir um novo link</Button>
      </AuthLayout>
    )

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 8) return setError('Use pelo menos 8 caracteres.')
    setBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) return setError(authErrorMessage(err.message))
    navigate(profile ? homeFor(profile.role) : '/', { replace: true })
  }

  return (
    <AuthLayout title="Crie uma senha nova">
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field label="Nova senha" error={error ?? undefined} hint={error ? undefined : 'Pelo menos 8 caracteres.'}>
          <PasswordInput autoComplete="new-password" value={password} onChange={(e) => { setError(null); setPassword(e.target.value) }} />
        </Field>
        <Button type="submit" size="lg" fullWidth loading={busy}>
          Salvar senha
        </Button>
      </form>
    </AuthLayout>
  )
}
