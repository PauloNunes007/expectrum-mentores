-- =====================================================================
-- Expectrum · imagens das questões (rodar depois do 0007)
--
-- Pasta privada "questoes" no Storage do Supabase:
--   - só imagens (PNG, JPEG, WebP), até 2 MB cada (o site reduz antes de enviar);
--   - cada mentor envia e apaga só na própria pasta (id dele);
--   - o aluno só abre imagens de questões das listas que recebeu;
--   - ninguém sem login acessa.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('questoes', 'questoes', false, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp'];

-- O aluno pode ver esta imagem? (só se for de uma questão de lista que recebeu)
create or replace function public.can_read_question_image(path text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.questions q
    where path = any (q.image_paths) and public.question_assigned_to_me(q.id)
  )
$$;
grant execute on function public.can_read_question_image(text) to authenticated;

drop policy if exists "questoes img: mentor envia na própria pasta" on storage.objects;
create policy "questoes img: mentor envia na própria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'questoes' and (storage.foldername(name))[1] = auth.uid()::text and public.my_role() = 'mentor');
drop policy if exists "questoes img: mentor lê a própria pasta" on storage.objects;
create policy "questoes img: mentor lê a própria pasta" on storage.objects for select to authenticated
  using (bucket_id = 'questoes' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "questoes img: mentor apaga da própria pasta" on storage.objects;
create policy "questoes img: mentor apaga da própria pasta" on storage.objects for delete to authenticated
  using (bucket_id = 'questoes' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "questoes img: aluno vê as das listas recebidas" on storage.objects;
create policy "questoes img: aluno vê as das listas recebidas" on storage.objects for select to authenticated
  using (bucket_id = 'questoes' and public.can_read_question_image(name));
