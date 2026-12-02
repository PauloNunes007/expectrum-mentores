-- Teste do convite no cadastro (roda depois de rls_test.sql, no mesmo banco).
\set ON_ERROR_STOP on
\set QUIET on
reset role;
insert into public.invites (mentor_id, code) values ('00000000-0000-0000-0000-00000000000a', 'NOVOA123');

set role anon;
select t.ok((select mentor_name from public.invite_info('novoa123')) = 'Mentor A', 'visitante vê quem convidou (convite válido)');
select t.ok((select brand_name from public.invite_info('NOVOA123')) = 'Mentoria A', 'visitante vê a marca do mentor no convite');
select t.ok(t.cnt($$select * from public.invite_info('CONVITEA1')$$) = 0, 'convite já usado não mostra informações');
select t.ok(t.cnt($$select * from public.invite_info('NADA')$$) = 0, 'código inexistente não mostra informações');
select t.blocked($$select * from public.invites$$, 'visitante continua sem acesso à tabela de convites');
reset role;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a3', 'a3@teste', '{"full_name":"Aluno A3","invite_code":"novoa123"}'),
  ('00000000-0000-0000-0000-0000000000a4', 'a4@teste', '{"full_name":"Aluno A4","invite_code":"NOVOA123"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'c1@teste', '{"full_name":"Mentor C","role":"mentor","invite_code":"NOVOA123"}');
select t.ok((select mentor_id from public.profiles where id = '00000000-0000-0000-0000-0000000000a3') = '00000000-0000-0000-0000-00000000000a', 'cadastro com convite já vincula o aluno ao mentor');
select t.ok((select mentor_id from public.profiles where id = '00000000-0000-0000-0000-0000000000a4') is null, 'o mesmo convite não vincula um segundo aluno');
select t.ok((select role from public.profiles where id = '00000000-0000-0000-0000-0000000000c1') = 'mentor' and (select mentor_id from public.profiles where id = '00000000-0000-0000-0000-0000000000c1') is null, 'mentor que se cadastra não é vinculado por convite');

set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select t.ok(t.cnt('select * from public.profiles') = 4, 'mentor A passa a ver o novo aluno');
reset role;
\echo 'CONVITE NO CADASTRO: TUDO CERTO.'
