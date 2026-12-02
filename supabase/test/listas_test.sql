-- =====================================================================
-- Teste: listas inteligentes (0007). Cenário do rls_test:
-- Mentor A (alunos a1, a2) e Mentor B (aluno b1).
-- Confere segurança (gabarito escondido, dados separados por mentor),
-- correção automática, modos rápido e completo, tentativas e histórico.
-- =====================================================================
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = notice;

\set MA 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000a'';'
\set MB 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000b'';'
\set A1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000a1'';'
\set A2 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000a2'';'
\set B1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000b1'';'
\set ADMIN 'reset role; reset request.jwt.claim.sub;'

-- Ids fixos para ler o teste com facilidade
-- Q1..Q4: questões do mentor A; L1: lista do mentor A; X1/X2: atribuições
\set Q1 '''aaaa0000-0000-0000-0000-000000000001'''
\set Q2 '''aaaa0000-0000-0000-0000-000000000002'''
\set Q3 '''aaaa0000-0000-0000-0000-000000000003'''
\set Q4 '''aaaa0000-0000-0000-0000-000000000004'''
\set L1 '''bbbb0000-0000-0000-0000-000000000001'''
\set X1 '''cccc0000-0000-0000-0000-000000000001'''
\set X2 '''cccc0000-0000-0000-0000-000000000002'''

-- 1. Mentor monta a lista ---------------------------------------------
:MA
insert into public.questions (id, mentor_id, kind, alt_count, statement, subject_id, topic_id) values
  (:Q1, '00000000-0000-0000-0000-00000000000a', 'multipla', 5, 'Quanto é 2 + 2?',
     (select id from public.subjects where name = 'Química' and mentor_id is null),
     (select id from public.topics where name = 'Equilíbrio químico' and mentor_id is null)),
  (:Q2, '00000000-0000-0000-0000-00000000000a', 'multipla', 4, null, null, null),
  (:Q3, '00000000-0000-0000-0000-00000000000a', 'certo_errado', 2, null, null, null),
  (:Q4, '00000000-0000-0000-0000-00000000000a', 'multipla', 5, null, null, null);
insert into public.answer_keys (question_id, mentor_id, answer) values
  (:Q1, '00000000-0000-0000-0000-00000000000a', 'B'),
  (:Q2, '00000000-0000-0000-0000-00000000000a', 'D'),
  (:Q3, '00000000-0000-0000-0000-00000000000a', 'E');
-- Q4 fica sem gabarito, de propósito.
select t.blocked($$update public.answer_keys set answer = 'F' where question_id = 'aaaa0000-0000-0000-0000-000000000001'$$, 'gabarito só aceita letras válidas');
select t.blocked($$update public.answer_keys set answer = 'E' where question_id = 'aaaa0000-0000-0000-0000-000000000002'$$, 'gabarito não pode passar do número de alternativas (Q2 tem 4)');
select t.blocked($$update public.answer_keys set answer = 'A' where question_id = 'aaaa0000-0000-0000-0000-000000000003'$$, 'item certo/errado só aceita C ou E');
select t.blocked($$insert into public.questions (mentor_id, subject_id, topic_id) values ('00000000-0000-0000-0000-00000000000a', (select id from public.subjects where name = 'Química' and mentor_id is null), (select id from public.topics where name = 'Cinemática' and mentor_id is null))$$, 'assunto da questão precisa ser da matéria escolhida');
insert into public.exercise_lists (id, mentor_id, title, instructions, source_note) values
  (:L1, '00000000-0000-0000-0000-00000000000a', 'Lista 04 — Equilíbrio químico', 'Revise o conteúdo antes.', 'Apostila, pág. 120');
insert into public.list_questions (list_id, question_id, position, label) values
  (:L1, :Q1, 1, '1'), (:L1, :Q2, 2, '2'), (:L1, :Q3, 3, '3'), (:L1, :Q4, 4, '4');

-- Questão importada "a conferir" não entra em lista
insert into public.questions (id, mentor_id, origin, review_status) values
  ('aaaa0000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-00000000000a', 'importada', 'a_conferir');
select t.blocked($$insert into public.list_questions (list_id, question_id, position, label) values ('bbbb0000-0000-0000-0000-000000000001', 'aaaa0000-0000-0000-0000-000000000009', 9, '9')$$, 'questão importada só entra na lista depois de conferida');

insert into public.list_assignments (id, list_id, student_id, mentor_id, due_on, max_attempts) values
  (:X1, :L1, '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a', '2026-12-04', 2);
select t.blocked($$insert into public.list_assignments (list_id, student_id, mentor_id) values ('bbbb0000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000000a')$$, 'mentor não atribui lista a aluno de outro mentor');
select t.blocked($$insert into public.list_assignments (list_id, student_id, mentor_id) values ('bbbb0000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a')$$, 'a mesma lista não fica atribuída duas vezes ao mesmo aluno');
select t.blocked($$delete from public.list_assignments where id = 'cccc0000-0000-0000-0000-000000000001'$$, 'atribuição não é apagada (só cancelada)');

-- 2. Outro mentor não enxerga nada ------------------------------------
:MB
select t.ok(t.cnt('select * from public.questions') = 0, 'mentor B não vê questões do mentor A');
select t.ok(t.cnt('select * from public.answer_keys') = 0, 'mentor B não vê gabaritos do mentor A');
select t.ok(t.cnt('select * from public.exercise_lists') = 0, 'mentor B não vê listas do mentor A');
select t.ok(t.cnt('select * from public.list_assignments') = 0, 'mentor B não vê atribuições do mentor A');
select t.blocked($$insert into public.list_questions (list_id, question_id, position, label) values ('bbbb0000-0000-0000-0000-000000000001', 'aaaa0000-0000-0000-0000-000000000001', 7, '7')$$, 'mentor B não mexe na lista do mentor A');
select t.blocked($$insert into public.answer_keys (question_id, mentor_id, answer) values ('aaaa0000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-00000000000b', 'A')$$, 'mentor B não cadastra gabarito em questão do mentor A');

-- 3. O aluno vê a lista, mas NUNCA o gabarito --------------------------
:A1
select t.ok(t.cnt('select * from public.list_assignments') = 1, 'aluno vê a lista que recebeu');
select t.ok(t.cnt('select * from public.exercise_lists') = 1, 'aluno lê nome e orientações da lista');
select t.ok(t.cnt('select * from public.questions') = 4, 'aluno lê as questões da lista recebida');
select t.ok(t.cnt('select * from public.answer_keys') = 0, 'aluno NÃO lê o gabarito');
select t.blocked($$insert into public.attempts (assignment_id, student_id, number, mode) values ('cccc0000-0000-0000-0000-000000000001', auth.uid(), 1, 'completo')$$, 'aluno não cria tentativa por fora da correção');
select t.blocked($$insert into public.question_responses (attempt_id, question_id, student_id, label, status) values (gen_random_uuid(), 'aaaa0000-0000-0000-0000-000000000001', auth.uid(), '1', 'certa')$$, 'aluno não grava resposta "certa" por fora da correção');
update public.list_assignments set max_attempts = 5;
select t.ok((select count(*) from public.list_assignments where max_attempts = 5) = 0, 'aluno não aumenta o número de tentativas');
:A2
select t.ok(t.cnt('select * from public.questions') = 0, 'colega que não recebeu a lista não vê as questões');
select t.blocked($$select public.submit_attempt('cccc0000-0000-0000-0000-000000000001', 'completo', '{}'::jsonb)$$, 'aluno não envia respostas na atividade de outro aluno');

-- 4. Correção automática: modo completo --------------------------------
:A1
select t.blocked($$select public.submit_attempt('cccc0000-0000-0000-0000-000000000001', 'completo', '{"aaaa0000-0000-0000-0000-000000000002": "E"}'::jsonb)$$, 'alternativa fora das opções da questão é recusada');
select t.blocked($$select public.submit_attempt('cccc0000-0000-0000-0000-000000000001', 'completo', '{"aaaa0000-0000-0000-0000-000000000099": "A"}'::jsonb)$$, 'questão de fora da lista é recusada');
select t.ok(t.cnt('select * from public.attempts') = 0, 'envio recusado não deixa tentativa pela metade');
select public.submit_attempt(:X1, 'completo', '{"aaaa0000-0000-0000-0000-000000000001": "b", "aaaa0000-0000-0000-0000-000000000002": "A", "aaaa0000-0000-0000-0000-000000000004": "C"}'::jsonb, 40);
select t.ok((select status from public.question_responses where question_id = :Q1) = 'certa', 'Q1 marcada B (gabarito B) = certa');
select t.ok((select status from public.question_responses where question_id = :Q2) = 'errada', 'Q2 marcada A (gabarito D) = errada');
select t.ok((select status from public.question_responses where question_id = :Q3) = 'em_branco', 'Q3 sem resposta = em branco (não conta como erro)');
select t.ok((select status from public.question_responses where question_id = :Q4) = 'sem_gabarito', 'Q4 sem gabarito cadastrado = sem gabarito (não inventa resultado)');
select t.ok((select chosen from public.question_responses where question_id = :Q2) = 'A', 'a alternativa marcada fica guardada');
select t.ok((select key_snapshot from public.question_responses where question_id = :Q2) = 'D', 'aluno vê o gabarito da questão depois de enviar');
select t.ok(t.cnt('select * from public.answer_keys') = 0, 'mesmo depois do envio, a tabela de gabaritos continua fechada');

-- Revisão do erro: só os campos de revisão
update public.question_responses set error_reason = 'conceitos', confidence = 3, note = 'Inverti produtos e reagentes no Kc.', help_requested = true, reviewed_at = now()
  where question_id = :Q2;
select t.ok((select error_reason from public.question_responses where question_id = :Q2) = 'conceitos', 'aluno registra o motivo do erro');
select t.blocked($$update public.question_responses set status = 'certa' where question_id = 'aaaa0000-0000-0000-0000-000000000002'$$, 'aluno não troca errada por certa');
select t.blocked($$update public.question_responses set chosen = 'D' where question_id = 'aaaa0000-0000-0000-0000-000000000002'$$, 'aluno não troca a alternativa depois de enviar');
select t.blocked($$update public.question_responses set error_reason = 'preguica' where question_id = 'aaaa0000-0000-0000-0000-000000000002'$$, 'motivo de erro só aceita as opções da lista');

-- 5. Segunda tentativa (modo rápido) e limite --------------------------
select public.submit_attempt(:X1, 'rapido', '{"aaaa0000-0000-0000-0000-000000000003": "errada", "aaaa0000-0000-0000-0000-000000000004": "em_branco"}'::jsonb);
select t.ok(t.cnt('select * from public.attempts') = 2, 'a segunda tentativa não apaga a primeira');
select t.ok((select status from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.number = 2 and r.question_id = :Q1) = 'certa', 'modo rápido: questão não citada conta como certa');
select t.ok((select status from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.number = 2 and r.question_id = :Q3) = 'errada', 'modo rápido: questão citada como errada');
select t.ok((select status from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.number = 2 and r.question_id = :Q4) = 'em_branco', 'modo rápido: em branco fica separado de errada');
select t.blocked($$select public.submit_attempt('cccc0000-0000-0000-0000-000000000001', 'rapido', '{}'::jsonb)$$, 'limite de tentativas definido pelo mentor é respeitado');
select t.blocked($$select public.submit_attempt('cccc0000-0000-0000-0000-000000000001', 'rapido', '{"aaaa0000-0000-0000-0000-000000000001": "certa"}'::jsonb)$$, 'modo rápido só aceita errada ou em branco');

-- 6. O mentor investiga as respostas -----------------------------------
:MA
select t.ok(t.cnt('select * from public.question_responses') = 8, 'mentor vê todas as respostas das duas tentativas');
select t.ok((select note from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.number = 1 and r.question_id = :Q2) like 'Inverti%', 'mentor lê a observação do aluno');
select t.blocked($$update public.question_responses set status = 'certa'$$, 'mentor também não altera respostas por fora da recorreção');
select t.blocked($$delete from public.list_questions where question_id = 'aaaa0000-0000-0000-0000-000000000001'$$, 'lista já respondida não troca de questões');
select t.blocked($$delete from public.questions where id = 'aaaa0000-0000-0000-0000-000000000001'$$, 'questão já usada não é apagada');
select t.blocked($$update public.questions set alt_count = 4 where id = 'aaaa0000-0000-0000-0000-000000000001'$$, 'questão respondida não muda o número de alternativas');
update public.questions set statement = 'Quanto é 2 + 2? (enunciado revisado)' where id = :Q1;
select t.ok(true, 'mentor pode corrigir o texto do enunciado de questão respondida');

-- Recorreção: o mentor descobre que o gabarito da Q2 era A
update public.answer_keys set answer = 'A' where question_id = :Q2;
select t.ok(t.cnt('select * from public.answer_key_log') = 1, 'mudança de gabarito fica no histórico');
select t.blocked($$insert into public.answer_keys (question_id, mentor_id, answer) values ('aaaa0000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-00000000000a', null)$$, 'gabarito sem letra só se a questão for anulada');
select t.ok(public.recorrect_question(:Q2) = 1, 'recorreção muda só o resultado que dependia do gabarito (modo completo)');
select t.ok((select status from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.number = 1 and r.question_id = :Q2) = 'certa', 'depois da recorreção, a Q2 marcada A vira certa');
select t.ok((select recorrected_at from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.number = 1 and r.question_id = :Q2) is not null, 'a resposta recorrigida fica marcada');
-- Anulação
update public.answer_keys set annulled = true where question_id = :Q3;
select public.recorrect_question(:Q3);
select t.ok((select status from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.number = 2 and r.question_id = :Q3) = 'anulada', 'questão anulada não conta como erro');
:MB
select t.blocked($$select public.recorrect_question('aaaa0000-0000-0000-0000-000000000002')$$, 'mentor B não recorrige questão do mentor A');
select t.ok(t.cnt('select * from public.question_responses') = 0, 'mentor B não vê respostas de aluno do mentor A');
select t.ok(t.cnt('select * from public.attempts') = 0, 'mentor B não vê tentativas de aluno do mentor A');

-- 7. Resultado escondido até o prazo / nunca ----------------------------
:MA
insert into public.list_assignments (id, list_id, student_id, mentor_id, due_on, results_visibility) values
  (:X2, :L1, '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-00000000000a', current_date + 3, 'apos_prazo');
:A2
select public.submit_attempt(:X2, 'completo', '{"aaaa0000-0000-0000-0000-000000000001": "A"}'::jsonb);
select t.ok(t.cnt('select * from public.attempts') = 1, 'aluno vê que enviou');
select t.ok(t.cnt('select * from public.question_responses') = 0, 'antes do prazo, o aluno não vê resultado nem gabarito (lista "após o prazo")');
update public.question_responses set note = 'x';
:MA
select t.ok(t.cnt('select * from public.question_responses r join public.attempts a on a.id = r.attempt_id where a.student_id = ''00000000-0000-0000-0000-0000000000a2''') = 4, 'o mentor vê o resultado na hora');
select t.ok(t.cnt('select * from public.question_responses where note = ''x''') = 0, 'sem ver o resultado, o aluno não consegue alterar a revisão');
update public.list_assignments set due_on = current_date - 1 where id = :X2;
:A2
select t.ok(t.cnt('select * from public.question_responses') = 4, 'passado o prazo, o aluno vê o resultado');
:MA
update public.list_assignments set results_visibility = 'nunca' where id = :X2;
:A2
select t.ok(t.cnt('select * from public.question_responses') = 0, 'lista "só o mentor vê o resultado" esconde do aluno');

-- 8. Lista ligada à meta da semana conclui a meta ------------------------
:MA
update public.list_assignments set canceled_at = now() where id = :X2;
:A2
select t.ok(t.cnt('select * from public.list_assignments') = 0, 'atribuição cancelada some para o aluno');
select t.ok(t.cnt('select * from public.attempts') = 1, 'mas o histórico do aluno continua');
:ADMIN
-- meta publicada do a1 criada no rls_test (id 1111...)
insert into public.list_assignments (id, list_id, student_id, mentor_id, goal_id)
  select 'cccc0000-0000-0000-0000-000000000003', 'bbbb0000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a2',
         '00000000-0000-0000-0000-00000000000a', null;
:MA
select t.blocked($$update public.list_assignments set goal_id = '11111111-1111-1111-1111-111111111111' where id = 'cccc0000-0000-0000-0000-000000000003'$$, 'meta ligada precisa ser do mesmo aluno');
:ADMIN
delete from public.goal_logs where goal_id = '11111111-1111-1111-1111-111111111111';
update public.answer_keys set annulled = false where question_id = :Q3;
insert into public.exercise_lists (id, mentor_id, title) values ('bbbb0000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', 'Lista da meta');
insert into public.list_questions (list_id, question_id, position, label) values
  ('bbbb0000-0000-0000-0000-000000000002', :Q1, 1, '1'), ('bbbb0000-0000-0000-0000-000000000002', :Q3, 2, '2');
insert into public.list_assignments (id, list_id, student_id, mentor_id, goal_id) values
  ('cccc0000-0000-0000-0000-000000000004', 'bbbb0000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000a1',
   '00000000-0000-0000-0000-00000000000a', '11111111-1111-1111-1111-111111111111');
:A1
select public.submit_attempt('cccc0000-0000-0000-0000-000000000004', 'completo', '{"aaaa0000-0000-0000-0000-000000000001": "B", "aaaa0000-0000-0000-0000-000000000003": "C"}'::jsonb, 25);
select t.ok((select questions from public.goal_logs where goal_id = '11111111-1111-1111-1111-111111111111') = 2, 'enviar a lista conclui a meta ligada, com as questões feitas');
select t.ok((select correct from public.goal_logs where goal_id = '11111111-1111-1111-1111-111111111111') = 1, 'e com os acertos exatos da correção');

-- 9. Visitante ----------------------------------------------------------
set role anon;
reset request.jwt.claim.sub;
select t.blocked($$select * from public.questions$$, 'visitante sem login não acessa questões');
select t.blocked($$select * from public.answer_keys$$, 'visitante sem login não acessa gabaritos');
select t.blocked($$select public.submit_attempt('cccc0000-0000-0000-0000-000000000001', 'rapido', '{}'::jsonb)$$, 'visitante sem login não envia respostas');
reset role;

\echo 'LISTAS: TUDO CERTO.'
