# [NOME DA PLATAFORMA]

Plataforma web (SaaS) para **mentores de ENEM e vestibulares** acompanharem seus alunos. O mentor passa metas semanais, envia materiais em PDF e vê quem está em dia. O aluno escolhe a própria trilha de vestibulares, marca o que cumpriu e acompanha a contagem regressiva das provas.

A proposta de valor é dar a qualquer mentor independente a plataforma que hoje só os mentores grandes têm, sem precisar programar.

O dono do projeto é o Paulo. Ele não programa no dia a dia, então explique decisões em português simples, sem jargão desnecessário, e sempre diga como testar o que foi feito.

## Regras de trabalho

- Sempre em **português do Brasil**, tanto na conversa quanto nos textos da interface.
- Trabalhe **em etapas pequenas**. Não construa tudo de uma vez. Ao fim de cada etapa, rode o projeto, abra no navegador embutido, confira visualmente nos dois temas e no tamanho de celular, e só então diga que terminou.
- Antes de uma mudança grande, mostre o plano em poucas linhas e espere o Paulo aprovar.
- Nunca use dados falsos apresentados como reais. Dados de exemplo ficam num arquivo de seed separado e claramente marcados.
- **Custo zero até existirem assinantes.** Use só planos gratuitos. Não adicione nenhuma API paga, nem de IA, sem o Paulo pedir.
- Não invente datas de provas. As datas dos vestibulares ficam numa tabela editável no banco (ver abaixo), preenchidas a partir dos editais oficiais.

## Stack

- **Front end** React + Vite + TypeScript
- **Estilo** CSS com design tokens em variáveis CSS (ver DESIGN.md). Tailwind é permitido se configurado para ler os mesmos tokens
- **Ícones** Lucide
- **Gráficos** Recharts, sempre com a paleta dos tokens
- **Back end, login, banco e arquivos** Supabase (plano gratuito)
- **Hospedagem** Netlify (plano gratuito), com o domínio que o Paulo já tem
- Se o computador não tiver Node.js, avise e guie a instalação antes de começar

## Design

O arquivo **DESIGN.md** é a fonte da verdade visual. Siga ele em tudo, inclusive as seções 11 (contraste) e 12 (anti padrões).

- Primeiro crie os tokens globais (cores, tipografia, espaçamento, raios, sombras) com temas claro, escuro e automático.
- Depois crie os componentes base e uma página interna `/style-guide` que mostre todos eles nos dois temas, para aprovação.
- Nenhuma tela pode usar cor, tamanho ou espaçamento fora dos tokens.
- Tela do **aluno** pensada primeiro para **celular**. Tela do **mentor** pensada primeiro para **computador**, mas funcionando bem no celular.
- Pouca informação por tela. Cada tela responde a uma pergunta principal.

## Papéis

- **Mentor** cria conta, gera um link ou código de convite e acompanha os alunos dele.
- **Aluno** entra pelo convite do mentor e só vê os próprios dados.
- Um aluno pertence a um mentor. Um mentor tem muitos alunos.

## Funcionalidades da versão 1

### 1. Trilha do aluno (onboarding)
- O aluno escolhe os vestibulares que vai prestar (ENEM, Fuvest, Unicamp, UFRJ, UERJ e outros) e marca **um** como foco principal.
- Informa curso desejado e horas disponíveis por dia.
- A tela inicial do aluno mostra a **contagem regressiva** até a próxima prova da trilha e a **fase atual** da preparação (base, aprofundamento, reta final, 2ª fase), definida pelo mentor.

### 2. Metas semanais
- O mentor cria as metas da semana de cada aluno, por matéria.
- Dois tipos de meta.
  - **Fechada** com tema definido pelo mentor (ex. "Matemática, funções, 30 questões").
  - **Flexível** só com matéria e quantidade (ex. "Física, 3 blocos" ou "Química, 40 questões"). O aluno escolhe o tema e a ordem.
- Cada meta pode ter um **dia da semana** (ou "qualquer dia") e um **tempo estimado**. Assim as metas formam o **cronograma semanal**: não existe uma tela de cronograma separada.
- O mentor pode duplicar a semana anterior e ajustar.
- O aluno marca o que cumpriu em **poucos toques** e, opcionalmente, registra **tempo de estudo**, questões feitas e acertos. Esses registros alimentam horas estudadas, frequência e consistência.
- Status de cada meta: **feita**, **pendente** ou **atrasada** (o dia já passou sem registro).

### 3. Comunicação com o mentor
- **Orientação da semana**: texto curto do mentor publicado junto com as metas.
- **Mural de avisos**: comunicados do mentor para todos os alunos ou para um aluno.
- Aviso automático no mural quando o mentor altera as metas da semana.

### 4. Check-in semanal
- Formulário curto no fim da semana (no máximo 4 perguntas), por exemplo como foi a semana, maior dificuldade e nível de energia.
- O mentor lê o check-in ao montar a semana seguinte.

### 5. Materiais
- Biblioteca do mentor. Ele sobe um PDF uma vez ou cola um link (Google Drive, por exemplo) e envia para um ou vários alunos.
- Status por aluno de **não aberto**, **aberto** e **concluído**.
- Limite de tamanho por PDF e incentivo ao uso de links, para caber no armazenamento gratuito do Supabase.

### 6. Marca do mentor
- O mentor define o nome da mentoria e a cor da marca (ver DESIGN.md, "Marca do mentor"). Vale para ele e para os alunos dele.
- Crédito discreto "feito com Expectrum".

### 7. Painel do mentor com radar de abandono
- Todos os alunos numa tela, cada um com status **em dia**, **atenção** ou **sumido**.
- Regras iniciais, configuráveis em um lugar só.
  - **Atenção** quando o cumprimento da semana está abaixo de 50% ou sem registro há 3 dias.
  - **Sumido** quando está sem registro há 7 dias.
- Os alunos em atenção ou sumidos aparecem primeiro.
- Ao abrir um aluno, o mentor vê metas, histórico de cumprimento, último check-in e materiais.

## Fica para a versão 2 (não construir agora)
- Relatório semanal automático para os pais
- Registro de simulados e notas de redação por competência, com gráficos de evolução
- Conquistas discretas e marcos de evolução (a **consistência** entrou na versão 1, calculada a partir dos registros)
- Cronômetro de estudo (na versão 1 o tempo é informado ao concluir a meta)
- Cobrança e planos de assinatura
- Recursos com IA

## Banco de dados (Supabase)

Tabelas sugeridas, ajuste se necessário e explique o motivo.

- `profiles` com papel (mentor ou aluno), nome e mentor responsável
- `invites` com os convites do mentor
- `exams` com vestibular, etapa, data e ano, **editável**, sem datas fixas no código
- `student_tracks` com os vestibulares do aluno e o foco principal
- `weekly_goals` (com dia da semana e tempo estimado) e `goal_logs` (com tempo, questões, acertos e tema escolhido)
- `checkins`
- `announcements` com os avisos do mural (para todos os alunos do mentor ou para um aluno)
- `materials` e `material_assignments`
- `mentor_settings` com nome da mentoria, cor da marca e regras do radar

**Segurança é obrigatória.** Ative Row Level Security em todas as tabelas. O mentor só lê e altera dados dos próprios alunos. O aluno só lê e altera os próprios dados. Teste essas regras antes de considerar qualquer etapa pronta. Nunca coloque a chave secreta (service role) no front end.

## Qualidade

- Estados de carregamento, vazio e erro bem desenhados em todas as telas (o estado vazio também ensina o que fazer).
- Formulários com validação clara e mensagens humanas.
- Acessibilidade com contraste AA, foco visível e navegação por teclado.
- Código organizado e comentado onde não for óbvio, para o projeto crescer sem virar bagunça.
