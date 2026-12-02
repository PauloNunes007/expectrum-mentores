-- =====================================================================
-- Teste: regras dos arquivos (PDFs dos materiais e imagens das questões).
-- Roda depois do listas_test (usa a lista e as questões dele).
-- =====================================================================
\set ON_ERROR_STOP on
\set QUIET on
set client_min_messages = notice;
\set MA 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000a'';'
\set MB 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-00000000000b'';'
\set A1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000a1'';'
\set A2 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000a2'';'
\set B1 'set role authenticated; set request.jwt.claim.sub = ''00000000-0000-0000-0000-0000000000b1'';'

-- Imagens das questões ------------------------------------------------
:MA
insert into storage.objects (bucket_id, name) values ('questoes', '00000000-0000-0000-0000-00000000000a/fig1.webp');
select t.blocked($$insert into storage.objects (bucket_id, name) values ('questoes', '00000000-0000-0000-0000-00000000000b/intruso.webp')$$, 'mentor não envia imagem na pasta de outro mentor');
update public.questions set image_paths = array['00000000-0000-0000-0000-00000000000a/fig1.webp'] where id = 'aaaa0000-0000-0000-0000-000000000001';
:A1
select t.ok(t.cnt($$select * from storage.objects where bucket_id = 'questoes'$$) = 1, 'aluno vê a imagem de questão de lista que recebeu');
select t.blocked($$insert into storage.objects (bucket_id, name) values ('questoes', '00000000-0000-0000-0000-0000000000a1/x.webp')$$, 'aluno não envia imagens de questões');
:B1
select t.ok(t.cnt($$select * from storage.objects where bucket_id = 'questoes'$$) = 0, 'aluno de outro mentor não vê a imagem');
:MB
select t.ok(t.cnt($$select * from storage.objects where bucket_id = 'questoes'$$) = 0, 'outro mentor não vê a imagem');
delete from storage.objects where bucket_id = 'questoes';
:MA
select t.ok(t.cnt($$select * from storage.objects where bucket_id = 'questoes'$$) = 1, 'outro mentor não apaga a imagem');

-- PDFs dos materiais (0004) -------------------------------------------
:MA
insert into public.materials (id, mentor_id, title, subject, kind, storage_path)
  values ('dddd0000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Resumo de Kc', 'Química', 'pdf', '00000000-0000-0000-0000-00000000000a/resumo.pdf');
insert into storage.objects (bucket_id, name) values ('materiais', '00000000-0000-0000-0000-00000000000a/resumo.pdf');
insert into public.material_assignments (material_id, student_id) values ('dddd0000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1');
:A1
select t.ok(t.cnt($$select * from storage.objects where bucket_id = 'materiais'$$) = 1, 'aluno abre o PDF que recebeu');
:A2
select t.ok(t.cnt($$select * from storage.objects where bucket_id = 'materiais'$$) = 0, 'colega que não recebeu não abre o PDF');
reset role;

\echo 'ARQUIVOS: TUDO CERTO.'
