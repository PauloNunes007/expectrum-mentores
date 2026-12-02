-- =====================================================================
-- Expectrum · convite no cadastro (rodar depois do 0001 e do 0002)
--
-- 1. invite_info(code): mostra, ANTES do login, quem convidou (nome do
--    mentor e marca), para a tela "Fulano convidou você". Não revela
--    nada além disso e só responde para convites válidos.
-- 2. O cadastro do aluno com código de convite já vincula o aluno ao
--    mentor automaticamente (funciona mesmo com confirmação de e-mail).
-- =====================================================================

create or replace function public.invite_info(invite_code text)
returns table (mentor_name text, brand_name text, brand_hue smallint, brand_saturation numeric)
language sql stable security definer set search_path = public as $$
  select p.full_name, coalesce(s.brand_name, ''), s.brand_hue, coalesce(s.brand_saturation, 1)
  from public.invites i
  join public.profiles p on p.id = i.mentor_id
  left join public.mentor_settings s on s.mentor_id = i.mentor_id
  where i.code = upper(trim(invite_code)) and i.used_by is null and i.expires_at > now()
$$;
grant execute on function public.invite_info(text) to anon, authenticated;

-- Cadastro: cria o perfil e, se for aluno com convite válido, vincula ao mentor.
-- Convite inválido não impede o cadastro: o aluno fica sem mentor e o app
-- pede um código válido depois.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_role text := case when new.raw_user_meta_data ->> 'role' = 'mentor' then 'mentor' else 'aluno' end;
  v_code text := upper(trim(coalesce(new.raw_user_meta_data ->> 'invite_code', '')));
  inv public.invites%rowtype;
begin
  insert into public.profiles (id, role, full_name)
  values (new.id, v_role, coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Sem nome'));

  if v_role = 'aluno' and v_code <> '' then
    select * into inv from public.invites
    where code = v_code and used_by is null and expires_at > now()
    for update;
    if inv.id is not null then
      update public.invites set used_by = new.id, used_at = now() where id = inv.id;
      update public.profiles set mentor_id = inv.mentor_id where id = new.id;
    end if;
  end if;
  return new;
end $$;
