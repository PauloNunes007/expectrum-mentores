-- =====================================================================
-- Teste: catálogo de matérias e assuntos (0006) e saída da UFRJ (0005).
-- Usa o cenário do rls_test: Mentor A (alunos a1, a2) e Mentor B (aluno b1).
-- =====================================================================
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = notice;

\set MA 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000a'';'
\set MB 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000b'';'
\set A1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000a1'';'
\set B1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000b1'';'
\set ADMIN 'reset role; reset request.jwt.claim.sub;'

-- 1. UFRJ sai, alunos continuam na trilha -------------------------------
:ADMIN
insert into public.exams values ('ufrj', 'UFRJ', 'Seleção UFRJ') on conflict do nothing;
update public.student_tracks set exam_ids = array['ufrj', 'fuvest'], focus_exam_id = 'ufrj'
  where student_id = '00000000-0000-0000-0000-0000000000a1';
\i migrations/0005_sem_ufrj.sql
select t.ok((select count(*) from public.exams where id = 'ufrj') = 0, 'a UFRJ saiu da lista de vestibulares');
select t.ok((select focus_exam_id from public.student_tracks where student_id = '00000000-0000-0000-0000-0000000000a1') = 'enem', 'aluno com foco na UFRJ passa a ter foco no ENEM');
select t.ok((select exam_ids from public.student_tracks where student_id = '00000000-0000-0000-0000-0000000000a1') = array['fuvest', 'enem'], 'as outras provas do aluno continuam');
\i migrations/0005_sem_ufrj.sql
select t.ok(true, 'rodar o arquivo da UFRJ de novo não dá erro');

-- 2. Catálogo-base ------------------------------------------------------
select t.ok((select count(*) from public.subjects where mentor_id is null) = 14, 'catálogo-base tem 14 matérias');
select t.ok((select count(*) from public.topics t join public.subjects s on s.id = t.subject_id where s.name = 'Química' and t.name = 'Equilíbrio químico') = 1, 'catálogo-base tem Química → Equilíbrio químico');
\i migrations/0006_catalogo.sql
select t.ok((select count(*) from public.subjects where mentor_id is null) = 14, 'rodar o catálogo de novo não duplica matérias');

-- 3. Itens próprios do mentor ------------------------------------------
:MA
select t.ok(t.cnt('select * from public.subjects') = 14, 'mentor vê o catálogo-base');
insert into public.subjects (id, mentor_id, name) values ('22222222-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'Atualidades');
insert into public.topics (id, subject_id, mentor_id, name)
  select '33333333-0000-0000-0000-00000000000a', id, '00000000-0000-0000-0000-00000000000a', 'Constante Kc' from public.subjects where name = 'Química' and mentor_id is null;
select t.blocked($$insert into public.subjects (mentor_id, name) values (null, 'Base falsa')$$, 'mentor não cria item no catálogo-base');
select t.blocked($$insert into public.subjects (mentor_id, name) values ('00000000-0000-0000-0000-00000000000b', 'Do outro')$$, 'mentor não cria matéria em nome de outro mentor');
select t.blocked($$insert into public.subjects (mentor_id, name) values ('00000000-0000-0000-0000-00000000000a', 'atualidades')$$, 'mentor não repete o nome de uma matéria');
update public.subjects set name = 'Base alterada' where mentor_id is null;
select t.ok((select count(*) from public.subjects where name = 'Base alterada') = 0, 'mentor não altera o catálogo-base');
delete from public.topics where mentor_id is null;
select t.ok((select count(*) from public.topics where mentor_id is null) > 100, 'mentor não apaga o catálogo-base');
insert into public.catalog_hidden (mentor_id, subject_id) select '00000000-0000-0000-0000-00000000000a', id from public.subjects where name = 'Artes';
select t.ok(t.cnt('select * from public.catalog_hidden') = 1, 'mentor esconde uma matéria do catálogo-base que não usa');

:MB
select t.ok(t.cnt($$select * from public.subjects where name = 'Atualidades'$$) = 0, 'outro mentor não vê as matérias do mentor A');
select t.ok(t.cnt($$select * from public.topics where name = 'Constante Kc'$$) = 0, 'outro mentor não vê os assuntos do mentor A');
select t.ok(t.cnt('select * from public.catalog_hidden') = 0, 'outro mentor não vê o que o mentor A escondeu');
select t.blocked($$insert into public.topics (subject_id, mentor_id, name) values ('22222222-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'Intruso')$$, 'mentor não cria assunto dentro de matéria de outro mentor');

:A1
select t.ok(t.cnt($$select * from public.subjects where name = 'Atualidades'$$) = 1, 'aluno vê as matérias do seu mentor');
select t.blocked($$insert into public.subjects (mentor_id, name) values ('00000000-0000-0000-0000-0000000000a1', 'Do aluno')$$, 'aluno não cria matérias');
:B1
select t.ok(t.cnt($$select * from public.subjects where name = 'Atualidades'$$) = 0, 'aluno de outro mentor não vê essas matérias');

-- 4. Metas ligadas ao catálogo -----------------------------------------
:MA
update public.weekly_goals set
  subject_id = (select id from public.subjects where name = 'Química' and mentor_id is null),
  topic_id = '33333333-0000-0000-0000-00000000000a'
  where id = '11111111-1111-1111-1111-111111111111';
select t.ok((select topic_id from public.weekly_goals where id = '11111111-1111-1111-1111-111111111111') = '33333333-0000-0000-0000-00000000000a', 'mentor liga a meta a uma matéria e assunto do catálogo');
select t.blocked($$update public.weekly_goals set topic_id = (select id from public.topics where name = 'Cinemática' and mentor_id is null) where id = '11111111-1111-1111-1111-111111111111'$$, 'assunto precisa ser da matéria escolhida');
:MB
insert into public.subjects (id, mentor_id, name) values ('22222222-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'Só do B');
:MA
select t.blocked($$update public.weekly_goals set subject_id = '22222222-0000-0000-0000-00000000000b', topic_id = null where id = '11111111-1111-1111-1111-111111111111'$$, 'meta não usa matéria de outro mentor');

-- 5. Visitante -----------------------------------------------------------
set role anon;
reset request.jwt.claim.sub;
select t.blocked($$select * from public.subjects$$, 'visitante sem login não acessa o catálogo');
reset role;

\echo 'CATÁLOGO: TUDO CERTO.'
