# Expectrum

Plataforma para mentores de ENEM e vestibulares acompanharem seus alunos.

## Como rodar no computador

1. Instale o Node.js (versão 20 ou mais nova): https://nodejs.org
2. Nesta pasta, rode `npm install` (só na primeira vez).
3. Rode `npm run dev` e abra http://localhost:5173/style-guide

## Organização

- `src/styles/tokens.css` — **todas** as cores, fontes, espaçamentos, cantos e sombras (temas claro, escuro e automático). Mudou aqui, muda na plataforma toda.
- `src/components/ui` — componentes base (botões, campos, cartões, abas, progresso, selos, estado vazio).
- `src/components/nav` — navegação (barra lateral, barra inferior, barra superior, seletor de tema).
- `src/pages/style-guide` — página interna `/style-guide` para aprovação visual.
- `capturas/` — capturas de tela da última conferência.
