-- =====================================================================
-- Expectrum · arquivos PDF dos materiais (rodar depois do 0003)
--
-- Cria uma pasta privada "materiais" no Storage do Supabase:
--   - limite de 10 MB por arquivo, somente PDF;
--   - cada mentor só envia e apaga arquivos na própria pasta (id dele);
--   - o aluno só abre PDFs de materiais que recebeu;
--   - ninguém sem login acessa.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materiais', 'materiais', false, 10485760, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 10485760, allowed_mime_types = array['application/pdf'];

-- O aluno pode ler este arquivo? (só se for de um material enviado a ele)
create or replace function public.can_read_material_file(path text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.materials m
    join public.material_assignments a on a.material_id = m.id
    where m.storage_path = path and a.student_id = auth.uid()
  )
$$;
grant execute on function public.can_read_material_file(text) to authenticated;

create policy "pdf: mentor envia na própria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'materiais' and (storage.foldername(name))[1] = auth.uid()::text and public.my_role() = 'mentor');
create policy "pdf: mentor lê a própria pasta" on storage.objects for select to authenticated
  using (bucket_id = 'materiais' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "pdf: mentor apaga da própria pasta" on storage.objects for delete to authenticated
  using (bucket_id = 'materiais' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "pdf: aluno lê os que recebeu" on storage.objects for select to authenticated
  using (bucket_id = 'materiais' and public.can_read_material_file(name));
