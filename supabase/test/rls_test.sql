-- =====================================================================
-- Teste das regras de segurança (RLS). Roda num banco local que simula
-- o Supabase (ver 00_simular_supabase.sql). Cada linha "OK:" é uma regra
-- conferida; qualquer falha interrompe o teste com a mensagem do problema.
--
-- Cenário: Mentor A tem os alunos a1 e a2. Mentor B tem o aluno b1.
-- =====================================================================
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = notice;

-- Ferramentas do teste ------------------------------------------------
create schema if not exists t;
create or replace function t.ok(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is not true then raise exception 'FALHOU: %', msg; end if;
  raise notice 'OK: %', msg;
end $$;
-- Executa um comando que DEVE ser recusado
create or replace function t.blocked(cmd text, msg text) returns void language plpgsql as $$
begin
  begin
    execute cmd;
  exception when others then
    raise notice 'OK: % (recusado: %)', msg, sqlerrm;
    return;
  end;
  raise exception 'FALHOU: % (o comando deveria ter sido recusado)', msg;
end $$;
-- Quantas linhas um SELECT devolve (sob as regras do usuário atual)
create or replace function t.cnt(q text) returns bigint language plpgsql as $$
declare n bigint; begin execute 'select count(*) from (' || q || ') x' into n; return n; end $$;
grant usage on schema t to authenticated, anon;
grant execute on all functions in schema t to authenticated, anon;

-- Usuários (como o Supabase faria no cadastro) ------------------------
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'mentor.a@teste', '{"full_name":"Mentor A","role":"mentor"}'),
  ('00000000-0000-0000-0000-00000000000b', 'mentor.b@teste', '{"full_name":"Mentor B","role":"mentor"}'),
  ('00000000-0000-0000-0000-0000000000a1', 'a1@teste', '{"full_name":"Aluno A1","role":"aluno"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'a2@teste', '{"full_name":"Aluno A2"}'),
  ('00000000-0000-0000-0000-0000000000b1', 'b1@teste', '{"full_name":"Aluno B1","role":"admin"}');

select t.ok((select count(*) from public.profiles) = 5, 'o cadastro cria o perfil automaticamente');
select t.ok((select role from public.profiles where id = '00000000-0000-0000-0000-0000000000b1') = 'aluno', 'papel desconhecido no cadastro vira aluno');

-- Vestibular de referência (inserido pelo painel, como o Paulo faria)
insert into public.exams values ('fuvest', 'Fuvest', 'Fuvest (USP)'), ('enem', 'ENEM', 'Exame Nacional do Ensino Médio') on conflict do nothing;
insert into public.exam_stages (exam_id, stage, exam_date, year) values ('fuvest', '1ª fase', '2027-11-21', 2027);

-- Atalhos para "entrar como" cada pessoa
\set MA 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000a'';'
\set MB 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000b'';'
\set A1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000a1'';'
\set A2 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000a2'';'
\set B1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000b1'';'
\set ADMIN 'reset role; reset request.jwt.claim.sub;'

-- 1. Convites ----------------------------------------------------------
:MA
insert into public.invites (mentor_id, code) values ('00000000-0000-0000-0000-00000000000a', 'CONVITEA1'), ('00000000-0000-0000-0000-00000000000a', 'CONVITEA2');
select t.blocked($$insert into public.invites (mentor_id, code) values ('00000000-0000-0000-0000-00000000000b', 'FALSO')$$, 'mentor não cria convite em nome de outro mentor');
select t.blocked($$select public.accept_invite('CONVITEA2')$$, 'mentor não aceita convite');
:MB
insert into public.invites (mentor_id, code) values ('00000000-0000-0000-0000-00000000000b', 'CONVITEB1');
select t.ok(t.cnt('select * from public.invites') = 1, 'mentor B só vê os próprios convites');
:A1
select t.ok(t.cnt('select * from public.invites') = 0, 'aluno não lista convites');
select public.accept_invite('convitea1');
select t.blocked($$select public.accept_invite('CONVITEA2')$$, 'aluno já vinculado não aceita outro convite');
:A2
select t.blocked($$select public.accept_invite('CONVITEA1')$$, 'convite já usado não pode ser reutilizado');
select t.blocked($$select public.accept_invite('NAOEXISTE')$$, 'código inexistente é recusado');
select public.accept_invite('CONVITEA2');
:B1
select public.accept_invite('CONVITEB1');

-- 2. Perfis -------------------------------------------------------------
:MA
select t.ok(t.cnt('select * from public.profiles') = 3, 'mentor A vê a si e aos seus 2 alunos');
select t.ok(t.cnt($$select * from public.profiles where full_name in ('Mentor B','Aluno B1')$$) = 0, 'mentor A não vê o mentor B nem os alunos dele');
:A1
select t.ok(t.cnt('select * from public.profiles') = 2, 'aluno vê a si e ao próprio mentor');
select t.ok(t.cnt($$select * from public.profiles where full_name = 'Aluno A2'$$) = 0, 'aluno não vê colegas do mesmo mentor');
update public.profiles set full_name = 'Aluno A1 Silva' where id = auth.uid();
select t.blocked($$update public.profiles set role = 'mentor' where id = auth.uid()$$, 'aluno não muda o próprio papel');
select t.blocked($$update public.profiles set mentor_id = '00000000-0000-0000-0000-00000000000b' where id = auth.uid()$$, 'aluno não troca de mentor sozinho');
select t.blocked($$insert into public.profiles (id, role, full_name) values (gen_random_uuid(), 'mentor', 'Falso')$$, 'ninguém cria perfil pelo app');
select t.blocked($$delete from public.profiles where id = auth.uid()$$, 'ninguém apaga perfil pelo app');

-- 3. Vestibulares -------------------------------------------------------
select t.ok(t.cnt('select * from public.exam_stages') = 1, 'usuários logados leem as datas das provas');
select t.blocked($$insert into public.exam_stages (exam_id, stage, exam_date, year) values ('enem','1º dia','2027-11-07',2027)$$, 'datas de prova não são alteradas pelo app');

-- 4. Trilha -------------------------------------------------------------
insert into public.student_tracks (student_id, exam_ids, focus_exam_id, course, hours_per_day, phase)
  values (auth.uid(), '{fuvest,enem}', 'fuvest', 'Medicina', 5, 'reta-final');
select t.ok((select phase from public.student_tracks where student_id = auth.uid()) = 'base', 'aluno não escolhe a própria fase ao criar a trilha');
select t.blocked($$update public.student_tracks set phase = 'reta-final' where student_id = auth.uid()$$, 'aluno não muda a própria fase');
update public.student_tracks set course = 'Medicina Veterinária' where student_id = auth.uid();
:MA
update public.student_tracks set phase = 'aprofundamento' where student_id = '00000000-0000-0000-0000-0000000000a1';
select t.blocked($$update public.student_tracks set course = 'Direito' where student_id = '00000000-0000-0000-0000-0000000000a1'$$, 'mentor só muda a fase, não o curso do aluno');
:MB
select t.ok(t.cnt('select * from public.student_tracks') = 0, 'mentor B não vê a trilha de aluno de outro mentor');
update public.student_tracks set phase = 'base' where student_id = '00000000-0000-0000-0000-0000000000a1';
:ADMIN
select t.ok((select phase from public.student_tracks where student_id = '00000000-0000-0000-0000-0000000000a1') = 'aprofundamento', 'mentor B não alterou a fase do aluno de outro mentor');

-- 5. Semanas e metas ----------------------------------------------------
:MA
insert into public.week_plans (student_id, week_start, orientation) values ('00000000-0000-0000-0000-0000000000a1', '2026-11-30', 'Foco em exatas');
insert into public.weekly_goals (id, student_id, week_start, subject, kind, topic, quantity, unit, day, estimated_minutes) values
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000a1', '2026-11-30', 'Matemática', 'fechada', 'Funções', 30, 'questoes', 0, 60),
  ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-0000000000a1', '2026-11-30', 'Física', 'flexivel', null, 3, 'blocos', 1, 90);
select t.blocked($$insert into public.weekly_goals (student_id, week_start, subject, kind, quantity, unit, estimated_minutes) values ('00000000-0000-0000-0000-0000000000b1', '2026-11-30', 'Química', 'flexivel', 10, 'questoes', 30)$$, 'mentor não cria meta para aluno de outro mentor');
select t.blocked($$insert into public.weekly_goals (student_id, week_start, subject, kind, quantity, unit, estimated_minutes) values ('00000000-0000-0000-0000-0000000000a1', '2026-11-30', 'Química', 'fechada', 10, 'questoes', 30)$$, 'meta fechada exige tema');
:A1
select t.ok(t.cnt('select * from public.weekly_goals') = 0, 'aluno não vê metas de semana ainda não publicada');
select t.ok(t.cnt('select * from public.week_plans') = 0, 'aluno não vê a orientação antes da publicação');
:MA
update public.week_plans set published_at = now() where student_id = '00000000-0000-0000-0000-0000000000a1';
:A1
select t.ok(t.cnt('select * from public.weekly_goals') = 2, 'aluno vê as metas depois da publicação');
select t.blocked($$insert into public.weekly_goals (student_id, week_start, subject, kind, quantity, unit, estimated_minutes) values (auth.uid(), '2026-11-30', 'Química', 'flexivel', 10, 'questoes', 30)$$, 'aluno não cria metas');
update public.weekly_goals set quantity = 1;
:ADMIN
select t.ok((select quantity from public.weekly_goals where id = '11111111-1111-1111-1111-111111111111') = 30, 'aluno não altera metas do mentor');
:MB
select t.ok(t.cnt('select * from public.weekly_goals') = 0, 'mentor B não vê metas de aluno de outro mentor');
:A2
select t.ok(t.cnt('select * from public.weekly_goals') = 0, 'aluno não vê metas de colega');

-- 6. Registros de estudo -------------------------------------------------
:A1
insert into public.goal_logs (goal_id, student_id, minutes, questions, correct) values ('11111111-1111-1111-1111-111111111111', auth.uid(), 65, 30, 22);
select t.blocked($$insert into public.goal_logs (goal_id, student_id, questions, correct) values ('22222222-2222-2222-2222-222222222222', auth.uid(), 10, 12)$$, 'acertos não podem passar das questões');
select t.blocked($$insert into public.goal_logs (goal_id, student_id) values ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-0000000000a2')$$, 'aluno não registra em nome de outro');
:A2
select t.blocked($$insert into public.goal_logs (goal_id, student_id) values ('22222222-2222-2222-2222-222222222222', auth.uid())$$, 'aluno não registra meta de outro aluno');
select t.ok(t.cnt('select * from public.goal_logs') = 0, 'aluno não vê registros de colega');
:MA
select t.ok(t.cnt('select * from public.goal_logs') = 1, 'mentor vê os registros dos seus alunos');
select t.blocked($$insert into public.goal_logs (goal_id, student_id) values ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-0000000000a1')$$, 'mentor não registra estudo no lugar do aluno');
:MB
select t.ok(t.cnt('select * from public.goal_logs') = 0, 'mentor B não vê registros de aluno de outro mentor');

-- 7. Check-in -----------------------------------------------------------
:A1
insert into public.checkins (student_id, week_start, week_rating, energy, difficulty) values (auth.uid(), '2026-11-30', 4, 3, 'Física');
select t.blocked($$insert into public.checkins (student_id, week_start, week_rating, energy) values ('00000000-0000-0000-0000-0000000000a2', '2026-11-30', 1, 1)$$, 'aluno não envia check-in em nome de outro');
:MA
select t.ok(t.cnt('select * from public.checkins') = 1, 'mentor lê o check-in do seu aluno');
:MB
select t.ok(t.cnt('select * from public.checkins') = 0, 'mentor B não lê check-in de aluno de outro mentor');
:A2
select t.ok(t.cnt('select * from public.checkins') = 0, 'aluno não lê check-in de colega');

-- 8. Materiais ----------------------------------------------------------
:MA
insert into public.materials (id, mentor_id, title, subject, kind, url) values
  ('33333333-3333-3333-3333-333333333333', auth.uid(), 'Lista de funções', 'Matemática', 'link', 'https://exemplo.com/lista');
insert into public.material_assignments (material_id, student_id) values ('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-0000000000a1');
select t.blocked($$insert into public.material_assignments (material_id, student_id) values ('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-0000000000b1')$$, 'mentor não envia material para aluno de outro mentor');
select t.blocked($$insert into public.materials (mentor_id, title, subject, kind, url) values (auth.uid(), 'PDF grande', 'Física', 'pdf', null)$$, 'PDF precisa de arquivo');
select t.blocked($$insert into public.materials (mentor_id, title, subject, kind, storage_path, size_kb) values (auth.uid(), 'PDF grande', 'Física', 'pdf', 'x.pdf', 20000)$$, 'PDF acima de 10 MB é recusado');
:MB
insert into public.materials (id, mentor_id, title, subject, kind, url) values
  ('44444444-4444-4444-4444-444444444444', auth.uid(), 'Material do B', 'Física', 'link', 'https://exemplo.com/b');
select t.blocked($$insert into public.material_assignments (material_id, student_id) values ('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-0000000000a1')$$, 'mentor B não envia para aluno do mentor A');
select t.ok(t.cnt('select * from public.materials') = 1, 'mentor B só vê os próprios materiais');
:MA
select t.blocked($$insert into public.material_assignments (material_id, student_id) values ('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-0000000000a1')$$, 'mentor não envia material de outro mentor');
:A1
select t.ok(t.cnt('select * from public.materials') = 1, 'aluno vê o material que recebeu');
update public.material_assignments set status = 'aberto' where student_id = auth.uid();
select t.ok((select status_on is not null from public.material_assignments where student_id = auth.uid()), 'aluno marca o material como aberto');
select t.blocked($$update public.material_assignments set sent_on = '2020-01-01' where student_id = auth.uid()$$, 'aluno só muda o status do envio');
select t.blocked($$insert into public.material_assignments (material_id, student_id) values ('44444444-4444-4444-4444-444444444444', auth.uid())$$, 'aluno não se envia materiais');
:A2
select t.ok(t.cnt('select * from public.materials') = 0, 'aluno não vê material que não recebeu');

-- 9. Mural --------------------------------------------------------------
:MA
insert into public.announcements (mentor_id, student_id, title, body) values
  (auth.uid(), null, 'Para todos', 'Aviso para todos os alunos'),
  (auth.uid(), '00000000-0000-0000-0000-0000000000a2', 'Só para A2', 'Aviso individual');
select t.blocked($$insert into public.announcements (mentor_id, student_id, title, body) values (auth.uid(), '00000000-0000-0000-0000-0000000000b1', 'Intruso', 'Aviso para aluno de outro')$$, 'mentor não manda aviso para aluno de outro mentor');
:A1
select t.ok(t.cnt('select * from public.announcements') = 1, 'aluno vê avisos para todos, não os individuais de colegas');
select t.blocked($$insert into public.announcements (mentor_id, title, body) values ('00000000-0000-0000-0000-00000000000a', 'Falso', 'Aluno tentando publicar')$$, 'aluno não publica avisos');
insert into public.announcement_reads (announcement_id, student_id) select id, auth.uid() from public.announcements;
:A2
select t.ok(t.cnt('select * from public.announcements') = 2, 'aluno vê o aviso geral e o individual dele');
select t.ok(t.cnt('select * from public.announcement_reads') = 0, 'aluno não vê leituras de colegas');
:B1
select t.ok(t.cnt('select * from public.announcements') = 0, 'aluno de outro mentor não vê os avisos do mentor A');

-- 10. Marca e regras do mentor ------------------------------------------
:MA
insert into public.mentor_settings (mentor_id, brand_name, brand_hue) values (auth.uid(), 'Mentoria A', 158);
select t.blocked($$update public.mentor_settings set missing_after_days = 2, attention_after_days = 3 where mentor_id = auth.uid()$$, 'sumido precisa de mais dias que atenção');
:A1
select t.ok((select brand_name from public.mentor_settings) = 'Mentoria A', 'aluno lê a marca do próprio mentor');
update public.mentor_settings set brand_name = 'Hackeado';
:B1
select t.ok(t.cnt('select * from public.mentor_settings') = 0, 'aluno de outro mentor não lê essa marca');
:ADMIN
select t.ok((select brand_name from public.mentor_settings) = 'Mentoria A', 'aluno não altera a marca do mentor');

-- 11. Visitante sem login ------------------------------------------------
set role anon;
reset request.jwt.claim.sub;
select t.blocked($$select * from public.profiles$$, 'visitante sem login não acessa perfis');
select t.blocked($$select * from public.weekly_goals$$, 'visitante sem login não acessa metas');
reset role;

\echo
\echo 'TODAS AS REGRAS DE SEGURANÇA PASSARAM.'
