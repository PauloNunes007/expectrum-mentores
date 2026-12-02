# Banco de dados (Supabase): como rodar

## 1. Criar a estrutura (uma vez só)

1. Entre no Supabase e abra o seu projeto.
2. No menu da esquerda, clique em **SQL Editor** e depois em **New query**.
3. Abra o arquivo `migrations/0001_estrutura.sql` aqui do GitHub, clique em **Copy raw file** (ícone de copiar) e cole no editor.
4. Clique em **Run**. Deve aparecer **Success. No rows returned**.
5. Repita os passos 2 a 4 com o arquivo `migrations/0002_vestibulares.sql`.

Se aparecer algum erro em vermelho, copie a mensagem e mande para o Claude.

## 2. Cadastrar as datas das provas (quando os editais saírem)

1. **Table Editor** → tabela **exam_stages** → **Insert** → **Insert row**.
2. Preencha: `exam_id` (ex.: `fuvest`), `stage` (ex.: `1ª fase`), `exam_date`, `year` e, em `source_url`, o link do edital.

## 3. O que está protegido

Todas as tabelas têm regras de segurança (RLS):
- o mentor só vê e altera dados dos próprios alunos;
- o aluno só vê e altera os próprios dados;
- visitantes sem login não acessam nada.

As regras são testadas por `test/rls_test.sql` (67 situações). Para rodar o teste
num PostgreSQL local: `./test/rodar_teste.sh`.
