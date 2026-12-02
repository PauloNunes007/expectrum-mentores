# Banco de dados (Supabase): como rodar

## 1. Criar a estrutura (uma vez só)

1. Entre no Supabase e abra o seu projeto.
2. No menu da esquerda, clique em **SQL Editor** e depois em **New query**.
3. Abra o arquivo `migrations/0001_estrutura.sql` aqui do GitHub, clique em **Copy raw file** (ícone de copiar) e cole no editor.
4. Clique em **Run**. Deve aparecer **Success. No rows returned**.
5. Repita os passos 2 a 4 com o arquivo `migrations/0002_vestibulares.sql`.
6. Repita com `migrations/0003_convite_no_cadastro.sql` (convite do mentor para o aluno).
7. Repita com `migrations/0004_arquivos_pdf.sql` (pasta segura para os PDFs dos materiais).
8. Repita com `migrations/0005_sem_ufrj.sql` (tira a UFRJ, que entra pelo ENEM; quem tinha marcado a UFRJ passa a ter o ENEM).
9. Repita com `migrations/0006_catalogo.sql` (catálogo de matérias e assuntos do ENEM).
10. Repita com `migrations/0007_listas.sql` (listas de questões, gabaritos, tentativas e correção automática).
11. Repita com `migrations/0008_imagens_questoes.sql` (pasta segura para as imagens das questões).

> **Importante:** rode cada arquivo novo **antes** de publicar a versão do site que depende dele.
> Todos podem ser rodados mais de uma vez sem estragar nada.

## 1b. Configurar os endereços do login (uma vez só)

Em **Authentication → URL Configuration**:
- **Site URL:** `https://expectrum.netlify.app`
- **Redirect URLs:** clique em **Add URL** e adicione `https://expectrum.netlify.app/**` e depois `http://localhost:5173/**`.

Sem isso, os links de confirmação de e-mail e de nova senha não voltam para o site.

## 1c. Confirmação de e-mail

O e-mail gratuito do Supabase envia poucas mensagens por hora. Enquanto testamos, dá para
desligar a confirmação em **Authentication → Sign In / Providers → Email → Confirm email**.
Antes de abrir para alunos de verdade, ligue de novo (e, se precisar de mais envios, configure
um serviço de e-mail gratuito em **Authentication → Emails → SMTP Settings**).

Se aparecer algum erro em vermelho, copie a mensagem e mande para o Claude.

## 2. Cadastrar as datas das provas (quando os editais saírem)

1. **Table Editor** → tabela **exam_stages** → **Insert** → **Insert row**.
2. Preencha: `exam_id` (ex.: `fuvest`), `stage` (ex.: `1ª fase`), `exam_date`, `year` e, em `source_url`, o link do edital.

## 3. O que está protegido

Todas as tabelas têm regras de segurança (RLS):
- o mentor só vê e altera dados dos próprios alunos;
- o aluno só vê e altera os próprios dados;
- visitantes sem login não acessam nada.

As regras são testadas pelos arquivos `test/*_test.sql`. Para rodar todos os testes
num PostgreSQL local: `./test/rodar_teste.sh`.
