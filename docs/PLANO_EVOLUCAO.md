# Plano de evolução: acompanhamento pedagógico

**Situação: aprovado pelo Paulo em dezembro de 2026, com todas as recomendações do Claude (ver item 9). Fase 0 concluída.**

Este documento responde ao pedido feito junto com a especificação (`docs/ESPECIFICACAO_PRODUTO.md`). Ele tem nove partes:

1. Auditoria: o que já existe.
2. O que a especificação pede e ainda não existe.
3. O que existe e precisa ser ampliado.
4. Como os módulos novos se ligam aos atuais.
5. Mudanças no banco de dados.
6. Arquitetura proposta.
7. Riscos técnicos e como resolver cada um.
8. Plano de execução por fases.
9. Decisões que preciso de você e, em seção separada, as **Sugestões adicionais do Claude**.

---

## 1. Auditoria: o que já existe

### Tecnologia

| Parte | O que é usado hoje |
|---|---|
| Telas | React 19 + Vite + TypeScript, rotas com React Router |
| Visual | Tokens em `src/styles/tokens.css` (temas claro, escuro e automático), fontes Inter e Manrope, ícones Lucide |
| Componentes próprios | Botão, campo, lista de opções própria (`Select`), autocompletar, janela (`Dialog`), abas, cartão de escolha, escala de nota, seletor numérico, anel e barra de progresso, selo, esqueleto de carregamento, estado vazio e estado de erro. Todos aparecem em `/style-guide` |
| Banco, login e arquivos | Supabase (plano gratuito) |
| Hospedagem | Netlify, publica sozinho a cada envio para a `main` |
| Gráficos | **Ainda não instalados.** O Recharts está previsto, mas não está no projeto |
| Testes | Só testes das regras de segurança do banco (76 situações num PostgreSQL local). **Não há testes automáticos das telas nem dos cálculos** |

### Banco (14 tabelas, todas com regras de segurança)

| Tabela | Guarda |
|---|---|
| `profiles` | Pessoa, papel (mentor ou aluno) e mentor responsável |
| `invites` | Convites por código, com validade |
| `mentor_settings` | Nome e cor da marca e regras do radar |
| `exams`, `exam_stages` | Vestibulares e datas (as datas ainda estão vazias) |
| `student_tracks` | Vestibulares do aluno, foco, curso, horas por dia e fase |
| `week_plans` | Orientação da semana e data de publicação |
| `weekly_goals` | Metas: matéria e tema **em texto livre**, quantidade, dia e tempo |
| `goal_logs` | **Um** registro por meta: data, minutos, questões, acertos e tema |
| `checkins` | Check-in semanal (nota da semana, energia, dificuldade, recado) |
| `materials`, `material_assignments` | Biblioteca de PDFs e links e o status por aluno |
| `announcements`, `announcement_reads` | Mural e leituras |

### Telas

- **Aluno:** início (saudação, jornada, anel de progresso, metas de hoje), metas da semana, registro de estudo, trilha e contagem regressiva, check-in, materiais, mural com contador de não lidos e perfil.
- **Mentor:** painel com radar de abandono, convite, ficha do aluno (metas, histórico de cumprimento, último check-in, materiais, fase), montagem da semana, biblioteca, mural e ajustes.

### Pontos fortes que serão aproveitados

- A separação entre mentor e aluno no banco está bem feita e testada. As funções `is_my_student` e `my_mentor_id` servem para todas as tabelas novas.
- Todo acesso ao banco passa por `src/data/api.ts`, e os cálculos ficam separados das telas.
- O design system já tem quase todos os componentes de formulário que os módulos novos vão usar.

### Limitações encontradas

1. **Matéria e assunto são texto livre.** "Química", "quimica" e "Quím." contam como três matérias diferentes. Sem um catálogo de matérias e assuntos não dá para medir desempenho por assunto, que é o coração da especificação.
2. **`goal_logs` guarda só um registro por meta, e um registro novo apaga o anterior.** A especificação exige preservar todas as tentativas.
3. **Questões e acertos ficam só como números soltos** (20 feitas, 14 certas). Não se sabe quais questões o aluno errou nem por quê.
4. **A ficha do aluno não mostra questões e acertos ao mentor**, problema que já estava anotado no CLAUDE.md.
5. Não existe um canal do aluno para o mentor além do recado do check-in. O mentor não tem como responder.
6. Não há notificações. Só o contador de não lidos do mural.
7. `api.ts` tem 707 linhas e vai crescer muito com os módulos novos.
8. As contas dos indicadores são feitas no navegador, depois de baixar os dados. Isso funciona hoje, mas vai ficar lento com meses de histórico.

---

## 2. O que a especificação pede e ainda não existe

| Seção | Módulo | Existe? |
|---|---|---|
| 3 | Listas inteligentes: criar, questões, gabarito, importar PDF, conferência, modo rápido e completo, correção automática, motivos de erro, confiança, histórico de tentativas | Não existe |
| 4.2 | Desempenho por disciplina e por assunto, evolução no tempo | Não existe |
| 4.3 | Mapa de domínio dos conteúdos | Não existe |
| 4.4 | Histórico detalhado de erros com acesso à origem | Não existe |
| 4.5 | Histórico de intervenções | Não existe |
| 5 | Central de acompanhamento, com situações, evidências e decisões do mentor | Não existe. Hoje há só o radar de abandono |
| 6.1 | Conversas entre aluno e mentor | Não existe |
| 6.2 | Comentários em lista, questão ou resolução | Não existe |
| 6.3 | Áudios e vídeos do mentor | Não existe |
| 7 | Correção comentada de fotos de resoluções | Não existe |
| 8 | Diário de aprendizagem | Não existe |
| 9 | Planejamento adaptativo (reforço, redistribuição, impacto) | Não existe. Hoje há só "duplicar semana" |
| 10 | Sessões de estudo com início e fim | Não existe. **Atenção:** antes tínhamos decidido "sem cronômetro na versão 1" (ver item 9.6) |
| 11 | Análises e recomendações separadas dos dados, mostrando a origem | Não existe |
| 13 | Gamificação discreta (marcos e conquistas) | Só a consistência existe. O resto tinha ficado para a versão 2 |
| 14 | Notificações e preferências | Não existe |

## 3. O que existe e precisa ser ampliado

| O que existe | O que muda |
|---|---|
| Ficha do aluno (mentor) | Vira o **painel pedagógico individual** (seção 4), com resumo, desempenho, gráficos, erros e intervenções. As partes atuais (metas, check-in, materiais, fase) continuam |
| Painel do mentor com radar | Continua como "Visão geral". O radar passa a alimentar a Central de acompanhamento como um dos tipos de situação ("queda no ritmo") |
| Metas da semana | Uma meta pode apontar para uma lista atribuída. Concluir a lista conclui a meta. Metas ganham matéria e assunto do catálogo e podem ser marcadas como **reforço** de uma intervenção |
| Registro de estudo (`goal_logs`) | Continua para metas sem lista. Para metas com lista, os números vêm da tentativa e passam a ser exatos |
| Check-in | O mentor passa a poder **responder** |
| Mural | Hoje o aviso vai para todos ou para um aluno. A especificação pede "determinados alunos", então o mentor poderá escolher vários |
| Materiais | Um PDF da biblioteca pode servir de base para uma lista (importação ou "lista só com gabarito", ver sugestão 1) |
| Tela inicial do aluno | Ganha atividades pendentes, orientações recentes do mentor e resumo de desempenho, sempre seguindo "uma pergunta principal por tela" |
| Navegação | Reorganizada (ver 4.2) |
| `api.ts` | Dividido em um arquivo por área, todos dentro de `src/data/api/` |

---

## 4. Como os módulos novos se ligam aos atuais

### 4.1 O ciclo da especificação no sistema

```
Diagnóstico   → lista marcada como "diagnóstica" (ou a primeira lista de cada assunto)
Planejamento  → metas da semana (existe) + listas atribuídas com prazo
Execução      → aluno resolve no papel ou na tela
Registro      → tentativa: resposta de cada questão, motivo do erro, confiança, foto
Análise       → desempenho por matéria e assunto, motivos de erro, mapa de domínio
Intervenção   → comentário na questão, conversa, intervenção registrada, lista de reforço
Reavaliação   → nova lista no mesmo assunto, comparação antes e depois da intervenção
```

O elo que amarra tudo é o **assunto** (por exemplo, Química → Equilíbrio químico). Questões, metas, erros, intervenções e o mapa de domínio apontam para o mesmo catálogo de assuntos. É por isso que o catálogo vem primeiro.

### 4.2 Navegação proposta

A navegação atual é aproveitada. No celular, o aluno continua com no máximo 5 itens na barra de baixo, e o resto fica um toque abaixo.

**Aluno**

| Barra do celular | Barra lateral no computador |
|---|---|
| Início | Início |
| Plano (metas da semana, que já são o cronograma) | Meu planejamento |
| Atividades (listas e materiais) | Atividades |
| Desempenho (inclui "Meu progresso" e a trilha) | Desempenho |
| Mensagens (conversas, comentários e mural) | Comunicação |
| | Diário de aprendizagem |
| | Check-in, Perfil |

No celular, Diário, Check-in e Perfil ficam acessíveis pela tela inicial e pelo avatar. A especificação lista "Desempenho" e "Meu progresso" separados. Proponho juntar os dois numa tela só, com abas, para não repetir gráficos. Se preferir separados, sigo a especificação.

**Mentor**

| Item | Conteúdo |
|---|---|
| Visão geral | Painel atual com radar e resumo da carteira |
| Central de acompanhamento | Situações que pedem ação (com número de pendentes) |
| Alunos | Lista e painel individual de cada um |
| Atividades e listas | Banco de questões, listas, atribuições, materiais |
| Planejamentos | Montagem da semana (tela atual) |
| Desempenho | Visão da turma (fase 4) |
| Comunicação | Conversas, mural e pedidos de ajuda |
| Ajustes | Marca, regras do radar e do mapa de domínio, notificações |

---

## 5. Mudanças no banco de dados

**Regras para todas as mudanças:**

- Nada é apagado e nenhuma tabela existente perde colunas. Só **novas tabelas** e **novas colunas opcionais**.
- Cada tabela nova tem regras de segurança e testes em `supabase/test`.
- Cada etapa traz um arquivo novo em `supabase/migrations` (0005, 0006, ...) com o passo a passo para você rodar no SQL Editor.

Os nomes abaixo seguem o padrão em inglês das tabelas atuais. Ao lado vai o conceito da especificação.

### 5.1 Fase 1: núcleo pedagógico

| Tabela | Conceito | O que guarda |
|---|---|---|
| `subjects` | Subject | Matérias. Catálogo-base + matérias criadas pelo mentor |
| `topics` | Topic | Assuntos de cada matéria (do catálogo ou do mentor) |
| `questions` | Question + Alternative | Banco de questões do mentor: enunciado (texto com fórmulas), imagens, alternativas, matéria, assunto, dificuldade (opcional), origem (manual ou importada), situação da conferência e fonte (ex. "Fuvest 2023") |
| `answer_keys` | AnswerKey | Gabarito de cada questão. **Fica numa tabela separada que o aluno não consegue ler**, para o gabarito não vazar antes do envio |
| `exercise_lists` | ExerciseList | Lista: nome, matéria, assunto, orientações, PDF de origem (opcional) |
| `list_questions` | — | Quais questões estão na lista, em que ordem e com que número |
| `list_assignments` | Assignment | Lista atribuída a um aluno: prazo, número de tentativas, quando mostrar o resultado, finalidade (normal, diagnóstica, reforço ou reavaliação), meta da semana ligada |
| `attempts` | StudentAttempt | Cada tentativa: modo (rápido ou completo), início, envio, tempo e totais |
| `question_responses` | QuestionResponse + ErrorReason | Cada resposta: alternativa marcada, situação (**certa, errada, em branco ou sem gabarito**, sempre separadas), gabarito do momento da correção, confiança, motivo do erro, observação e pedido de ajuda |

Também na fase 1:

- `weekly_goals` ganha `subject_id`, `topic_id` e `assignment_id`, todas opcionais. As metas antigas continuam funcionando.
- Novo depósito de arquivos `question-images` para as imagens das questões. Só o mentor dono e os alunos que receberam a lista conseguem ler.

**Escolhas que garantem a integridade:**

- **A correção acontece no banco**, por uma função protegida (`submit_attempt`), e não no navegador. O aluno nunca vê o gabarito antes de enviar e não consegue marcar uma resposta errada como certa.
- **Cada resposta guarda o gabarito do momento da correção.** Se o mentor corrigir o gabarito depois, o histórico não muda sozinho. O mentor pode pedir uma recorreção, e ela fica registrada.
- **Uma tentativa enviada não pode ser editada.** Uma nova tentativa vira um registro novo, então nada é sobrescrito.
- **As questões ficam num banco do mentor**, e as listas apontam para elas. Assim dá para ver quando o aluno erra **a mesma questão** em listas diferentes.

### 5.2 Fase 2: acompanhamento e intervenção

| Tabela | Conceito | O que guarda |
|---|---|---|
| `threads` | MentorFeedback, StudentDoubt | Conversa ligada a um contexto: questão, tentativa, lista, diário, check-in, foto, ou conversa geral. Situação: aberta, respondida ou resolvida |
| `messages` | — | Mensagens: texto, imagem, arquivo, áudio ou link de vídeo, com autor e hora de leitura |
| `interventions` | Intervention | Dificuldade identificada, assunto, evidências (as respostas que motivaram), orientação, lista de reforço, data de reavaliação, lista de reavaliação e resultado |
| `follow_ups` | — | Situações da Central: tipo, aluno, o que aconteceu, por que importa, evidências, ação sugerida, link, situação e "adiar até" |
| `follow_up_events` | — | Histórico das decisões do mentor sobre cada situação |
| `notifications` | Notification | Notificação para uma pessoa: tipo, texto, link, lida ou não |
| `notification_prefs` | — | Quais tipos cada pessoa quer receber |

Também na fase 2:

- `checkins` passa a ter resposta do mentor, por meio de uma conversa (`threads`) ligada ao check-in.
- `announcements` passa a aceitar vários alunos escolhidos, por uma tabela de destinatários.

### 5.3 Fase 3: proximidade

| Tabela | Conceito | O que guarda |
|---|---|---|
| `resolution_attachments` | ResolutionAttachment | Foto da resolução, ligada à tentativa e à questão, com situação da correção |
| `attachment_marks` | — | Marcações do mentor sobre a foto (posição na imagem + comentário) |
| `journal_entries` | LearningJournalEntry | Diário: o que estudou, entendeu, dificuldades, pendências, dúvidas e produtividade |
| `study_sessions` | StudySession | Sessão de estudo: início, fim, duração, atividade ou matéria, observação e situação |

Também na fase 3:

- Depósitos privados `resolutions` (fotos dos alunos) e `mentor-media` (áudios do mentor).
- `weekly_goals` ganha `intervention_id`, para marcar uma meta como reforço de uma intervenção.

### 5.4 Fase 4: inteligência

Esta fase pede poucas tabelas novas. É sobretudo **cálculo**.

- `mentor_settings` ganha as regras do mapa de domínio: mínimo de questões, janela de dias e faixas de acerto, ajustáveis num lugar só, como o radar.
- Funções no banco devolvem os números já somados (por matéria, por assunto, por período). Assim não é preciso baixar todo o histórico para o navegador.

---

## 6. Arquitetura proposta

**Fica como está:** React, Supabase, Netlify, tokens, componentes e a regra de que as telas não falam direto com o banco.

**O que muda e por quê:**

1. **`src/data/api.ts` vira a pasta `src/data/api/`**, com um arquivo por área (`metas.ts`, `listas.ts`, `tentativas.ts`, `conversas.ts`, ...). A regra continua a mesma (só esta pasta fala com o banco), mas o arquivo único ficaria com milhares de linhas. Isso muda uma regra do CLAUDE.md, então peço sua aprovação.
2. **Contas importantes acontecem no banco**, em funções protegidas: corrigir tentativa, somar desempenho, detectar situações da Central. Isso dá segurança (o aluno não consegue alterar o resultado) e velocidade (chegam só os números prontos).
3. **Cálculos de apresentação ficam em `src/data/*.ts`**, sem acesso ao banco, como hoje.
4. **Bibliotecas gratuitas e abertas que entram:**

   | Biblioteca | Para quê |
   |---|---|
   | Recharts | Gráficos (já estava previsto) |
   | KaTeX | Mostrar fórmulas matemáticas nas questões |
   | pdf.js | Ler o texto dos PDFs dentro do navegador, para a importação |
   | Vitest | Testes automáticos dos cálculos (correção, mapa de domínio, situações) |

5. **Componentes novos**, todos no `/style-guide` antes de entrarem nas telas: grade de respostas (A–E por questão), marcador de questões erradas, escolha de motivo de erro, escala de confiança, cartão de questão com fórmulas, visualizador de foto com marcações, balão de conversa, gravador de áudio, linha do tempo, célula do mapa de domínio e gráficos com as cores dos tokens.
6. **Tempo real:** as conversas usam o recurso de tempo real do Supabase (gratuito), para as mensagens chegarem sem recarregar a página.
7. **Notificações:** primeiro dentro da plataforma (sino com contador). E-mail e aviso no celular ficam como opção futura (ver sugestão 11).
8. **Análises e recomendações sem IA paga.** Os padrões ("3 dos 5 erros foram por montagem da expressão de Kc") e as recomendações vêm de **regras claras e explicáveis**, sempre com link para a origem. Isso atende à seção 11 e à regra de custo zero. IA só entra se você pedir (ver risco 1).

---

## 7. Riscos técnicos e como resolver

| # | Risco | Solução proposta |
|---|---|---|
| 1 | **Reconhecer questões de um PDF sem IA paga é limitado.** O pdf.js lê bem PDFs com texto digital: numeração, enunciado, alternativas e às vezes o gabarito. Ele **não** entende figuras, tabelas complexas, fórmulas nem PDFs escaneados (foto de página) | Importação em duas camadas. (a) O texto é separado em questões por regras ("1.", "Questão 1", "(A)", "a)"), e cada campo encontrado automaticamente vem **marcado como "detectado, conferir"**. (b) O mentor recorta figuras e fórmulas da página do PDF com o mouse, e o recorte vira imagem da questão. Nada é aceito sem conferência, e o gabarito nunca é ligado sem confirmação. PDFs escaneados: OCR gratuito (Tesseract.js), com qualidade baixa e avisado na tela, ou cadastro manual. **Uma IA de visão leria muito melhor, mas tem custo por página.** Fica como opção para você decidir no futuro |
| 2 | **Espaço gratuito do Supabase:** 1 GB de arquivos, 500 MB de banco, e projetos parados 7 dias são pausados | Fotos reduzidas no navegador antes do envio (cerca de 300 KB cada, o que dá uns 3 mil fotos por GB). Áudios do mentor curtos (até 2 min, formato leve). **Vídeos por link** (YouTube não listado ou Drive), não por upload. Indicador de espaço usado nos Ajustes do mentor. O banco aguenta bem: cada resposta ocupa poucos bytes |
| 3 | **O gabarito vazar para o aluno** | Tabela separada sem leitura para o aluno. A correção acontece no banco. O aluno vê o gabarito só depois do envio e só se a lista permitir. Teste específico em `supabase/test` |
| 4 | **Histórico inconsistente** se o mentor editar uma questão ou um gabarito depois que alunos já responderam | Cada resposta guarda o gabarito do momento. Questões já usadas não podem ser apagadas, só arquivadas. A edição avisa "esta questão já foi respondida por N alunos" e oferece recorreção registrada |
| 5 | **Assunto em texto livre** quebra as análises | Catálogo de matérias e assuntos antes das listas. As metas antigas continuam com texto livre, e o mentor pode ligá-las ao catálogo quando quiser |
| 6 | **Conclusões injustas** ("ruim em Química" por uma questão errada) | Mapa de domínio com mínimo de evidência (sugestão inicial: 8 questões, em pelo menos 2 atividades, nos últimos 60 dias). Abaixo disso aparece "Dados insuficientes". Faixas configuráveis. Situações da Central descritas como **fatos observados**, nunca como julgamento. Todo número abre a origem |
| 7 | **Lentidão** com meses de histórico | Somas feitas no banco, índices nas tabelas novas e carregamento por página no histórico |
| 8 | **Permissões de arquivos** (fotos de resoluções) | Pasta por aluno no depósito. Regras: só o aluno dono e o mentor dele leem. Links temporários. Testes |
| 9 | **Privacidade e LGPD.** Muitos alunos são menores de idade | Sessões de estudo só por ação do aluno, sem monitoramento. Termo de uso e de privacidade antes do lançamento real (ver sugestão 12). Nada de dados pessoais em serviços externos |
| 10 | **O aluno achar burocrático** e parar de registrar | Modo rápido como padrão ("toque nas que errou"). Motivo de erro, confiança e foto opcionais e oferecidos depois do envio. Meta de **até 30 segundos** para registrar uma lista de 20 questões no modo rápido |
| 11 | **Escopo muito grande** virar várias telas pela metade | Etapas pequenas, cada uma funcionando de ponta a ponta, com captura de tela, teste e sua aprovação. Nenhum botão sem ação real |
| 12 | **Envio de e-mail limitado** no plano gratuito | Notificações primeiro dentro da plataforma. E-mail só para o essencial, com SMTP gratuito se houver volume |

---

## 8. Plano de execução por fases

Cada **etapa** termina com:

- o projeto compilando sem erros;
- conferência no navegador (computador e celular, tema claro e escuro);
- capturas em `capturas/`;
- testes de segurança passando;
- instruções para você rodar a migração do banco (quando houver);
- commit, envio para o GitHub e sua aprovação antes da próxima etapa.

### Fase 0: preparação (pequena)

| Etapa | O que entrega |
|---|---|
| 0.1 | Resolver as pendências do CLAUDE.md que afetam o que vem depois (PDF `0004`, critério do radar). Atualizar o CLAUDE.md com a nova visão e a nova ordem |
| 0.2 | Dividir `api.ts` em pasta (sem mudar nada visível). Instalar Recharts e Vitest. Primeiros testes automáticos dos cálculos que já existem |
| 0.3 | Catálogo de matérias e assuntos (banco + tela no mentor). As metas passam a usar o catálogo, e as antigas continuam valendo |

### Fase 1: núcleo pedagógico (prioridade máxima)

| Etapa | Especificação | O que entrega |
|---|---|---|
| 1.1 | 3.1 | Banco das listas: questões, gabaritos, listas, atribuições, tentativas e respostas, com regras de segurança e testes (inclusive "o aluno não lê o gabarito") |
| 1.2 | 3.1 | Mentor cria lista e questões **manualmente**: enunciado com fórmulas, imagem, alternativas, gabarito, assunto, dificuldade e observações. Também: **lista com PDF anexado e só gabarito** (ver sugestão 1) e colar gabarito em texto ("1A 2C 3D…") |
| 1.3 | 3.2 | Importar PDF: separação automática, **tela de conferência** com campos marcados como "detectado", recorte de figuras e cadastro manual do que não foi reconhecido. Imagens soltas entram como questão-imagem |
| 1.4 | 3.1 | Atribuir lista a um ou vários alunos: prazo, tentativas, quando mostrar o resultado, ligação opcional com a meta da semana |
| 1.5 | 3.3 | Aluno: nova área **Atividades**, abrir lista (orientações, prazo, progresso), **modo rápido** e **modo completo**, envio, **correção automática no banco** e resultado (acertos, erros, em branco e sem gabarito, sempre separados) |
| 1.6 | 3.4 | Aluno: revisão dos erros (motivo, observação, confiança, "pedir ajuda"), tudo opcional e progressivo |
| 1.7 | 3.6 | Novas tentativas sem apagar as anteriores. Histórico de tentativas para o aluno e o mentor. Ligação lista ↔ meta (a meta fica feita automaticamente) |
| 1.8 | 3.5 | Mentor: resultado da lista por aluno, **questão por questão** (alternativa marcada, motivo, confiança, observação, tempo, tentativas) e visão da lista com todos os alunos |
| 1.9 | 4.1, 4.2 | **Painel pedagógico individual:** resumo (objetivo, vestibulares, fase, próximas provas, consistência, atividades recentes) e desempenho (questões, acertos, aproveitamento por matéria e assunto, evolução no tempo, comparação entre listas), com gráficos que abrem a origem. Aqui entram também os números de `goal_logs` que o mentor ainda não via |
| 1.10 | 19 | **Validação ponta a ponta** dos passos 1–10 do critério de aceitação com contas de teste, revisão de permissões e correção de falhas |

Também na fase 1: a tela inicial do aluno ganha "atividades pendentes", e a navegação é ajustada (item 4.2).

### Fase 2: acompanhamento e intervenção

| Etapa | Especificação | O que entrega |
|---|---|---|
| 2.1 | 6.2 | **Feedback ligado ao contexto:** o mentor comenta uma questão, uma tentativa ou uma lista, e o aluno recebe a orientação dentro daquela questão. O aluno responde. Pedidos de ajuda da 1.6 viram conversas. O mentor também responde ao check-in. Fecha os passos 11 e 12 do critério de aceitação |
| 2.2 | 14 | Notificações dentro da plataforma (as dos dois lados listadas na seção 14) e preferências de cada pessoa |
| 2.3 | 4.4 | **Histórico de dificuldades** por assunto: questões, acertos, erros e motivos de erro, com acesso às atividades e às questões de origem |
| 2.4 | 4.5, 9 | **Intervenções:** registrar a dificuldade (apontando as respostas que a motivaram), a orientação, a lista de reforço (atribuída dali mesmo) e a data de reavaliação |
| 2.5 | 4.2, 4.5 | **Antes e depois:** desempenho no assunto antes e depois da intervenção, com a lista de reavaliação. Fecha os passos 13 e 14 do critério de aceitação |
| 2.6 | 5 | **Central de acompanhamento** com os seis tipos de situação da especificação: dificuldade recorrente, queda no ritmo (vinda do radar), feedback pendente, atividade atrasada, evolução positiva e dúvida importante. Cada uma mostra evidências, data, ação sugerida e link. O mentor marca resolvida, em acompanhamento, não requer intervenção ou adiada, e as decisões ficam no histórico |
| 2.7 | 6.4 | Mural para alunos escolhidos (vários) e validação ponta a ponta da fase |

### Fase 3: proximidade e acompanhamento avançado

| Etapa | Especificação | O que entrega |
|---|---|---|
| 3.1 | 7, 3.4 | **Fotos de resoluções:** o aluno anexa à questão, com redução automática de tamanho. O mentor vê junto da resposta |
| 3.2 | 7 | **Correção comentada:** comentários na foto, respostas do aluno, situação da correção e histórico. Depois, marcações numeradas em pontos da imagem (a especificação permite deixar a marcação visual para depois, mas acho viável já nesta etapa) |
| 3.3 | 6.1 | **Conversas gerais** com imagens e arquivos, em tempo real e com histórico (usa a estrutura da 2.1) |
| 3.4 | 6.3 | **Áudios curtos** gravados no navegador e **vídeos por link**, ligados ao aluno e, quando fizer sentido, à questão ou ao assunto. Gravação de tela: viável no navegador, mas os arquivos ficam grandes, então a proposta é gravar e compartilhar por link |
| 3.5 | 8 | **Diário de aprendizagem:** registro rápido e opcional. O mentor lê em ordem cronológica, responde e pode transformar uma dificuldade em orientação ou atividade |
| 3.6 | 10 | **Sessões de estudo:** iniciar e encerrar, ligadas a uma atividade ou matéria, comparadas ao planejado, sem nenhum monitoramento |
| 3.7 | 9 | **Planejamento adaptativo:** criar reforço a partir de uma intervenção, mover metas futuras, definir data de reavaliação e ver o impacto (carga por dia comparada às horas do aluno, o que sai e o que entra) **antes** de publicar. Nada muda sem o mentor confirmar |

### Fase 4: inteligência pedagógica

| Etapa | Especificação | O que entrega |
|---|---|---|
| 4.1 | 4.3 | **Mapa de domínio** por matéria e assunto, com os quatro estados e "dados insuficientes", baseado em quantidade, recência, dificuldade e histórico. Regras ajustáveis nos Ajustes. Cada célula mostra a origem |
| 4.2 | 11 | **Padrões de erro:** motivos mais frequentes, questões erradas mais de uma vez e calibração de confiança (acertos com confiança baixa) |
| 4.3 | 11 | **Evolução** por período e por assunto, e as questões que levaram mais tempo |
| 4.4 | 11 | **Recomendações por regras**, separadas em três blocos visíveis (dado, análise e recomendação), sempre com origem |
| 4.5 | 5 | **Prioridade** na Central (o que é mais urgente primeiro, com a explicação do porquê) |
| 4.6 | 4 | **Relatório individual** completo, pronto para imprimir ou salvar em PDF pelo navegador |
| 4.7 | 12, 17 | **Painel do aluno completo** (seção 12) e **Desempenho da turma** para o mentor |

### Fora das fases da especificação

A **gamificação discreta (seção 13)** está descrita na especificação, mas não aparece em nenhuma fase da seção 18. Proponho uma **Fase 5** curta depois da 4: marcos de evolução e metas alcançadas, usando os dados das fases anteriores. Precisa da sua confirmação (item 9.4).

---

## 9. Decisões que preciso de você antes de começar

1. **Catálogo de matérias e assuntos.** Começar com um catálogo-base das matérias e dos principais assuntos do ENEM e dos vestibulares (claramente marcado como catálogo, editável pelo mentor) ou deixar cada mentor criar tudo do zero? **Recomendo o catálogo-base**, porque dá menos trabalho ao mentor e deixa a comparação entre alunos consistente.
2. **Lista só com gabarito** (sugestão 1). Posso incluir na etapa 1.2?
3. **Importação de PDF sem IA**, com as limitações do risco 1, aceitando que a conferência manual será necessária em boa parte das listas?
4. **Gamificação** como Fase 5?
5. **Vídeos** por link (YouTube ou Drive) em vez de upload, para caber no plano gratuito?
6. **Sessões de estudo.** A especificação traz de volta algo que tínhamos deixado para a versão 2 ("sem cronômetro na versão 1"). Confirma que a especificação nova vale e que a sessão entra na Fase 3?
7. **Radar** (pendência 4 do CLAUDE.md). O critério de "atenção" deve olhar **só as metas que já venceram** (como o código faz hoje) ou **a semana inteira** (como diz o texto)?
8. **Gabarito para o aluno.** Por padrão o aluno vê o resultado e o gabarito logo após enviar, e o mentor pode mudar isso em cada lista. Concorda com esse padrão?
9. **Organização do código:** posso dividir `api.ts` numa pasta (muda uma regra do CLAUDE.md)?
10. **Desempenho e Meu progresso** do aluno numa tela só, com abas?

---

# Sugestões adicionais do Claude

Estas ideias **não estão na especificação** e não mudam nada do que está acima. Só entram com a sua aprovação.

### 1. Lista "só gabarito" sobre um PDF ou livro

- **Problema:** muitos mentores usam listas de apostilas, livros e provas antigas. Digitar cada enunciado é inviável, e a importação de PDF falha em provas escaneadas.
- **Como funciona:** o mentor anexa o PDF (ou indica "livro X, página Y"), informa a quantidade, cola o gabarito ("1A 2C 3D…") e marca o assunto de cada questão (ou de blocos, como "1 a 10: Kc"). O aluno resolve no papel e registra no modo rápido ou completo, normalmente.
- **Para o mentor:** cria uma lista em 2 minutos e tem a mesma análise por assunto.
- **Para o aluno:** recebe as listas que já usaria, só que corrigidas e analisadas.
- **Complexidade:** baixa (usa a mesma estrutura da fase 1).
- **Recomendação:** **agora**, na etapa 1.2. É o caminho que mais mentores vão usar no dia a dia.

### 2. Caderno de erros com revisão programada

- **Problema:** o aluno erra, revisa uma vez e esquece. A reavaliação depende do mentor lembrar.
- **Como funciona:** toda questão errada entra no "caderno de erros" do aluno, com o motivo e a observação dele. Depois de alguns dias (por exemplo 3, 7 e 21), a plataforma sugere refazer a questão. O resultado vira evidência de evolução no assunto.
- **Para o mentor:** reavaliação automática, sem montar lista nova, e evidência de que o erro foi superado.
- **Para o aluno:** um lugar claro para revisar os próprios erros.
- **Complexidade:** média.
- **Recomendação:** futuramente, depois da Fase 2.

### 3. Diagnóstico inicial do aluno

- **Problema:** o ciclo começa no "diagnóstico", mas não há uma ferramenta própria para isso. Hoje o mentor começa sem dados.
- **Como funciona:** ao entrar, o aluno recebe (se o mentor quiser) uma lista diagnóstica por matéria. O resultado preenche o primeiro retrato do mapa de domínio, marcado como "diagnóstico inicial".
- **Para o mentor:** sabe por onde começar desde a primeira semana.
- **Para o aluno:** sente que o plano foi feito para ele.
- **Complexidade:** baixa, porque é uma lista com finalidade "diagnóstica", já prevista no banco.
- **Recomendação:** **agora**, junto da etapa 1.4, só com a marcação. O uso no mapa entra na Fase 4.

### 4. Visão da turma por questão

- **Problema:** se 80% dos alunos erram a questão 7, o problema provavelmente é a explicação, o gabarito ou a questão, não cada aluno.
- **Como funciona:** na visão da lista, cada questão mostra o percentual de acerto da turma e a alternativa mais marcada. Questões fora do padrão ganham destaque ("conferir gabarito?").
- **Para o mentor:** acha erros de gabarito na hora e decide fazer uma explicação coletiva em vez de 20 individuais.
- **Para o aluno:** menos chance de ser corrigido com gabarito errado.
- **Complexidade:** baixa.
- **Recomendação:** **agora**, na etapa 1.8.

### 5. Respostas prontas do mentor

- **Problema:** o mentor escreve a mesma explicação para vários alunos, e isso não escala.
- **Como funciona:** o mentor salva comentários, áudios e links como "explicações" ligadas a um assunto ou a uma questão e reutiliza com um clique, podendo personalizar.
- **Para o mentor:** atende muitos alunos sem perder o tom pessoal.
- **Para o aluno:** recebe a explicação mais rápido.
- **Complexidade:** baixa a média.
- **Recomendação:** futuramente, na Fase 3.

### 6. Calibração de confiança (metacognição)

- **Problema:** o aluno que acerta chutando acha que domina o assunto, e o que erra com certeza alta tem um conceito errado.
- **Como funciona:** um gráfico simples cruza confiança e acerto. Ele destaca "acertou com confiança baixa" (frágil) e "errou com confiança alta" (conceito errado), por assunto.
- **Para o mentor:** distingue lacuna de conteúdo de conceito errado, o que pede intervenções diferentes.
- **Para o aluno:** aprende a avaliar o que de fato sabe.
- **Complexidade:** baixa, porque os dados já vêm da fase 1.
- **Recomendação:** Fase 4 (etapa 4.2).

### 7. Resumo semanal do mentor para o aluno

- **Problema:** o aluno nem sempre percebe o acompanhamento. A especificação quer que ele sinta isso.
- **Como funciona:** no fim da semana, a plataforma monta um rascunho com os números da semana, as evoluções e os pontos de atenção. O mentor edita, escreve uma mensagem e publica. Depois isso pode virar o relatório para os pais, que estava previsto para a versão 2.
- **Para o mentor:** fecha a semana em poucos minutos.
- **Para o aluno:** vê o próprio progresso pelo olhar do mentor.
- **Complexidade:** média.
- **Recomendação:** futuramente, depois da Fase 2.

### 8. Grupos de alunos (turmas)

- **Problema:** mentores com 30 ou mais alunos atribuem listas e avisos um por um.
- **Como funciona:** o mentor cria grupos ("3º ano Medicina", "Turma Fuvest") e atribui listas, metas e avisos ao grupo inteiro, podendo ajustar por aluno.
- **Para o mentor:** economiza muito tempo.
- **Para o aluno:** nada muda para ele.
- **Complexidade:** média.
- **Recomendação:** futuramente.

### 9. Banco de questões com etiquetas e busca

- **Problema:** com o tempo, o mentor acumula centenas de questões e não acha as que já tem.
- **Como funciona:** busca por matéria, assunto, fonte, dificuldade e "já usada com este aluno", para montar listas de reforço a partir do próprio banco.
- **Para o mentor:** monta reforço em minutos, sem repetir questões que o aluno já viu.
- **Para o aluno:** reforço sob medida.
- **Complexidade:** baixa a média.
- **Recomendação:** Fase 2, junto das intervenções (etapa 2.4).

### 10. Instalar como aplicativo (PWA)

- **Problema:** o aluno usa no celular e precisa abrir o navegador e lembrar o endereço.
- **Como funciona:** o site vira "instalável" (ícone na tela inicial, abre como aplicativo), sem loja de aplicativos e sem custo.
- **Para o mentor:** alunos mais engajados.
- **Para o aluno:** acesso em um toque.
- **Complexidade:** baixa.
- **Recomendação:** futuramente, antes do lançamento real.

### 11. Avisos no celular (push) gratuitos

- **Problema:** notificações dentro da plataforma só são vistas quando a pessoa entra.
- **Como funciona:** depois da sugestão 10, a plataforma envia avisos ao celular com permissão do usuário (padrão aberto dos navegadores, gratuito), respeitando as preferências da seção 14.
- **Para o mentor:** sabe na hora quando um aluno pede ajuda.
- **Para o aluno:** lembrete de prazo e aviso de feedback recebido.
- **Complexidade:** média.
- **Recomendação:** futuramente.

### 12. Privacidade e consentimento (LGPD)

- **Problema:** a plataforma vai guardar fotos, diário e desempenho de adolescentes, muitas vezes menores de idade. A LGPD exige cuidado especial com isso.
- **Como funciona:** termo de uso e aviso de privacidade no cadastro, consentimento registrado, opção de o aluno baixar e apagar os próprios dados e registro de ações importantes (quem apagou, quem recorrigiu).
- **Para o mentor:** segurança jurídica para vender a plataforma.
- **Para o aluno e os pais:** confiança.
- **Complexidade:** média. O texto jurídico deve ser revisado por um advogado. Eu preparo a parte técnica e um rascunho claramente marcado como rascunho.
- **Recomendação:** **antes de convidar alunos reais**.

### 13. Leitura assistida por IA (opcional e paga)

- **Problema:** a importação gratuita de PDF tem limites (risco 1).
- **Como funciona:** um botão opcional "ler com IA" envia a página a um modelo de visão, que devolve as questões estruturadas, sempre para conferência do mentor.
- **Para o mentor:** importar uma prova inteira com figuras em minutos.
- **Para o aluno:** nada muda para ele.
- **Complexidade:** média. **Tem custo por página.**
- **Recomendação:** só quando houver assinantes e se você autorizar. Fica registrado aqui como possibilidade, sem implementação.
