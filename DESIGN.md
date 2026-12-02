# DESIGN SYSTEM & IDENTIDADE VISUAL — PLATAFORMA EDUCACIONAL

## 1. DIREÇÃO GERAL DO PRODUTO

Desenvolva a interface de uma plataforma educacional com identidade **institucional contemporânea**, transmitindo profissionalismo, organização, confiança, clareza e evolução acadêmica.

A plataforma deve ter aparência de um produto digital premium, com qualidade visual comparável a startups internacionais de tecnologia e educação.

A experiência deve combinar:
- A credibilidade de uma instituição educacional moderna.
- A organização de um produto SaaS profissional.
- A simplicidade de uso de uma plataforma educacional intuitiva.
- Uma experiência visual agradável para pessoas que passam muitas horas estudando e acompanhando seu desempenho.

**Importante:** não queremos uma interface infantilizada, excessivamente gamificada, carregada de elementos ou com aparência de um sistema administrativo antigo.

O resultado deve ser sofisticado, mas acolhedor; moderno, mas funcional.

## 2. IDENTIDADE CROMÁTICA

> **Revisão de dezembro/2026, aprovada pelo Paulo:** a paleta ficou mais azul, viva e luminosa. O azul passa a fazer parte da estrutura da interface (barra lateral, painel de boas-vindas), não só de botões e detalhes. Os valores antigos, mais acinzentados, foram substituídos.

A identidade é um **azul institucional com luz**: oceano profundo para estrutura e confiança, azul médio para ação e céu luminoso para destaque, equilibrados por branco e tons quase brancos.

### Cores principais

| Cor | Hexadecimal | Aplicação |
|---|---|---|
| Oceano 800 | #123E5E | Estrutura institucional: barra lateral, início do degradê do painel de boas-vindas |
| Oceano 700 | #18527A | Marca, títulos de destaque, texto de marca |
| Azul 600 | #1F6FA8 | Botão principal e ações (texto branco) |
| Céu 400 | #4FB3E8 | Destaques, ícones ativos, gráficos, anel de progresso, halo de foco |
| Céu 200 | #BFE4F7 | Gráficos secundários, etapas concluídas |
| Céu 100 | #E2F2FB | Superfícies de apoio, selos informativos, faixas de seção |
| Névoa 50 | #F2F8FC | Fundo principal do tema claro |

### Cores complementares

| Cor | Hexadecimal | Aplicação |
|---|---|---|
| Grafite | #1B2E3C | Texto principal no tema claro |
| Texto secundário | #4E6A7E | Textos de apoio (passa 4,5:1 sobre o fundo e sobre o Céu 100) |
| Borda | #DCE9F2 | Bordas e divisórias discretas, levemente azuladas |
| Borda de campo | #738FA4 | Contorno de campos de formulário (3:1 sobre o branco) |
| Branco | #FFFFFF | Cartões e superfícies |

### Regras de utilização

- O azul é a principal característica visual da marca e aparece também em **áreas estruturais** (barra lateral e painel de boas-vindas).
- No máximo **um bloco azul forte por tela** (o painel de destaque). O restante equilibra com branco e tons quase brancos.
- O Céu 400 nunca recebe texto branco por cima (contraste baixo). Sobre ele, use texto grafite/noite.
- Verde suave só para conquistas, resultados positivos e "feito". Âmbar só para atenção e atraso.
- Não introduzir cores de destaque fora desta tabela.

### Profundidade e gradientes

- **Permitido:** degradês **dentro da mesma família de azul** (oceano → azul médio), apenas no **fundo da página** (muito sutil, mais azulado no topo) e no **painel de destaque** da tela.
- **Permitido:** textura de pontos **quase imperceptível** (opacidade abaixo de 10%) no fundo e no painel de destaque.
- **Proibido:** degradês com outras cores (roxo, rosa, verde), brilhos, manchas coloridas, efeito de vidro exagerado e neon.
- A profundidade vem de **camadas**: fundo com leve tonalidade → cartões brancos com sombra suave → painel azul de destaque.

### Marca do mentor (white label)

Cada mentor pode personalizar a plataforma para os alunos dele, **com limites**:
- **Nome da mentoria:** substitui "Expectrum" no menu e no título da página. O símbolo vira as iniciais do nome. Um crédito discreto "feito com Expectrum" aparece no rodapé da barra lateral.
- **Cor da marca:** o mentor escolhe **um tom** (opções prontas ou a cor dele em hexadecimal). A paleta inteira é gerada a partir desse tom em `src/theme/brand.ts`, e a claridade de cada cor é **ajustada automaticamente para passar no contraste AA** nos dois temas.
- O mentor **não** altera tipografia, espaçamentos, cantos, sombras, cores de status (em dia, atenção, sumido) nem a estrutura das telas.
- Sem personalização, valem exatamente os valores desta seção.

## 3. SISTEMA DE TEMAS: CLARO E ESCURO

A plataforma oferece dois temas completos, com a mesma identidade:
- Tema claro.
- Tema escuro.
- Tema automático, seguindo a preferência do sistema operacional.

### Tema claro

- Fundo principal: #F2F8FC, com degradê sutil para #E2F1FA no topo.
- Cartões: #FFFFFF, com borda #DCE9F2 e sombra suave azulada.
- Faixas e superfícies de apoio: #E2F2FB / #F5FAFE.
- Barra lateral: Oceano 800 #123E5E, com texto #C9E6F6 e item ativo em Céu 400.
- Botão principal: Azul 600 #1F6FA8 com texto branco.
- Destaques: Céu 400 #4FB3E8.
- Texto principal: #1B2E3C. Texto secundário: #4E6A7E.

### Tema escuro

O tema escuro é **azul-noite**, não cinza: tem personalidade própria e continua sem preto absoluto.

| Elemento | Cor |
|---|---|
| Fundo principal | #0C1B28 |
| Cartões | #132A3D |
| Superfícies elevadas | #1B3A54 |
| Barra lateral | #08151F |
| Botão principal e destaques | #6CC6F0 (texto #0C1B28) |
| Texto de marca | #9AD8F5 |
| Texto principal | #EEF6FB |
| Texto secundário | #A7C0D2 |
| Bordas | #21405A |
| Painel de destaque | degradê #123B5C → #1B5A8A |

Evitar fundos completamente pretos, contrastes agressivos e cores fora da família azul.

## 4. TIPOGRAFIA

Utilizar duas famílias tipográficas:

**Inter**
- Textos gerais.
- Descrições.
- Informações auxiliares.
- Formulários.
- Navegação.
- Dados e indicadores.

**Manrope**
- Títulos.
- Cabeçalhos de seções.
- Números de destaque.
- Indicadores importantes.
- Elementos de identidade visual.

Estabelecer uma hierarquia tipográfica consistente, com diferenças claras entre títulos, subtítulos, textos e metadados.

Priorizar legibilidade, espaçamento adequado e boa apresentação de números.

## 5. CARTÕES E COMPONENTES

Os cartões devem possuir estilo visual editorial e modular.

Características desejadas:
- Organização clara das informações.
- Bordas discretas.
- Cantos levemente arredondados.
- Espaçamento interno generoso.
- Hierarquia visual bem definida.
- Uso moderado de fundos coloridos.
- Separação clara entre diferentes grupos de informações.

Evitar:
- Cartões excessivamente arredondados.
- Sombras fortes.
- Efeitos de vidro exagerados.
- Gradientes decorativos sem função (os degradês permitidos estão na seção 2).
- Muitos cartões pequenos competindo pela atenção.

Os componentes devem parecer parte de um mesmo sistema visual.

## 6. PROGRESSO E VISUALIZAÇÃO DE DADOS

O acompanhamento do progresso acadêmico deve ser uma parte importante da experiência.

Não limitar a visualização a uma única barra de progresso.

Utilizar diferentes representações conforme o tipo de informação:
- Barras de progresso.
- Gráficos de desempenho.
- Indicadores percentuais.
- Comparações entre períodos.
- Metas concluídas e pendentes.
- Histórico de evolução.
- Indicadores de consistência e frequência.

Os gráficos devem ser limpos, didáticos e fáceis de interpretar.

Utilizar a paleta azul como base, com cores complementares apenas quando ajudarem a distinguir informações.

## 7. RECOMPENSAS E CONQUISTAS

A gamificação deve ser discreta e significativa.

A plataforma pode utilizar:
- Pequenas conquistas.
- Mensagens de incentivo.
- Marcos de evolução.
- Reconhecimento de metas alcançadas.
- Indicadores de consistência.

Evitar:
- Excesso de medalhas e troféus.
- Animações constantes.
- Elementos infantis.
- Pontuações decorativas sem utilidade.
- Notificações que interrompam o estudo.

A gamificação deve reforçar a motivação, sem comprometer a seriedade da plataforma.

## 8. EXPERIÊNCIA E PRINCÍPIOS DE UI/UX

A experiência deve ser simples, didática e organizada.

Prioridades:

1. Clareza: o usuário deve compreender rapidamente as informações apresentadas.
2. Hierarquia: os elementos mais importantes devem receber maior destaque.
3. Consistência: os mesmos padrões devem ser utilizados em toda a plataforma.
4. Conforto: a interface deve funcionar bem durante longos períodos de utilização.
5. Responsividade: adaptar corretamente a experiência para desktop, tablet e dispositivos móveis.
6. Acessibilidade: respeitar contraste, legibilidade, estados de foco e navegação por teclado.
7. Funcionalidade: cada elemento visual deve ter uma finalidade clara.

A interface deve evitar poluição visual e excesso de informações simultâneas.

## 9. DIREÇÃO ESTÉTICA

Utilizar como referências conceituais:
- Produtos SaaS contemporâneos.
- Plataformas educacionais internacionais.
- Interfaces editoriais modernas.
- Produtos digitais com estética institucional.
- Dashboards minimalistas e bem estruturados.

Não copiar diretamente nenhuma plataforma de referência.

Construir uma identidade própria, reconhecível e consistente.

## 10. INSTRUÇÕES IMPORTANTES PARA O DESENVOLVIMENTO

Antes de implementar as telas, estabeleça um sistema global de design tokens para cores, tipografia, espaçamentos, bordas, sombras e componentes.

Organize os estilos para que alterações futuras possam ser feitas centralizadamente.

Implemente os temas claro e escuro utilizando variáveis ou tokens semânticos, evitando duplicação desnecessária de estilos.

Todos os componentes devem respeitar o design system.

Não inventar novas cores, estilos de cartões ou padrões visuais isolados sem necessidade.

Não sacrificar usabilidade em favor da estética.

**RESULTADO ESPERADO:**

Uma plataforma educacional institucional contemporânea, com identidade azul celeste, aparência premium, tema claro e escuro, componentes editoriais e modulares, visualização de progresso bem construída e experiência simples, organizada e confortável.

A interface deve parecer um produto profissional pronto para ser utilizado por alunos e mentores, e não apenas um protótipo visual.

## 11. AJUSTES OBRIGATÓRIOS DE CONTRASTE (ACESSIBILIDADE)

Todos os pares de texto e fundo precisam atingir WCAG AA (4,5:1 para texto normal; 3:1 para bordas de campos e elementos gráficos).

- **Botão principal no tema claro:** Azul 600 #1F6FA8 com texto branco (cerca de 5,4:1).
- **Céu 400 #4FB3E8 no tema claro** é para destaques, ícones, gráficos e foco. Nunca com texto branco por cima (cerca de 2,4:1). Se virar fundo, o texto é #0F2A3D.
- **Botão principal no tema escuro:** #6CC6F0 com texto #0C1B28 (cerca de 9:1).
- **Texto sobre o painel azul de destaque:** branco ou #D6ECF8.
- **Texto secundário #4E6A7E:** passa sobre o fundo (5,3:1) e sobre o Céu 100 (5,0:1).
- O contraste é conferido pela tabela ao vivo da página `/style-guide`. Se algum par reprovar, corrija o **token**, nunca o componente isolado.

## 12. ANTI PADRÕES (O QUE DÁ CARA DE "FEITO POR IA")

- Gradientes roxo e azul (ou qualquer mistura fora da família azul), brilhos e fundos com manchas coloridas
- Emojis no lugar de ícones (usar um único conjunto de ícones de traço fino, como Lucide)
- Todos os cartões iguais, com sombra e cantos muito arredondados
- Seção "hero" genérica com frase de efeito e três cartões de recursos
- Textos de interface vagos ou exagerados ("Revolucione seus estudos!"). Preferir textos curtos, diretos e humanos
- Telas com muitos números e gráficos sem hierarquia
- Animações chamativas. Transições devem ser curtas e discretas (150 a 250 ms)