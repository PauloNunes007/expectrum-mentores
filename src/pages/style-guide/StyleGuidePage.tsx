/**
 * Página interna /style-guide: mostra tokens e componentes base nos dois
 * temas, lado a lado, para aprovação visual. Não é uma tela do produto.
 */
import { useState, type ReactNode } from 'react'
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  FileText,
  Home,
  LayoutDashboard,
  Link2,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Target,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { LetterPicker } from '../../components/ui/LetterPicker'
import { MathText } from '../../components/ui/MathText'
import {
  Autocomplete,
  Badge,
  Button,
  Card,
  CardDivider,
  CardFooter,
  CardHeader,
  Checkbox,
  ChoiceCard,
  Dialog,
  ErrorState,
  NumberStepper,
  ProgressRing,
  RatingScale,
  PageHeader,
  PageSection,
  Skeleton,
  EmptyState,
  Field,
  IconButton,
  MaterialStatusBadge,
  ProgressBar,
  Select,
  Stat,
  StatusBadge,
  Tabs,
  Textarea,
  TextInput,
} from '../../components/ui'
import { Brand, BottomNav, Sidebar, ThemeToggle, TopBar, type NavItem } from '../../components/nav'
import { ContrastTable } from './ContrastTable'
import { EXAMPLE } from './examples'
import './StyleGuidePage.css'

/* ---------- Estrutura da página ---------- */

const sections = [
  { id: 'cores', title: 'Cores e contraste' },
  { id: 'tipografia', title: 'Tipografia' },
  { id: 'espacos', title: 'Espaçamento, cantos e sombras' },
  { id: 'estrutura', title: 'Estrutura de página' },
  { id: 'botoes', title: 'Botões' },
  { id: 'campos', title: 'Campos de formulário' },
  { id: 'cartoes', title: 'Cartões' },
  { id: 'abas', title: 'Abas' },
  { id: 'progresso', title: 'Barra de progresso' },
  { id: 'selos', title: 'Selos de status' },
  { id: 'vazio', title: 'Estado vazio' },
  { id: 'escolhas', title: 'Escolhas, carregamento e erro' },
  { id: 'navegacao', title: 'Navegação' },
  { id: 'questoes', title: 'Questões e gabarito' },
]

/** Renderiza o mesmo conteúdo no tema claro e no escuro, lado a lado. */
function BothThemes({ render }: { render: (theme: 'light' | 'dark') => ReactNode }) {
  return (
    <div className="sg-both">
      {(['light', 'dark'] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="sg-panel">
          <p className="sg-panel__label">{theme === 'light' ? 'Tema claro' : 'Tema escuro'}</p>
          {render(theme)}
        </div>
      ))}
    </div>
  )
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="sg-section" aria-labelledby={`${id}-titulo`}>
      <header className="sg-section__header">
        <h2 id={`${id}-titulo`}>{title}</h2>
        {intro && <p>{intro}</p>}
      </header>
      {children}
    </section>
  )
}

function Row({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="sg-row-wrap">
      {label && <p className="sg-row-label">{label}</p>}
      <div className="sg-row">{children}</div>
    </div>
  )
}

/* ---------- Demonstrações ---------- */

const swatches = [
  { token: '--color-bg', name: 'Fundo' },
  { token: '--color-surface', name: 'Cartão' },
  { token: '--color-surface-muted', name: 'Superfície de apoio' },
  { token: '--color-primary', name: 'Ação principal' },
  { token: '--color-accent', name: 'Destaque (azul céu)' },
  { token: '--color-text', name: 'Texto' },
  { token: '--color-text-muted', name: 'Texto secundário' },
  { token: '--color-border', name: 'Borda' },
  { token: '--color-success-solid', name: 'Sucesso' },
  { token: '--color-warning-solid', name: 'Atenção' },
  { token: '--color-danger-solid', name: 'Alerta' },
]

function ColorsDemo() {
  return (
    <>
      <div className="sg-swatches">
        {swatches.map((s) => (
          <div key={s.token} className="sg-swatch">
            <span className="sg-swatch__color" style={{ background: `var(${s.token})` }} />
            <span className="sg-swatch__name">{s.name}</span>
            <code className="sg-swatch__token">{s.token}</code>
          </div>
        ))}
      </div>
      <ContrastTable />
    </>
  )
}

function TypographyDemo() {
  return (
    <div className="sg-type">
      <div>
        <p className="sg-meta">Número de destaque · Manrope 48</p>
        <p className="sg-type__display tabular">42 dias</p>
      </div>
      <div>
        <p className="sg-meta">Título de página · Manrope 28</p>
        <h1 className="sg-type__h1">Metas da semana</h1>
      </div>
      <div>
        <p className="sg-meta">Título de seção · Manrope 22</p>
        <h3 className="sg-type__h2">Materiais enviados</h3>
      </div>
      <div>
        <p className="sg-meta">Corpo · Inter 16</p>
        <p>Marque o que você cumpriu hoje. Seu mentor vê o progresso e ajusta a próxima semana.</p>
      </div>
      <div>
        <p className="sg-meta">Auxiliar · Inter 14</p>
        <p className="sg-type__small">Última atualização há 2 horas</p>
      </div>
      <div>
        <p className="sg-meta">Metadado · Inter 12, caixa alta</p>
        <p className="sg-type__eyebrow">Fase atual · Aprofundamento</p>
      </div>
    </div>
  )
}

const spaceTokens = ['1', '2', '3', '4', '6', '8', '12', '16']
const radiusTokens = [
  { token: '--radius-sm', label: 'sm · 6' },
  { token: '--radius-md', label: 'md · 8' },
  { token: '--radius-lg', label: 'lg · 12' },
  { token: '--radius-full', label: 'full' },
]

function SpacingDemo() {
  return (
    <div className="sg-stack">
      <Row label="Espaçamento (base 4 px)">
        <div className="sg-spaces">
          {spaceTokens.map((t) => (
            <div key={t} className="sg-space">
              <span className="sg-space__bar" style={{ width: `var(--space-${t})` }} />
              <code>space-{t}</code>
            </div>
          ))}
        </div>
      </Row>
      <Row label="Cantos">
        {radiusTokens.map((r) => (
          <div key={r.token} className="sg-radius" style={{ borderRadius: `var(${r.token})` }}>
            {r.label}
          </div>
        ))}
      </Row>
      <Row label="Sombras (discretas)">
        <div className="sg-shadow" style={{ boxShadow: 'var(--shadow-sm)' }}>
          shadow-sm
        </div>
        <div className="sg-shadow" style={{ boxShadow: 'var(--shadow-md)' }}>
          shadow-md
        </div>
      </Row>
    </div>
  )
}

function StructureDemo({ theme }: { theme: string }) {
  return (
    <div className="sg-stack">
      <PageHeader
        eyebrow="Terça-feira, 1 de dezembro"
        title="Título da página"
        description="Uma frase curta que diz o que a tela responde."
        actions={<Button variant="secondary">Ação</Button>}
      />
      <PageSection id={`sg-secao-${theme}`} title="Título de seção" description="Seções organizam sem caixas em volta">
        <p className="sg-muted">O espaço e o título separam os grupos de informação.</p>
      </PageSection>
      <div>
        <p className="sg-row-label">Número de destaque (token --text-display)</p>
        <p className="sg-display tabular">40</p>
      </div>
    </div>
  )
}

function ButtonsDemo() {
  return (
    <div className="sg-stack">
      <Row label="Variantes">
        <Button>Salvar metas</Button>
        <Button variant="secondary">Duplicar semana</Button>
        <Button variant="ghost">Cancelar</Button>
        <Button variant="danger" iconLeft={<Trash2 />}>
          Excluir
        </Button>
      </Row>
      <Row label="Tamanhos">
        <Button size="sm">Pequeno</Button>
        <Button size="md">Médio</Button>
        <Button size="lg">Grande</Button>
      </Row>
      <Row label="Com ícone, carregando e desativado">
        <Button iconLeft={<Plus />}>Nova meta</Button>
        <Button variant="secondary" iconRight={<ArrowRight />}>
          Continuar
        </Button>
        <Button loading>Salvando</Button>
        <Button disabled>Indisponível</Button>
        <IconButton label="Mais opções" icon={<MoreHorizontal />} />
        <IconButton label="Configurações" icon={<Settings />} variant="secondary" />
      </Row>
    </div>
  )
}

function FieldsDemo() {
  const [exam, setExam] = useState<string | null>(null)
  const [course, setCourse] = useState('')
  return (
    <div className="sg-form">
      <Field label="Nome completo" hint="Como seu mentor vai te ver na plataforma.">
        <TextInput placeholder="Digite seu nome" autoComplete="name" />
      </Field>
      <Field label="E-mail" error="Esse e-mail parece incompleto. Confira se tem @ e o domínio.">
        <TextInput type="email" defaultValue="aluno@" icon={<Mail />} />
      </Field>
      <Field label="Buscar aluno" optional>
        <TextInput type="search" placeholder="Nome ou e-mail" icon={<Search />} />
      </Field>
      <Field label="Vestibular principal">
        <Select
          value={exam}
          onChange={setExam}
          placeholder="Escolha um vestibular"
          options={[
            { value: 'enem', label: 'ENEM', description: 'Exame Nacional do Ensino Médio' },
            { value: 'fuvest', label: 'Fuvest', description: 'USP' },
            { value: 'unicamp', label: 'Unicamp' },
            { value: 'uerj', label: 'UERJ' },
          ]}
        />
      </Field>
      <Field label="Curso" hint="Lista de sugestões própria: digite “me” para ver.">
        <Autocomplete value={course} onChange={setCourse} suggestions={['Medicina', 'Medicina Veterinária', 'Direito', 'Engenharia']} placeholder="Ex.: Medicina" />
      </Field>
      <Field label="Qual foi sua maior dificuldade na semana?" optional>
        <Textarea placeholder="Escreva em poucas palavras" rows={4} />
      </Field>
      <Field label="Campo desativado">
        <TextInput defaultValue="Definido pelo mentor" disabled />
      </Field>
      <div>
        {EXAMPLE.goals.map((g) => (
          <Checkbox key={g.id} label={g.label} description={g.description} defaultChecked={g.done} />
        ))}
      </div>
    </div>
  )
}

function CardsDemo() {
  return (
    <div className="sg-stack">
      <Card>
        <CardHeader
          eyebrow="Semana de exemplo"
          title="Metas da semana"
          description="3 de 5 metas cumpridas"
          action={<StatusBadge status="em-dia" />}
        />
        <CardDivider />
        <ProgressBar label="Cumprimento da semana" value={60} />
        <CardFooter>
          <Button variant="ghost">Ver histórico</Button>
          <Button>Marcar metas</Button>
        </CardFooter>
      </Card>
      <div className="sg-grid-2">
        <Card variant="muted">
          <Stat label="Próxima prova" value="42 dias" detail="Exemplo de contagem" />
        </Card>
        <Card variant="outline">
          <Stat label="Questões na semana" value="128" detail="+18 em relação à anterior" />
        </Card>
      </div>
    </div>
  )
}

function TabsDemo() {
  return (
    <div className="sg-stack">
      <Tabs
        label="Seções do aluno"
        items={[
          { id: 'metas', label: 'Metas', icon: <Target />, content: <p className="sg-muted">Conteúdo da aba Metas.</p> },
          { id: 'historico', label: 'Histórico', icon: <CalendarCheck />, content: <p className="sg-muted">Conteúdo da aba Histórico.</p> },
          { id: 'materiais', label: 'Materiais', icon: <FileText />, count: 4, content: <p className="sg-muted">Conteúdo da aba Materiais.</p> },
        ]}
      />
      <Tabs
        variant="segmented"
        label="Período"
        items={[
          { id: 'semana', label: 'Semana', content: <p className="sg-muted">Visão da semana.</p> },
          { id: 'mes', label: 'Mês', content: <p className="sg-muted">Visão do mês.</p> },
          { id: 'tudo', label: 'Tudo', content: <p className="sg-muted">Visão completa.</p> },
        ]}
      />
    </div>
  )
}

function ProgressDemo() {
  return (
    <div className="sg-stack">
      <ProgressBar
        label="Metas da semana"
        value={EXAMPLE.progress.done}
        max={EXAMPLE.progress.total}
        valueText={`${EXAMPLE.progress.done} de ${EXAMPLE.progress.total}`}
      />
      <ProgressBar label="Meta concluída" value={100} tone="success" />
      <ProgressBar label="Abaixo do esperado" value={35} tone="warning" />
      <ProgressBar label="Compacta" value={70} size="sm" />
    </div>
  )
}

function BadgesDemo() {
  return (
    <div className="sg-stack">
      <Row label="Radar do mentor">
        <StatusBadge status="em-dia" />
        <StatusBadge status="atencao" />
        <StatusBadge status="sumido" />
      </Row>
      <Row label="Materiais">
        <MaterialStatusBadge status="nao-aberto" />
        <MaterialStatusBadge status="aberto" />
        <MaterialStatusBadge status="concluido" />
      </Row>
      <Row label="Genéricos">
        <Badge>Base</Badge>
        <Badge tone="info">Reta final</Badge>
        <Badge tone="info" icon={<Link2 aria-hidden="true" />}>
          Link
        </Badge>
      </Row>
    </div>
  )
}

function EmptyDemo() {
  return (
    <Card>
      <EmptyState
        icon={<Users />}
        title="Você ainda não tem alunos"
        description="Gere um link de convite e envie para seus alunos. Eles aparecem aqui assim que criarem a conta."
        action={<Button iconLeft={<Link2 />}>Gerar convite</Button>}
      />
    </Card>
  )
}

function DialogDemo() {
  const [open, setOpen] = useState(false)
  return (
    <Row label="Janela sobreposta (no celular abre de baixo para cima)">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Abrir janela
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Título da janela"
        description="Use para tarefas curtas, como registrar uma meta."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => setOpen(false)}>Confirmar</Button>
          </>
        }
      />
    </Row>
  )
}

function ChoicesDemo({ theme }: { theme: string }) {
  const [hours, setHours] = useState(4)
  const [rating, setRating] = useState<number | null>(3)
  return (
    <div className="sg-stack">
      <Row label="Cartões de escolha (vários / um só)">
        <div className="sg-form" style={{ width: '100%' }}>
          <ChoiceCard title="ENEM" description="Várias escolhas" defaultChecked />
          <ChoiceCard title="Fuvest" description="Várias escolhas" />
          <ChoiceCard type="radio" name={`sg-radio-${theme}`} title="Foco principal" description="Uma escolha só" defaultChecked aside={<Badge tone="info">Foco</Badge>} />
        </div>
      </Row>
      <RatingScale label="Escala de 1 a 5" labels={['Muito baixa', 'Baixa', 'Média', 'Alta', 'Muito alta']} value={rating} onChange={setRating} />
      <Row label="Anel de progresso">
        <ProgressRing percent={58} label="58% da semana">
          <strong className="tabular">58%</strong>
        </ProgressRing>
        <ProgressRing percent={30} label="30%" size="sm" />
      </Row>
      <NumberStepper label="Horas de estudo por dia" value={hours} onChange={setHours} min={1} max={14} unit={(v) => (v === 1 ? 'hora por dia' : 'horas por dia')} />
      <Row label="Carregando">
        <div className="sg-form" style={{ width: '100%' }}>
          <Skeleton width="40%" />
          <Skeleton />
          <Skeleton shape="block" height="4rem" />
        </div>
      </Row>
      <Card>
        <ErrorState size="compact" onRetry={() => undefined} />
      </Card>
      <DialogDemo />
    </div>
  )
}

const mentorNav: NavItem[] = [
  { to: '/mentor', label: 'Painel', icon: <LayoutDashboard /> },
  { to: '/mentor/alunos', label: 'Alunos', icon: <Users />, badge: 3 },
  { to: '/mentor/metas', label: 'Metas', icon: <Target /> },
  { to: '/mentor/materiais', label: 'Materiais', icon: <BookOpen /> },
  { to: '/mentor/configuracoes', label: 'Configurações', icon: <Settings /> },
]

const studentNav: NavItem[] = [
  { to: '/aluno', label: 'Início', icon: <Home /> },
  { to: '/aluno/metas', label: 'Metas', icon: <Target /> },
  { to: '/aluno/materiais', label: 'Materiais', icon: <BookOpen />, badge: 2 },
  { to: '/aluno/checkin', label: 'Check-in', icon: <ClipboardCheck /> },
  { to: '/aluno/perfil', label: 'Perfil', icon: <UserRound /> },
]

function NavigationDemo() {
  const [mentorPath, setMentorPath] = useState('/mentor')
  const [studentPath, setStudentPath] = useState('/aluno')
  return (
    <div className="sg-stack">
      <div>
        <p className="sg-row-label">Barra lateral — mentor, computador</p>
        <div className="sg-frame sg-frame--sidebar">
          <Sidebar items={mentorNav} currentPath={mentorPath} onNavigate={setMentorPath} />
          <div className="sg-frame__content">
            <p className="sg-muted">Área de conteúdo</p>
          </div>
        </div>
      </div>
      <div>
        <p className="sg-row-label">Barra superior + barra inferior — aluno, celular</p>
        <div className="sg-frame sg-frame--phone">
          <TopBar title="Início" leading={<Brand compact />} actions={<IconButton label="Notificações" icon={<CalendarCheck />} />} />
          <div className="sg-frame__content">
            <p className="sg-muted">Área de conteúdo</p>
          </div>
          <BottomNav items={studentNav} currentPath={studentPath} onNavigate={setStudentPath} />
        </div>
      </div>
    </div>
  )
}

/* ---------- Página ---------- */

function QuestionsDemo({ theme }: { theme: 'light' | 'dark' }) {
  const [key, setKey] = useState<string | null>('B')
  return (
    <div className="sg-stack">
      <div>
        <p className="field__label">Gabarito (toque de novo para limpar)</p>
        <LetterPicker letters={['A', 'B', 'C', 'D', 'E']} value={key} onChange={setKey} allowClear label={`Gabarito de exemplo (${theme})`} />
      </div>
      <div>
        <p className="field__label">Resultado: marcou C, o certo era B</p>
        <LetterPicker letters={['A', 'B', 'C', 'D', 'E']} value="C" onChange={() => {}} correct="B" size="sm" disabled label={`Resultado de exemplo (${theme})`} />
      </div>
      <div>
        <p className="field__label">Certo ou errado</p>
        <LetterPicker letters={['C', 'E']} value={null} onChange={() => {}} size="sm" label={`Certo ou errado de exemplo (${theme})`} />
      </div>
      <MathText text={'Para $N_2 + 3H_2 \\rightleftharpoons 2NH_3$, a constante é $$K_c = \\frac{[NH_3]^2}{[N_2][H_2]^3}$$'} />
    </div>
  )
}

export function StyleGuidePage() {
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <header className="sg-header">
        <div className="sg-header__inner">
          <Brand />
          <ThemeToggle />
        </div>
      </header>

      <main id="conteudo" className="sg-main">
        <div className="sg-intro">
          <p className="sg-type__eyebrow">Página interna · para aprovação</p>
          <h1 className="sg-type__h1">Guia de estilo</h1>
          <p className="sg-muted">
            Tokens e componentes base da plataforma. Cada bloco aparece no tema claro e no escuro, lado a lado. O
            seletor acima muda o tema do restante da página (claro, escuro ou automático, que segue o sistema).
          </p>
          <nav aria-label="Seções do guia" className="sg-toc">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.title}
              </a>
            ))}
          </nav>
        </div>

        <Section id="cores" title="Cores e contraste" intro="Contraste calculado ao vivo a partir dos tokens. Texto precisa de 4,5:1; bordas de campos e elementos gráficos, de 3:1.">
          <BothThemes render={() => <ColorsDemo />} />
        </Section>
        <Section id="tipografia" title="Tipografia" intro="Manrope para títulos e números de destaque; Inter para textos, formulários e dados.">
          <BothThemes render={() => <TypographyDemo />} />
        </Section>
        <Section id="espacos" title="Espaçamento, cantos e sombras">
          <BothThemes render={() => <SpacingDemo />} />
        </Section>
        <Section id="estrutura" title="Estrutura de página" intro="Cabeçalho de página e seções sem caixa: a hierarquia vem da organização, não de mais cartões.">
          <BothThemes render={(theme) => <StructureDemo theme={theme} />} />
        </Section>
        <Section id="botoes" title="Botões" intro="Use um botão principal por área. No claro, oceano com texto branco; no escuro, azul céu com texto grafite.">
          <BothThemes render={() => <ButtonsDemo />} />
        </Section>
        <Section id="campos" title="Campos de formulário" intro="Rótulo sempre visível, dica curta e erro em linguagem humana. Marcamos o que é opcional.">
          <BothThemes render={() => <FieldsDemo />} />
        </Section>
        <Section id="cartoes" title="Cartões" intro="Borda discreta, sem sombra forte. O fundo azul gelo é para destaques pontuais.">
          <BothThemes render={() => <CardsDemo />} />
        </Section>
        <Section id="abas" title="Abas" intro="Navegue com as setas do teclado entre as abas.">
          <BothThemes render={() => <TabsDemo />} />
        </Section>
        <Section id="progresso" title="Barra de progresso">
          <BothThemes render={() => <ProgressDemo />} />
        </Section>
        <Section id="selos" title="Selos de status" intro="Cor, ícone e texto juntos: ninguém depende só da cor para entender.">
          <BothThemes render={() => <BadgesDemo />} />
        </Section>
        <Section id="vazio" title="Estado vazio" intro="O estado vazio explica o que fazer em seguida.">
          <BothThemes render={() => <EmptyDemo />} />
        </Section>
        <Section id="escolhas" title="Escolhas, carregamento e erro" intro="Opções grandes para o polegar, marcadores de carregamento e erro com ação para tentar de novo.">
          <BothThemes render={(theme) => <ChoicesDemo theme={theme} />} />
        </Section>
        <Section id="navegacao" title="Navegação" intro="Clique nos itens para ver o estado ativo.">
          <BothThemes render={() => <NavigationDemo />} />
        </Section>
        <Section id="questoes" title="Questões e gabarito" intro="Letras A–E (ou C/E) para gabarito e respostas: setas do teclado mudam a escolha. Fórmulas entre cifrões viram notação matemática.">
          <BothThemes render={(theme) => <QuestionsDemo theme={theme} />} />
        </Section>
      </main>
    </>
  )
}
