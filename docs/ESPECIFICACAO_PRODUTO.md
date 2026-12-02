# VISÃO E ESPECIFICAÇÃO DO PRODUTO
## Plataforma de acompanhamento inteligente da aprendizagem e mentoria

Quero realizar uma evolução significativa na plataforma que já está construída.

A plataforma atual já possui funcionalidades implementadas e funcionando. Não quero começar um projeto novo, reconstruir tudo do zero ou descartar o que já foi desenvolvido.

Quero transformar o produto em uma plataforma educacional muito mais completa, profissional e diferenciada, com foco no acompanhamento individualizado da aprendizagem e na aproximação entre mentor e estudante.

Leia este documento integralmente antes de começar.

**Este documento representa a visão oficial do produto e deve ser tratado como a especificação principal desta evolução.**

Não quero que você substitua as decisões aqui descritas por uma interpretação própria. Você pode identificar oportunidades de melhoria, sugerir novas funcionalidades e propor soluções técnicas melhores, mas deve apresentar essas sugestões separadamente, sem modificar o escopo definido sem minha aprovação.

---

# 1. VISÃO CENTRAL DO PRODUTO

A plataforma não deve ser apenas um sistema de organização de estudos.

Não quero um produto que simplesmente permita:

- Cadastrar tarefas.
- Montar cronogramas.
- Registrar horas estudadas.
- Enviar mensagens.
- Marcar atividades como concluídas.
- Acompanhar porcentagens de progresso.

Essas funcionalidades são importantes, mas não representam o diferencial do produto.

Quero construir um ambiente de acompanhamento pedagógico contínuo, no qual o mentor consiga compreender profundamente o processo de aprendizagem de cada estudante.

A ideia central é:

**O mentor precisa conseguir entender como o aluno está estudando, o que está aprendendo, onde está tendo dificuldades, por que está errando e qual deve ser a próxima intervenção pedagógica.**

A plataforma deve aproximar mentor e estudante a ponto de o mentor ter uma compreensão muito mais completa da rotina de estudos do aluno, como se estivesse acompanhando sua preparação de perto.

Isso não significa vigiar o estudante continuamente. Significa transformar suas atividades, dificuldades, dúvidas, respostas e evolução em informações úteis para um acompanhamento verdadeiramente individualizado.

## O ciclo central do produto

Toda a arquitetura deve girar em torno deste ciclo:

1. Diagnóstico: identificar o nível atual e as dificuldades do estudante.
2. Planejamento: definir o que precisa ser estudado.
3. Execução: o aluno realiza as atividades.
4. Registro: a plataforma coleta evidências sobre o desempenho.
5. Análise: as informações são organizadas por disciplina, assunto e tipo de dificuldade.
6. Intervenção: o mentor identifica o que precisa ser corrigido e orienta o aluno.
7. Reavaliação: novas atividades permitem verificar se houve evolução.

O produto deve fechar esse ciclo continuamente.

Não basta registrar o que aconteceu. É necessário transformar os registros em informações que ajudem o mentor a tomar decisões pedagógicas.

---

# 2. PRINCÍPIO FUNDAMENTAL: DOIS AMBIENTES CONECTADOS

A plataforma possui dois perfis principais:

- Estudante.
- Mentor.

Eles não devem funcionar como sistemas independentes.

Os dois precisam compartilhar uma mesma estrutura de informações, com permissões diferentes.

## Ambiente do estudante

O aluno deve conseguir:

- Visualizar seu planejamento.
- Consultar as atividades atribuídas pelo mentor.
- Resolver ou registrar listas de exercícios.
- Informar suas respostas e identificar seus erros.
- Enviar fotos de resoluções manuscritas.
- Registrar dúvidas e dificuldades.
- Acompanhar seu desempenho.
- Receber orientações e feedbacks.
- Consultar seu histórico.
- Conversar com o mentor.
- Visualizar suas metas e evolução.

A experiência precisa ser simples e rápida. Não quero transformar cada atividade em um formulário burocrático.

## Ambiente do mentor

O mentor deve conseguir:

- Visualizar todos os seus estudantes.
- Consultar o histórico individual de cada aluno.
- Criar e atribuir atividades.
- Criar listas de exercícios.
- Cadastrar ou importar questões e gabaritos.
- Analisar respostas e erros.
- Visualizar dificuldades recorrentes.
- Comentar resoluções.
- Enviar orientações personalizadas.
- Alterar planejamentos.
- Criar intervenções pedagógicas.
- Acompanhar a evolução após cada intervenção.
- Receber alertas sobre situações que merecem atenção.

O mentor deve ter uma visão geral de sua carteira de alunos e também conseguir entrar profundamente no acompanhamento individual de qualquer estudante.

---

# 3. MÓDULO PRINCIPAL: LISTAS INTELIGENTES

Esta é uma das funcionalidades mais importantes do produto.

Quero transformar a aplicação e correção de listas de exercícios em um processo estruturado, integrado ao acompanhamento pedagógico.

Atualmente, registrar que um estudante fez 20 questões e acertou 14 é uma informação muito limitada.

Precisamos saber quais foram as questões erradas, quais assuntos estavam envolvidos, quais alternativas foram selecionadas e quais dificuldades podem estar relacionadas aos erros.

## 3.1. Criação da lista pelo mentor

O mentor deve ter uma área para criar uma nova atividade.

Exemplo:

Nome: Lista 04 — Equilíbrio químico.

Disciplina: Química.

Assunto: Equilíbrio químico.

Quantidade: 20 questões.

Prazo: sexta-feira.

Orientações: revisar o conteúdo antes da resolução.

O mentor deve poder:

- Criar atividades manualmente.
- Adicionar questões individualmente.
- Importar arquivos PDF.
- Importar imagens.
- Inserir questões por texto.
- Cadastrar gabaritos.
- Associar cada questão a uma disciplina.
- Associar cada questão a um assunto específico.
- Definir o nível de dificuldade, quando conhecido.
- Adicionar observações e instruções.
- Definir prazo e quantidade de tentativas, quando aplicável.

## 3.2. Importação e reconhecimento de questões

Quero explorar a possibilidade de importar listas em PDF.

O sistema deve tentar identificar:

- Numeração das questões.
- Enunciados.
- Alternativas.
- Imagens e figuras.
- Tabelas.
- Fórmulas matemáticas.
- Separação entre questões.
- Gabaritos, quando presentes.

O sistema deve estruturar as questões individualmente.

Entretanto, é fundamental que exista uma etapa de conferência pelo mentor.

Não podemos permitir que o reconhecimento automático associe incorretamente uma questão a um gabarito.

O sistema deve indicar informações que foram identificadas automaticamente e permitir que o mentor corrija:

- Numeração.
- Enunciado.
- Alternativas.
- Disciplina.
- Assunto.
- Gabarito.
- Imagens associadas.

Se uma questão não puder ser reconhecida adequadamente, deve ser possível cadastrá-la manualmente.

Não invente respostas, enunciados ou associações.

## 3.3. Experiência do estudante

Quando o mentor atribuir a lista, o aluno deverá encontrá-la em sua área de atividades.

Ao abrir a lista, deve visualizar:

- Nome da atividade.
- Orientações do mentor.
- Prazo.
- Questões.
- Progresso da resolução.
- Possibilidade de registrar respostas.

Quero dois modos de registro.

### Modo rápido

O aluno informa apenas quais questões errou.

Exemplo:

Errei: 3, 7, 11, 15, 18 e 20.

É uma opção rápida para quem já resolveu a lista em papel.

### Modo completo

O aluno informa a alternativa que marcou em cada questão.

Exemplo:

Q1: A

Q2: C

Q3: D

Q4: B

O sistema compara as respostas com o gabarito cadastrado pelo mentor.

O aluno pode visualizar seu resultado após o envio, conforme as configurações da atividade.

A plataforma deve calcular automaticamente:

- Total de questões.
- Total de acertos.
- Total de erros.
- Aproveitamento percentual.
- Questões não respondidas.
- Alternativas selecionadas.
- Questões que precisam de revisão.

Não misture questões não respondidas com questões erradas sem deixar essa distinção explícita.

## 3.4. Revisão dos erros

Depois de registrar o resultado, o estudante deve poder revisar suas questões incorretas.

Para cada questão errada, permitir que ele informe:

- Não sabia o conteúdo.
- Não conseguiu interpretar o enunciado.
- Errou o cálculo.
- Confundiu conceitos.
- Cometeu um erro de atenção.
- Não conseguiu administrar o tempo.
- Ficou em dúvida entre alternativas.
- Outro motivo.

Também deve existir um campo opcional para observações.

Exemplo:

"Confundi a expressão de Kc e acabei invertendo produtos e reagentes."

O aluno pode:

- Escrever uma observação.
- Registrar uma dúvida.
- Anexar uma foto da resolução.
- Anexar uma imagem do caderno.
- Solicitar ajuda do mentor.

Também quero um indicador opcional de confiança na resposta:

- Muito baixa.
- Baixa.
- Média.
- Alta.

Esse indicador ajuda a diferenciar um acerto por domínio do conteúdo de um acerto por chute.

Não obrigue o estudante a preencher todos esses campos. A experiência deve ser rápida, com preenchimento opcional e progressivo.

## 3.5. Informações que devem chegar ao mentor

Após o envio da atividade, o mentor deve conseguir visualizar:

- Quantas questões foram resolvidas.
- Quantas foram acertadas.
- Quantas foram erradas.
- Percentual de aproveitamento.
- Alternativas escolhidas.
- Número das questões erradas.
- Assuntos associados às questões.
- Motivos de erro informados pelo aluno.
- Observações.
- Fotos e resoluções anexadas.
- Tempo de realização, quando registrado.
- Histórico de tentativas, se permitido.

O mentor deve conseguir abrir cada questão individualmente e compreender exatamente o que aconteceu.

Não quero que a plataforma mostre somente uma porcentagem.

Quero que o mentor consiga investigar os erros.

## 3.6. Histórico das listas

Todas as atividades devem ficar armazenadas no histórico individual do aluno.

Isso permitirá comparar:

- Desempenho entre listas.
- Evolução por assunto.
- Questões que foram erradas repetidamente.
- Tipos de erro mais frequentes.
- Evolução após revisões.
- Desempenho em diferentes períodos.

A plataforma deve preservar o histórico de cada tentativa, sem sobrescrever resultados anteriores.

---

# 4. PAINEL INDIVIDUAL DO ESTUDANTE PARA O MENTOR

Este deve ser um dos ambientes mais importantes de toda a plataforma.

Ao entrar no perfil de um aluno, o mentor precisa encontrar uma visão organizada e aprofundada de sua trajetória.

Não quero apenas um perfil com nome, foto, horas estudadas e uma barra de progresso.

Quero um verdadeiro painel pedagógico individual.

## 4.1. Resumo geral

Exibir:

- Nome do aluno.
- Objetivo acadêmico.
- Vestibulares de interesse.
- Fase atual da preparação.
- Metas.
- Próximas provas.
- Atividades recentes.
- Progresso geral.
- Indicadores de consistência.

## 4.2. Desempenho acadêmico

Exibir indicadores como:

- Questões resolvidas.
- Questões acertadas.
- Aproveitamento geral.
- Desempenho por disciplina.
- Desempenho por assunto.
- Evolução ao longo do tempo.
- Comparação entre atividades.
- Evolução após intervenções pedagógicas.

As informações devem permitir que o mentor identifique quais disciplinas e assuntos merecem mais atenção.

## 4.3. Mapa de domínio dos conteúdos

Criar uma visualização organizada por disciplina e assunto.

Exemplo:

QUÍMICA

- Estequiometria: domínio consistente.
- Ligações químicas: em desenvolvimento.
- Equilíbrio químico: precisa de atenção.
- Eletroquímica: ainda sem evidências suficientes.

MATEMÁTICA

- Funções: domínio consistente.
- Geometria: em desenvolvimento.
- Probabilidade: precisa de atenção.

Cada assunto deve possuir um indicador de situação.

Sugestão de estados:

- Domínio consistente.
- Em desenvolvimento.
- Precisa de atenção.
- Não avaliado.

A classificação deve ser baseada em evidências suficientes e recentes.

Não classifique um aluno como ruim em determinado assunto apenas porque errou uma única questão.

Considere quantidade de questões, dificuldade, recência, histórico e evolução.

Quando não houver dados suficientes, exiba "Dados insuficientes" ou "Ainda não avaliado".

## 4.4. Histórico detalhado de erros

O mentor deve conseguir consultar um histórico de dificuldades.

Exemplo:

Química — Equilíbrio químico.

- 12 questões realizadas.
- 7 acertos.
- 5 erros.
- 3 erros relacionados à montagem da expressão de Kc.
- 2 erros relacionados à interpretação.

Ao abrir o assunto, o mentor deve encontrar as atividades que originaram esses dados e conseguir acessar as questões correspondentes.

Não quero indicadores sem possibilidade de investigação.

Todo dado importante deve permitir acessar sua origem.

## 4.5. Histórico de intervenções

Registrar:

- Dificuldade identificada.
- Orientação enviada pelo mentor.
- Atividade de reforço atribuída.
- Data da intervenção.
- Resultado posterior.
- Evolução observada.

Assim, o mentor consegue avaliar se suas orientações estão funcionando.

---

# 5. CENTRAL DE ACOMPANHAMENTO DO MENTOR

Quero uma área específica chamada Central de Acompanhamento.

Sua finalidade é ajudar o mentor a identificar quais estudantes precisam de atenção e quais situações merecem alguma ação.

Não quero que o mentor precise abrir manualmente todos os perfis para descobrir problemas.

A central deve reunir situações relevantes.

Exemplos:

### Dificuldade recorrente

Um estudante voltou a errar questões de equilíbrio químico, mesmo depois de receber uma atividade de revisão.

### Queda no ritmo de estudos

O estudante está realizando menos atividades do que o planejado.

### Feedback pendente

Um estudante enviou uma resolução manuscrita e está aguardando uma resposta.

### Atividade atrasada

Uma atividade ultrapassou o prazo e ainda não foi concluída.

### Evolução positiva

Um estudante melhorou seu desempenho em determinado assunto.

### Dúvida importante

O estudante registrou uma dúvida ou solicitou ajuda.

Cada situação deve apresentar:

- Aluno relacionado.
- O que aconteceu.
- Por que merece atenção.
- Evidências que sustentam a informação.
- Data.
- Possível ação recomendada.
- Acesso ao perfil ou atividade correspondente.

## Regras fundamentais

Não crie alertas aleatórios.

Não classifique automaticamente o aluno como desmotivado, preguiçoso ou incapaz.

Uma queda no número de atividades registradas não significa necessariamente falta de esforço.

A plataforma deve apresentar fatos observáveis, não julgamentos.

As sugestões de intervenção são recomendações para o mentor avaliar, não decisões pedagógicas automáticas.

O mentor deve poder marcar uma situação como:

- Resolvida.
- Em acompanhamento.
- Não requer intervenção.
- Adiada.

Também deve existir um histórico dessas decisões.

---

# 6. COMUNICAÇÃO E PROXIMIDADE ENTRE MENTOR E ALUNO

Quero que a comunicação seja integrada às atividades e ao contexto pedagógico.

Não quero apenas uma caixa de mensagens genérica.

A plataforma deve permitir uma comunicação contextualizada.

## 6.1. Conversas

Criar um ambiente de comunicação no qual aluno e mentor possam:

- Enviar mensagens.
- Compartilhar imagens.
- Enviar arquivos.
- Registrar dúvidas.
- Receber orientações.
- Consultar o histórico.

## 6.2. Comentários associados a atividades

O mentor deve conseguir comentar diretamente em uma lista, questão ou resolução.

Exemplo:

O aluno errou a questão 7.

O mentor abre a questão, analisa a resolução e deixa um comentário específico.

O aluno recebe a orientação vinculada àquela questão.

Isso é muito mais útil do que receber uma mensagem genérica.

## 6.3. Áudios e vídeos

Permitir que o mentor envie:

- Áudios curtos.
- Vídeos explicativos.
- Gravações de tela, se tecnicamente viável.
- Explicações direcionadas a uma dificuldade.

O conteúdo deve ficar associado ao aluno e, quando pertinente, à atividade ou assunto correspondente.

## 6.4. Mural de avisos

Criar um espaço para:

- Comunicados gerais.
- Orientações.
- Alterações no planejamento.
- Informações sobre provas.
- Avisos importantes.

O mentor deve poder definir se o comunicado é geral ou destinado a determinados alunos.

---

# 7. CORREÇÃO COMENTADA DE RESOLUÇÕES

Quero explorar uma funcionalidade que aproxime ainda mais o professor do processo de raciocínio do estudante.

O aluno deve poder enviar fotos de suas resoluções manuscritas.

O mentor poderá abrir a imagem e fazer comentários sobre trechos específicos.

Exemplo:

O aluno resolve uma questão de Física e chega ao resultado errado.

O mentor identifica que o erro aconteceu na passagem entre duas equações.

Em vez de escrever apenas "rever o cálculo", pode marcar aquele trecho da resolução e explicar o problema.

A funcionalidade deve permitir:

- Upload de imagens.
- Organização por atividade e questão.
- Comentários associados à imagem.
- Marcações ou anotações visuais, se viável.
- Respostas do aluno.
- Histórico de correções.
- Status de correção.

Se a implementação de anotações sobre a imagem exigir mais trabalho, priorize primeiro comentários vinculados à resolução e deixe a marcação visual como evolução posterior.

---

# 8. DIÁRIO DE APRENDIZAGEM

Quero uma funcionalidade chamada Diário de Aprendizagem.

A ideia é permitir que o aluno registre brevemente sua experiência de estudo.

Exemplos:

- O que estudou hoje.
- O que conseguiu compreender.
- Onde teve dificuldade.
- O que ficou pendente.
- Quais dúvidas surgiram.
- Como avaliou sua própria produtividade.

O mentor poderá consultar esses registros em ordem cronológica.

O objetivo não é criar mais uma obrigação para o aluno.

A experiência deve ser simples, rápida e opcional.

O mentor deve conseguir responder ao registro e transformar uma dificuldade relatada em uma orientação ou atividade.

---

# 9. PLANEJAMENTO ADAPTATIVO

A plataforma já possui funcionalidades de planejamento e organização dos estudos.

Quero evoluí-las para que o planejamento possa ser ajustado com base no desempenho real do aluno.

Exemplo:

O aluno tinha uma atividade de equilíbrio químico programada.

Ao realizá-la, apresentou dificuldade significativa em determinado conteúdo.

O mentor pode:

1. Identificar a dificuldade.
2. Criar uma atividade de reforço.
3. Ajustar o planejamento.
4. Redistribuir atividades futuras.
5. Definir uma nova data para avaliação.

O sistema deve ajudar a visualizar o impacto das alterações.

Não quero que o sistema altere automaticamente todo o cronograma do aluno sem autorização.

O mentor continua sendo responsável pelas decisões pedagógicas.

A plataforma deve facilitar essas decisões e apresentar informações que ajudem no planejamento.

---

# 10. SESSÕES DE ESTUDO E ACOMPANHAMENTO

Quero explorar uma funcionalidade de sessões de estudo.

O aluno pode iniciar uma sessão vinculada a uma atividade ou disciplina.

O sistema registra:

- Horário de início.
- Horário de término.
- Duração.
- Atividade relacionada.
- Observações.
- Status da sessão.

O mentor poderá visualizar o histórico e comparar o tempo registrado com o planejamento.

No futuro, podemos evoluir para sessões compartilhadas, nas quais o aluno e o mentor participem de uma atividade de acompanhamento.

Não quero rastreamento invasivo, monitoramento de tela ou captura de atividade sem consentimento.

O objetivo é oferecer contexto para o acompanhamento, respeitando a privacidade do estudante.

---

# 11. INTELIGÊNCIA E ANÁLISE PEDAGÓGICA

Quero que a plataforma consiga transformar os dados registrados em informações úteis.

Mas é importante separar três coisas:

1. Dados objetivos: respostas, acertos, erros, datas e atividades.
2. Análises: padrões observados a partir dos dados.
3. Recomendações: possíveis ações que o mentor pode considerar.

Essas categorias não devem ser confundidas.

Exemplo:

Dado objetivo:
O aluno errou 5 de 12 questões relacionadas à constante de equilíbrio.

Análise:
3 dos 5 erros foram associados pelo aluno à dificuldade de montar a expressão de Kc.

Recomendação:
O mentor pode considerar uma revisão específica sobre a montagem das expressões de equilíbrio.

A plataforma deve apresentar a origem de cada análise.

## Indicadores possíveis

- Taxa de acerto por disciplina.
- Taxa de acerto por assunto.
- Evolução por período.
- Erros recorrentes.
- Dificuldades autorrelatadas.
- Questões que exigiram mais tempo.
- Confiança nas respostas.
- Evolução após intervenções.
- Cumprimento do planejamento.

Não invente dados nem apresente inferências como fatos.

Não faça diagnósticos psicológicos ou conclusões definitivas sobre o comportamento do aluno.

Quando os dados forem insuficientes, deixe isso explícito.

A inteligência do produto deve apoiar o trabalho humano do mentor, não substituir o professor.

---

# 12. DASHBOARD DO ESTUDANTE

O dashboard do aluno deve ser um centro de acompanhamento da própria jornada.

Quero que ele consiga responder rapidamente:

- O que preciso estudar hoje?
- Quais atividades estão pendentes?
- Como estou evoluindo?
- Em quais assuntos tenho mais dificuldade?
- Quais orientações meu mentor deixou?
- O que preciso melhorar nesta semana?

A página inicial pode reunir:

1. Próximas atividades.
2. Cronograma semanal.
3. Resumo de desempenho.
4. Metas.
5. Orientações recentes do mentor.
6. Pendências.
7. Evolução por disciplina.
8. Próximas provas.

Não exiba tudo indiscriminadamente.

Trabalhe com hierarquia visual e priorize as informações que realmente ajudam o aluno a agir.

---

# 13. GAMIFICAÇÃO DISCRETA

Podemos aproveitar elementos de gamificação, mas eles devem reforçar a aprendizagem.

Funcionalidades possíveis:

- Metas alcançadas.
- Marcos de evolução.
- Consistência.
- Conquistas por objetivos.
- Mensagens de incentivo.

Não quero:

- Excesso de XP.
- Medalhas para qualquer ação.
- Rankings que incentivem competição desnecessária.
- Elementos infantis.
- Animações constantes.
- Notificações sem relevância.

O foco é progresso acadêmico real.

---

# 14. NOTIFICAÇÕES E PENDÊNCIAS

As notificações devem ser contextuais e úteis.

Exemplos:

- Nova atividade atribuída.
- Feedback recebido.
- Comentário do mentor.
- Dúvida respondida.
- Prazo próximo.
- Atividade atrasada.
- Nova orientação.
- Solicitação de revisão.

O mentor também deve receber notificações sobre:

- Atividades concluídas.
- Resultados enviados.
- Dúvidas registradas.
- Resoluções enviadas.
- Solicitações de ajuda.
- Situações relevantes de acompanhamento.

Permitir controle de notificações para evitar excesso de mensagens.

---

# 15. EXPERIÊNCIA VISUAL E DESIGN SYSTEM

Todas essas funcionalidades devem respeitar a identidade visual que já definimos anteriormente.

Não quero que a expansão funcional transforme a plataforma em um sistema administrativo confuso.

A direção visual oficial é:

- Institucional e contemporânea.
- Profissional e sofisticada.
- Identidade azul mais clara e marcante.
- Azul céu, azul médio e azul oceano.
- Fundos com profundidade e variações sutis.
- Tema claro e escuro.
- Inter para textos e Manrope para títulos.
- Componentes personalizados.
- Cards com composição editorial e hierarquia.
- Gráficos claros e didáticos.
- Ícones consistentes.
- Animações discretas.
- Excelente experiência desktop e mobile.

A referência visual da plataforma do Vinicius Borges serve como inspiração para a sensação de uma identidade azul mais clara e uma experiência de entrada mais interessante, mas não deve ser copiada.

Não quero uma interface genérica de dashboard.

Também não quero excesso de cards, bordas, sombras ou caixas dentro de caixas.

Cada módulo precisa ter uma composição visual própria, mantendo consistência com o design system.

Todos os componentes interativos devem ser personalizados e possuir estados de foco, seleção, hover e carregamento adequados.

Não utilize seletores padrão do navegador quando for possível implementar componentes personalizados acessíveis.

---

# 16. ARQUITETURA E INTEGRIDADE DOS DADOS

Esta parte é obrigatória.

Antes de implementar, analise a estrutura técnica atual.

Identifique:

- Tecnologias utilizadas.
- Banco de dados.
- Modelos existentes.
- Relações entre alunos e mentores.
- Sistema de autenticação.
- Permissões.
- Componentes existentes.
- Funcionalidades já implementadas.
- Fluxos de navegação.

Não recrie funcionalidades que já existem sem necessidade.

Não substitua componentes funcionais simplesmente por preferência estética.

Não apague dados existentes.

Não faça migrações destrutivas.

Não utilize dados fictícios como se fossem resultados reais.

Quando criar dados de demonstração, identifique-os claramente como demonstração.

## Entidades que provavelmente serão necessárias

Avalie a estrutura atual e considere, quando apropriado:

- Student.
- Mentor.
- Mentorship.
- StudyPlan.
- StudyTask.
- Subject.
- Topic.
- ExerciseList.
- Question.
- Alternative.
- AnswerKey.
- Assignment.
- StudentAttempt.
- QuestionResponse.
- ErrorReason.
- StudentDoubt.
- ResolutionAttachment.
- MentorFeedback.
- Intervention.
- LearningJournalEntry.
- StudySession.
- Notification.

Esses nomes são referências conceituais, não uma exigência de nomenclatura.

O importante é construir relações consistentes.

Uma questão precisa pertencer à lista correta.

Uma resposta precisa pertencer à tentativa correta do aluno.

Uma atividade precisa estar vinculada ao mentor e ao estudante correspondentes.

Uma intervenção precisa conseguir apontar para a dificuldade que a motivou.

O histórico precisa preservar tentativas anteriores.

## Segurança e privacidade

Garanta que:

- Um aluno só acesse seus próprios dados.
- Um mentor só acesse alunos sob sua responsabilidade.
- Arquivos e resoluções respeitem as permissões.
- Dados pessoais não sejam expostos indevidamente.
- Ações importantes tenham registros adequados.
- Exclusões e alterações de histórico sejam tratadas cuidadosamente.

---

# 17. ORGANIZAÇÃO DA NAVEGAÇÃO

Avalie a navegação atual e adapte-a para acomodar os novos módulos sem gerar excesso de opções.

Uma estrutura conceitual possível:

## Estudante

- Início.
- Meu planejamento.
- Atividades.
- Desempenho.
- Diário de aprendizagem.
- Comunicação.
- Meu progresso.

## Mentor

- Visão geral.
- Meus alunos.
- Central de acompanhamento.
- Atividades e listas.
- Desempenho.
- Planejamentos.
- Comunicação.
- Configurações.

Você pode ajustar a organização para preservar a navegação já existente, mas todas as funcionalidades precisam ser facilmente encontradas.

Não coloque tudo no menu principal se isso prejudicar a experiência.

---

# 18. ORDEM DE IMPLEMENTAÇÃO

Não quero que você tente construir todos os módulos simultaneamente e entregue uma versão superficial.

A prioridade é implementar corretamente o núcleo que gera o diferencial do produto.

## FASE 1 — Núcleo pedagógico

Prioridade máxima.

1. Criação e atribuição de listas pelo mentor.
2. Importação e cadastro de questões.
3. Cadastro e conferência de gabaritos.
4. Registro rápido e completo de respostas pelo aluno.
5. Correção automática.
6. Identificação das questões erradas.
7. Registro dos motivos dos erros.
8. Histórico de tentativas.
9. Painel individual do aluno para o mentor.
10. Análise de desempenho por disciplina e assunto.

Essa fase deve funcionar de ponta a ponta.

## FASE 2 — Acompanhamento e intervenção

1. Central de acompanhamento.
2. Histórico de dificuldades.
3. Registro de intervenções.
4. Atribuição de atividades de reforço.
5. Feedback contextualizado.
6. Notificações.
7. Comparação de desempenho antes e depois das intervenções.

## FASE 3 — Proximidade e acompanhamento avançado

1. Diário de aprendizagem.
2. Correção comentada de resoluções.
3. Upload de fotos e arquivos.
4. Comentários em atividades.
5. Áudios e vídeos.
6. Sessões de estudo.
7. Planejamento adaptativo.

## FASE 4 — Inteligência pedagógica avançada

1. Mapa de domínio dos conteúdos.
2. Identificação de padrões de erro.
3. Análise de evolução.
4. Recomendações contextuais.
5. Priorização de situações que precisam de atenção.
6. Relatórios individuais mais completos.

A ordem pode ser refinada tecnicamente, mas não elimine funcionalidades do escopo sem apresentar a justificativa.

---

# 19. CRITÉRIOS DE QUALIDADE E ACEITAÇÃO

Não considere uma funcionalidade concluída apenas porque existe uma tela visualmente pronta.

Cada módulo precisa funcionar de ponta a ponta.

Exemplo da lista inteligente:

1. O mentor cria uma lista.
2. Adiciona questões.
3. Cadastra o gabarito.
4. Atribui a lista a um aluno.
5. O aluno acessa a atividade.
6. Registra suas respostas.
7. O sistema corrige.
8. O aluno informa seus erros e dificuldades.
9. O resultado aparece no painel do mentor.
10. O mentor consegue abrir as questões erradas.
11. O mentor deixa um comentário ou cria uma intervenção.
12. O aluno recebe a orientação.
13. Uma atividade posterior permite verificar a evolução.
14. O histórico registra todo o processo.

Esse fluxo é o exemplo de qualidade que espero dos demais módulos.

Também exijo:

- Estados vazios bem projetados.
- Estados de carregamento.
- Tratamento de erros.
- Validação de formulários.
- Responsividade.
- Permissões corretas.
- Persistência real no banco de dados.
- Testes dos fluxos principais.

Não utilize botões decorativos sem ação real.

Não simule funcionalidades que ainda não foram implementadas.

Se alguma funcionalidade depender de uma integração externa ou de um recurso ainda indisponível, deixe isso claro.

---

# 20. INSTRUÇÕES DE EXECUÇÃO

Quero que você siga esta ordem de trabalho.

### Etapa 1 — Auditoria

Analise o projeto atual.

Identifique o que já existe, o que funciona e o que precisa ser ampliado.

Não altere nada destrutivamente nessa etapa.

### Etapa 2 — Arquitetura funcional

Mapeie como as novas funcionalidades se conectam às funcionalidades existentes.

Defina as relações de dados necessárias.

Identifique dependências e riscos.

### Etapa 3 — Plano de implementação

Apresente um plano organizado por módulos e etapas.

Não reduza o escopo definido neste documento.

Se identificar limitações técnicas, apresente-as e proponha uma solução.

### Etapa 4 — Implementação

Implemente de forma incremental, preservando as funcionalidades atuais.

Comece pelo núcleo da Fase 1.

Priorize fluxos completos e funcionais em vez de muitas telas superficiais.

### Etapa 5 — Validação

Teste o fluxo completo com perfis de mentor e estudante.

Verifique se os dados registrados pelo aluno aparecem corretamente para o mentor.

Teste permissões, histórico, correção e notificações.

Corrija inconsistências antes de avançar.

---

# 21. LIBERDADE PARA SUGESTÕES ADICIONAIS

Quero que você utilize sua capacidade de análise para identificar oportunidades de tornar o produto ainda melhor.

Se enxergar funcionalidades que possam aumentar significativamente a qualidade do acompanhamento pedagógico, pode sugeri-las.

Entretanto, siga estas regras:

1. Não substitua nenhuma funcionalidade definida neste documento.
2. Não elimine nenhum requisito por considerar outra solução mais simples.
3. Não altere a identidade do produto.
4. Não modifique a arquitetura funcional principal sem apresentar a justificativa.
5. Não implemente funcionalidades adicionais que mudem o escopo sem minha aprovação.

Crie uma seção separada chamada **"Sugestões adicionais do Claude"**.

Nela, apresente ideias novas que não estão neste documento.

Para cada sugestão, explique:

- Qual problema resolve.
- Como funcionaria.
- Qual seria o benefício para o mentor.
- Qual seria o benefício para o aluno.
- Complexidade aproximada.
- Se recomenda implementar agora ou futuramente.

Você pode ser criativo e propor melhorias ambiciosas, mas deve preservar integralmente a visão definida aqui.

---

# 22. RESULTADO FINAL ESPERADO

Quero construir uma plataforma na qual o mentor tenha uma compreensão profunda da evolução de cada estudante.

Ele deve conseguir identificar dificuldades, analisar questões erradas, compreender padrões, visualizar resoluções, enviar feedback personalizado, reorganizar o planejamento e verificar se suas intervenções estão funcionando.

O aluno, por sua vez, deve sentir que não está apenas cumprindo uma lista de tarefas.

Ele deve perceber que existe um acompanhamento individualizado, que suas dificuldades são consideradas e que seu planejamento pode evoluir conforme seu desempenho.

A plataforma deve transformar informações dispersas em acompanhamento pedagógico estruturado.

**A grande proposta do produto é conectar diagnóstico, planejamento, execução, análise, intervenção e evolução em um único ambiente.**

Não quero apenas uma plataforma que registre o estudo.

Quero uma plataforma que ajude o mentor a compreender e orientar o processo de aprendizagem de cada aluno.

**Essa é a visão que deve orientar todas as decisões de produto, arquitetura, funcionalidades e interface.**