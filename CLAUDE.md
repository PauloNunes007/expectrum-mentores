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
- O aluno escolhe os vestibulares que vai prestar (ENEM, Fuvest, Unicamp, Unesp, UERJ e outros; a UFRJ não tem vestibular próprio, entra pelo ENEM) e marca **um** como foco principal.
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
  - **Atenção** quando o cumprimento **das metas que já venceram** na semana está abaixo de 50% ou sem registro há 3 dias. (Metas que ainda não venceram não contam, para não marcar todo mundo como atenção na segunda-feira.)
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

---

# Situação atual (leia antes de começar)

Última atualização: dezembro de 2026. Esta seção resume o que já foi feito, as decisões tomadas com o Paulo e o que vem a seguir. Mantenha-a atualizada ao fim de cada etapa.

## Onde está tudo

- **Site no ar:** https://expectrum.netlify.app (Netlify publica sozinho a cada `git push` na `main`).
- **Banco:** Supabase, projeto `igxjyrunsvpnbwyhmbju`. Endereço e chave pública ficam no `.env` (a chave pública pode ficar no GitHub; a chave secreta e a senha do banco **nunca** entram no projeto nem no chat).
- **Ambiente de nuvem do Claude:** use o ambiente `expectrum-mentores` (já libera acesso ao Supabase). Sem ele, chamadas ao Supabase são bloqueadas.
- **Rodar no computador:** `npm install` e `npm run dev`, abrir http://localhost:5173.

## Estrutura do código

- `src/styles/tokens.css`: todas as cores, fontes, espaços e sombras (tema claro, escuro e automático com `light-dark()`).
- `src/components/ui` e `src/components/nav`: componentes base (botões, campos, lista de opções própria, janelas, anel de progresso, navegação). Todos aparecem em `/style-guide`.
- `src/theme/brand.ts`: gera a paleta da marca do mentor a partir de um tom, ajustando o contraste automaticamente. `BrandProvider` lê a marca do banco.
- `src/auth`: login, cadastro, convite, senha e proteção das rotas por papel.
- `src/data/api/`: **única pasta que fala com o banco** (um arquivo por área: `aluno.ts`, `mentor.ts`, `catalogo.ts`...; `index.ts` reexporta tudo). As telas só importam de `data/api`.
- `src/data/goals.ts`, `radar.ts`, `exams.ts`, `phases.ts`, `catalog.ts`: cálculos sem acesso a dados. Testes automáticos ao lado (`*.test.ts`, rodar com `npm test`).
- `src/features/aluno` e `src/features/mentor`: as telas.
- `supabase/migrations`: roteiros do banco, rodados à mão no SQL Editor, em ordem. `supabase/COMO_RODAR.md` tem o passo a passo.
- `supabase/test`: testes das regras de segurança num PostgreSQL local (`./supabase/test/rodar_teste.sh`). Hoje são 182 situações (o Storage é simulado no teste local), todas passando. **Rode depois de qualquer mudança no banco.**
- `capturas/`: capturas de tela de cada etapa (uma pasta por fase).
- `tests/visual/`: conferência visual com Playwright **sem** depender do Supabase real: `mock-supabase.mjs` imita o banco no navegador de teste com dados de teste. Útil para ver telas novas antes de o Paulo rodar a migração. Ex.: `npm run dev` e depois `node tests/visual/catalogo.mjs capturas/fase-0`.
- `docs/ESPECIFICACAO_PRODUTO.md`: visão oficial do produto (do Paulo). `docs/PLANO_EVOLUCAO.md`: auditoria e plano por fases aprovado.

## O que já está pronto

**Aluno (celular primeiro):** tela de entrada com saudação, linha da jornada e anel de progresso; metas de hoje com marcação em um toque e registro opcional (tempo, questões, acertos, tema); tela de Metas (dia a dia no celular, semana inteira no computador); trilha (vestibulares, foco, curso, horas) com contagem regressiva e calendário; check-in de 4 perguntas; materiais (abrir e concluir); mural com sino de não lidos; perfil com tema.

**Mentor (computador primeiro):** painel com radar de abandono (sumido, atenção, em dia, com o motivo); convidar aluno (link e código); ficha do aluno (motivo do status, números da semana, metas, histórico, check-in, materiais, escolha da fase); montar a semana (metas por dia, carga comparada às horas do aluno, duplicar semana anterior, orientação, publicar; republicar avisa o aluno); biblioteca de materiais (link ou PDF de até 10 MB, envio para um ou vários alunos, status por aluno); mural (avisos para todos ou para um aluno); ajustes (marca: nome e cor; regras do radar; tema).

**Banco:** 14 tabelas com Row Level Security em todas, login e convite reais. Todos os dados ficam no banco e são separados por conta (nada é guardado no navegador, exceto o tema claro/escuro).

## Decisões tomadas com o Paulo

- Identidade "azul institucional com luz" (DESIGN.md revisado), barra lateral em azul-oceano, um único bloco azul forte por tela.
- Metas com dia e tempo **são** o cronograma semanal (não há tela separada de cronograma).
- Consistência (dias seguidos) entrou na versão 1. A especificação nova traz **sessões de estudo** (Fase 3) e **gamificação discreta** (Fase 5).
- Tempo de estudo é informado ao concluir a meta; as sessões de estudo da Fase 3 complementam isso, sempre iniciadas pelo aluno, sem monitoramento.
- O mentor personaliza nome e cor da marca, com limites (DESIGN.md, "Marca do mentor"); crédito "feito com Expectrum".
- Caixas de texto grandes, que crescem com o texto e mostram contador.
- **Dezembro de 2026, especificação nova aprovada.** O Paulo aprovou o plano de `docs/PLANO_EVOLUCAO.md` e mandou seguir **todas as recomendações do Claude**:
  - catálogo-base do ENEM (feito, migração 0006);
  - "lista só com gabarito" na etapa 1.2;
  - importação de PDF sem IA, com conferência pelo mentor;
  - sessões de estudo na Fase 3; gamificação como Fase 5;
  - vídeos por link (YouTube/Drive), não por upload;
  - radar pelas metas que já venceram;
  - o aluno vê resultado e gabarito logo após enviar (o mentor muda por lista);
  - `api.ts` virou pasta;
  - "Desempenho" e "Meu progresso" do aluno numa tela só com abas;
  - sugestões recomendadas "agora": lista diagnóstica (1.4) e visão da turma por questão (1.8).
- A UFRJ saiu da lista de vestibulares (entra pelo ENEM). Migração 0005.

## Pendências

1. **Migrações a rodar no SQL Editor:** `0005_sem_ufrj.sql`, `0006_catalogo.sql`, `0007_listas.sql` e `0008_imagens_questoes.sql` (a 0004 já parece rodada: a pasta "materiais" existe). **O código desta branch já lê `subject_id`/`topic_id` das metas: rode a 0006 antes de publicar na `main`.** Dá para conferir se uma tabela existe consultando a API REST com a chave pública: tabela inexistente responde `PGRST205`; existente sem login responde `permission denied`.
2. **Datas das provas:** a tabela `exam_stages` está vazia. O Paulo cadastra pelo painel a partir dos editais. Nunca inventar datas.
3. **Confirmação de e-mail está DESLIGADA** no Supabase (foi desligada para testes). Religar antes de convidar alunos reais (Authentication → Sign In / Providers → Email → Confirm email). O e-mail gratuito do Supabase envia poucas mensagens por hora; para volume, configurar SMTP gratuito.
4. **Contas de teste** no Supabase: "Teste Mentor (Claude)" (`teste.mentor.claude@example.com`) e "Teste Aluno (Claude)" (`teste.aluno.claude@example.com`). As senhas estão com o Paulo (não ficam no GitHub). A conta "Paulo" (aluno) também pertence ao mentor de teste. Podem ser apagadas em Authentication → Users quando o Paulo criar a conta real de mentor.

## Evolução em andamento: acompanhamento pedagógico

Plano completo em `docs/PLANO_EVOLUCAO.md` (fases 0 a 5, etapas pequenas). Especificação em `docs/ESPECIFICACAO_PRODUTO.md`.

- **Fase 0 (preparação): concluída.** `api.ts` virou pasta; Recharts e Vitest instalados; telas carregadas por demanda; UFRJ removida; catálogo de matérias e assuntos (tela `/mentor/catalogo`, ligada em Ajustes) e metas ligadas ao catálogo.
- **Fase 1 (núcleo pedagógico): em andamento.**
  - 1.1 feita: migração `0007_listas.sql`. Tabelas questions, answer_keys (o aluno não lê), answer_key_log, exercise_lists, list_questions, list_assignments, attempts, question_responses.
  - Tentativas e respostas só nascem pela função `submit_attempt` (corrige no banco; modo rápido = aluno diz quais errou; completo = alternativas).
  - O aluno só lê as respostas quando `attempt_result_visible` deixa e só grava os campos de revisão (motivo, confiança, observação, pedir ajuda).
  - `recorrect_question` recorrige depois de mudança de gabarito (fica no `answer_key_log`).
  - Lista respondida não troca de questões; atribuição não é apagada, é cancelada; lista ligada a meta conclui a meta.
  - 1.2 feita: menu do mentor agora tem **Atividades** (`/mentor/atividades`: Listas · Materiais · Matérias e assuntos; endereços antigos redirecionam). Editor da lista em `features/mentor/listas`: gabarito por questão (`LetterPicker`), colar gabarito com prévia (`parseAnswerKey` em `data/lists.ts`), assunto em bloco, questão com enunciado (fórmulas com KaTeX via `MathText`, imagens reduzidas no navegador e guardadas na pasta `questoes`, migração 0008). Anulada pode ficar sem letra.
  - Fluxo automatizado: `node tests/visual/listas-fluxo.mjs` (com `npm run dev` rodando).
  - Próxima: 1.3 importar PDF com conferência.

## Como trabalhar nas próximas etapas

- Ao terminar cada etapa: `npm run build`, rodar no navegador (Playwright já instalado no ambiente), conferir computador e celular nos dois temas, salvar capturas em `capturas/`, commit e push.
- Para testar com dados reais, use as contas de teste (peça as senhas ao Paulo) ou crie contas novas com nomes claramente de teste, pedindo permissão antes.
- Antes de o Paulo rodar uma migração, confira as telas com `tests/visual` (Supabase simulado). Baixar e rodar programas de fora (ex.: o binário do PostgREST) é bloqueado neste ambiente.
- Mudanças no banco: novo arquivo numerado em `supabase/migrations`, teste em `supabase/test`, e instruções para o Paulo rodar no SQL Editor (ele não programa; explique onde clicar).
