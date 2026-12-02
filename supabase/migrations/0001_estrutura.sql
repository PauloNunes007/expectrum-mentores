-- =====================================================================
-- Expectrum · estrutura do banco (versão 1)
--
-- Como usar: Supabase → SQL Editor → New query → cole TODO este arquivo
-- → Run. Rode uma única vez num projeto novo.
--
-- Segurança: Row Level Security (RLS) ligada em TODAS as tabelas.
--   - O mentor só lê e altera dados dos próprios alunos.
--   - O aluno só lê e altera os próprios dados.
-- As regras foram testadas em supabase/test/rls_test.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Perfis (um por pessoa com login)
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null check (role in ('mentor', 'aluno')),
  full_name   text not null check (char_length(full_name) between 2 and 80),
  -- Para alunos: o mentor responsável (preenchido ao aceitar o convite)
  mentor_id   uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  check (role = 'aluno' or mentor_id is null)
);
create index on public.profiles (mentor_id);

-- ---------------------------------------------------------------------
-- Funções de apoio para as regras (rodam com permissão do dono para
-- evitar recursão nas regras de profiles)
-- ---------------------------------------------------------------------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.my_mentor_id() returns uuid
language sql stable security definer set search_path = public as $$
  select mentor_id from public.profiles where id = auth.uid()
$$;

-- true se o usuário conectado é o mentor deste aluno
create or replace function public.is_my_student(student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = student and role = 'aluno' and mentor_id = auth.uid()
  )
$$;

-- ---------------------------------------------------------------------
-- Cria o perfil automaticamente no cadastro.
-- O app envia { full_name, role } nos metadados do cadastro.
-- Qualquer valor diferente de 'mentor' vira 'aluno'.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'mentor' then 'mentor' else 'aluno' end,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Sem nome')
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 2. Ajustes do mentor (marca e regras do radar)
-- ---------------------------------------------------------------------
create table public.mentor_settings (
  mentor_id                uuid primary key references public.profiles (id) on delete cascade,
  brand_name               text not null default '' check (char_length(brand_name) <= 40),
  brand_hue                smallint check (brand_hue between 0 and 360),
  brand_saturation         numeric(3, 2) not null default 1 check (brand_saturation between 0 and 1),
  attention_below_percent  smallint not null default 50 check (attention_below_percent between 10 and 100),
  attention_after_days     smallint not null default 3 check (attention_after_days between 1 and 14),
  missing_after_days       smallint not null default 7 check (missing_after_days between 2 and 30),
  updated_at               timestamptz not null default now(),
  check (missing_after_days > attention_after_days)
);

-- ---------------------------------------------------------------------
-- 3. Convites do mentor
-- ---------------------------------------------------------------------
create table public.invites (
  id          uuid primary key default gen_random_uuid(),
  mentor_id   uuid not null references public.profiles (id) on delete cascade,
  code        text not null unique default upper(substr(md5(random()::text), 1, 8)),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '30 days',
  used_by     uuid references public.profiles (id) on delete set null,
  used_at     timestamptz
);
create index on public.invites (mentor_id);

-- O aluno aceita o convite: vira aluno daquele mentor (uma vez só).
create or replace function public.accept_invite(invite_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  inv public.invites%rowtype;
  me  public.profiles%rowtype;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then raise exception 'Faça login antes de aceitar o convite.'; end if;
  if me.role <> 'aluno' then raise exception 'Somente alunos podem aceitar convites.'; end if;
  if me.mentor_id is not null then raise exception 'Você já está vinculado a um mentor.'; end if;

  select * into inv from public.invites
  where code = upper(trim(invite_code)) for update;
  if inv.id is null then raise exception 'Código de convite não encontrado.'; end if;
  if inv.used_by is not null then raise exception 'Este convite já foi usado.'; end if;
  if inv.expires_at < now() then raise exception 'Este convite expirou. Peça um novo ao seu mentor.'; end if;

  update public.invites set used_by = me.id, used_at = now() where id = inv.id;
  update public.profiles set mentor_id = inv.mentor_id where id = me.id;
  return inv.mentor_id;
end $$;

-- ---------------------------------------------------------------------
-- 4. Vestibulares e datas (editáveis no painel do Supabase, a partir
--    dos editais oficiais. Nada de datas fixas no código.)
-- ---------------------------------------------------------------------
create table public.exams (
  id         text primary key,             -- ex.: 'fuvest'
  name       text not null,                -- ex.: 'Fuvest'
  full_name  text not null
);

create table public.exam_stages (
  id         uuid primary key default gen_random_uuid(),
  exam_id    text not null references public.exams (id) on delete cascade,
  stage      text not null,                -- ex.: '1ª fase'
  exam_date  date not null,
  year       smallint not null,
  source_url text                          -- link do edital
);
create index on public.exam_stages (exam_id, exam_date);

-- ---------------------------------------------------------------------
-- 5. Trilha do aluno
-- ---------------------------------------------------------------------
create table public.student_tracks (
  student_id     uuid primary key references public.profiles (id) on delete cascade,
  exam_ids       text[] not null check (cardinality(exam_ids) >= 1),
  focus_exam_id  text not null,
  course         text not null check (char_length(course) between 2 and 80),
  hours_per_day  smallint not null check (hours_per_day between 1 and 14),
  -- Fase definida pelo mentor
  phase          text not null default 'base' check (phase in ('base', 'aprofundamento', 'reta-final', 'segunda-fase')),
  updated_at     timestamptz not null default now(),
  check (focus_exam_id = any (exam_ids))
);

-- O aluno não pode mudar a própria fase (só o mentor);
-- o mentor só pode mudar a fase (o resto é escolha do aluno).
create or replace function public.guard_track_phase() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() = 'aluno' then
    if tg_op = 'INSERT' then new.phase := 'base';
    elsif new.phase is distinct from old.phase then
      raise exception 'A fase da preparação é definida pelo seu mentor.';
    end if;
  elsif public.my_role() = 'mentor' and tg_op = 'UPDATE' then
    if (new.exam_ids, new.focus_exam_id, new.course, new.hours_per_day, new.student_id)
       is distinct from (old.exam_ids, old.focus_exam_id, old.course, old.hours_per_day, old.student_id) then
      raise exception 'O mentor só pode alterar a fase da preparação.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger guard_track_phase before insert or update on public.student_tracks
  for each row execute function public.guard_track_phase();

-- ---------------------------------------------------------------------
-- 6. Semanas e metas
-- ---------------------------------------------------------------------
-- Uma semana planejada para um aluno (orientação + publicação)
create table public.week_plans (
  student_id    uuid not null references public.profiles (id) on delete cascade,
  week_start    date not null check (extract(isodow from week_start) = 1),  -- segunda-feira
  orientation   text not null default '' check (char_length(orientation) <= 400),
  published_at  timestamptz,
  primary key (student_id, week_start)
);

create table public.weekly_goals (
  id                 uuid primary key default gen_random_uuid(),
  student_id         uuid not null references public.profiles (id) on delete cascade,
  week_start         date not null,
  subject            text not null check (char_length(subject) between 2 and 40),
  kind               text not null check (kind in ('fechada', 'flexivel')),
  topic              text check (topic is null or char_length(topic) <= 60),
  quantity           smallint not null check (quantity between 1 and 300),
  unit               text not null check (unit in ('questoes', 'blocos', 'redacoes', 'paginas', 'simulados')),
  day                smallint check (day between 0 and 6),          -- 0 = segunda; null = qualquer dia
  estimated_minutes  smallint not null check (estimated_minutes between 5 and 480),
  position           smallint not null default 0,
  created_at         timestamptz not null default now(),
  check (kind = 'flexivel' or topic is not null),
  foreign key (student_id, week_start) references public.week_plans (student_id, week_start) on delete cascade
);
create index on public.weekly_goals (student_id, week_start);

create table public.goal_logs (
  goal_id     uuid primary key references public.weekly_goals (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  done_on     date not null default current_date,
  minutes     smallint check (minutes between 0 and 600),
  questions   smallint check (questions >= 0),
  correct     smallint check (correct >= 0),
  topic       text check (topic is null or char_length(topic) <= 80),
  check (correct is null or (questions is not null and correct <= questions))
);
create index on public.goal_logs (student_id, done_on);

-- O registro precisa ser de uma meta do próprio aluno, numa semana publicada.
create or replace function public.guard_goal_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from public.weekly_goals g
    join public.week_plans w on w.student_id = g.student_id and w.week_start = g.week_start
    where g.id = new.goal_id and g.student_id = new.student_id and w.published_at is not null
  ) then
    raise exception 'Meta não encontrada para este aluno.';
  end if;
  return new;
end $$;
create trigger guard_goal_log before insert or update on public.goal_logs
  for each row execute function public.guard_goal_log();

-- ---------------------------------------------------------------------
-- 7. Check-in semanal
-- ---------------------------------------------------------------------
create table public.checkins (
  student_id         uuid not null references public.profiles (id) on delete cascade,
  week_start         date not null,
  week_rating        smallint not null check (week_rating between 1 and 5),
  energy             smallint not null check (energy between 1 and 5),
  difficulty         text not null default '' check (char_length(difficulty) <= 500),
  message_to_mentor  text not null default '' check (char_length(message_to_mentor) <= 500),
  sent_at            timestamptz not null default now(),
  primary key (student_id, week_start)
);

-- ---------------------------------------------------------------------
-- 8. Materiais
-- ---------------------------------------------------------------------
create table public.materials (
  id            uuid primary key default gen_random_uuid(),
  mentor_id     uuid not null references public.profiles (id) on delete cascade,
  title         text not null check (char_length(title) between 3 and 80),
  subject       text not null check (char_length(subject) between 2 and 40),
  kind          text not null check (kind in ('pdf', 'link')),
  url           text check (url is null or url ~ '^https?://'),
  storage_path  text,                                   -- PDF no Storage
  size_kb       integer check (size_kb is null or size_kb <= 10240),  -- até 10 MB
  note          text check (note is null or char_length(note) <= 160),
  created_at    timestamptz not null default now(),
  check ((kind = 'link' and url is not null) or (kind = 'pdf' and storage_path is not null))
);
create index on public.materials (mentor_id);

create table public.material_assignments (
  material_id  uuid not null references public.materials (id) on delete cascade,
  student_id   uuid not null references public.profiles (id) on delete cascade,
  sent_on      date not null default current_date,
  status       text not null default 'nao-aberto' check (status in ('nao-aberto', 'aberto', 'concluido')),
  status_on    date,
  primary key (material_id, student_id)
);
create index on public.material_assignments (student_id);

-- O aluno só pode mudar o status (nada mais) do próprio envio.
create or replace function public.guard_assignment() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() = 'aluno' then
    if new.material_id <> old.material_id or new.student_id <> old.student_id or new.sent_on <> old.sent_on then
      raise exception 'Somente o status pode ser alterado.';
    end if;
    new.status_on := current_date;
  end if;
  return new;
end $$;
create trigger guard_assignment before update on public.material_assignments
  for each row execute function public.guard_assignment();

-- ---------------------------------------------------------------------
-- 9. Mural de avisos
-- ---------------------------------------------------------------------
create table public.announcements (
  id            uuid primary key default gen_random_uuid(),
  mentor_id     uuid not null references public.profiles (id) on delete cascade,
  student_id    uuid references public.profiles (id) on delete cascade,  -- null = todos os alunos
  kind          text not null default 'aviso' check (kind in ('aviso', 'planejamento')),
  title         text not null check (char_length(title) between 3 and 80),
  body          text not null check (char_length(body) between 5 and 600),
  published_at  timestamptz not null default now()
);
create index on public.announcements (mentor_id, published_at desc);

create table public.announcement_reads (
  announcement_id  uuid not null references public.announcements (id) on delete cascade,
  student_id       uuid not null references public.profiles (id) on delete cascade,
  read_at          timestamptz not null default now(),
  primary key (announcement_id, student_id)
);

-- =====================================================================
-- REGRAS DE SEGURANÇA (RLS)
-- =====================================================================
alter table public.profiles             enable row level security;
alter table public.mentor_settings      enable row level security;
alter table public.invites              enable row level security;
alter table public.exams                enable row level security;
alter table public.exam_stages          enable row level security;
alter table public.student_tracks       enable row level security;
alter table public.week_plans           enable row level security;
alter table public.weekly_goals         enable row level security;
alter table public.goal_logs            enable row level security;
alter table public.checkins             enable row level security;
alter table public.materials            enable row level security;
alter table public.material_assignments enable row level security;
alter table public.announcements        enable row level security;
alter table public.announcement_reads   enable row level security;

-- Perfis: você mesmo, seus alunos (se mentor) e seu mentor (se aluno).
create policy "perfis: ver" on public.profiles for select to authenticated
  using (id = auth.uid() or mentor_id = auth.uid() or id = public.my_mentor_id());
-- Só o nome pode ser alterado pelo próprio usuário (ver permissões de coluna abaixo).
create policy "perfis: editar o próprio" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Ajustes do mentor: o mentor gerencia os dele; o aluno lê os do seu mentor (marca).
create policy "ajustes: mentor gerencia" on public.mentor_settings for all to authenticated
  using (mentor_id = auth.uid() and public.my_role() = 'mentor')
  with check (mentor_id = auth.uid() and public.my_role() = 'mentor');
create policy "ajustes: aluno lê do seu mentor" on public.mentor_settings for select to authenticated
  using (mentor_id = public.my_mentor_id());

-- Convites: só o mentor dono vê e cria (aceitar é pela função accept_invite).
create policy "convites: mentor gerencia" on public.invites for all to authenticated
  using (mentor_id = auth.uid() and public.my_role() = 'mentor')
  with check (mentor_id = auth.uid() and public.my_role() = 'mentor');

-- Vestibulares: todos que estão logados leem; ninguém altera pelo app
-- (o Paulo edita pelo painel do Supabase, que ignora estas regras).
create policy "vestibulares: ler" on public.exams for select to authenticated using (true);
create policy "datas: ler" on public.exam_stages for select to authenticated using (true);

-- Trilha: o aluno gerencia a própria; o mentor lê e muda (fase) dos seus alunos.
create policy "trilha: aluno" on public.student_tracks for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "trilha: mentor lê" on public.student_tracks for select to authenticated
  using (public.is_my_student(student_id));
create policy "trilha: mentor muda fase" on public.student_tracks for update to authenticated
  using (public.is_my_student(student_id)) with check (public.is_my_student(student_id));

-- Semanas: o mentor gerencia as dos seus alunos; o aluno lê só as publicadas.
create policy "semanas: mentor" on public.week_plans for all to authenticated
  using (public.is_my_student(student_id)) with check (public.is_my_student(student_id));
create policy "semanas: aluno lê publicadas" on public.week_plans for select to authenticated
  using (student_id = auth.uid() and published_at is not null);

-- Metas: o mentor gerencia; o aluno lê as de semanas publicadas.
create policy "metas: mentor" on public.weekly_goals for all to authenticated
  using (public.is_my_student(student_id)) with check (public.is_my_student(student_id));
create policy "metas: aluno lê publicadas" on public.weekly_goals for select to authenticated
  using (
    student_id = auth.uid()
    and exists (select 1 from public.week_plans w
                where w.student_id = weekly_goals.student_id and w.week_start = weekly_goals.week_start
                  and w.published_at is not null)
  );

-- Registros: o aluno gerencia os próprios; o mentor lê os dos seus alunos.
create policy "registros: aluno" on public.goal_logs for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "registros: mentor lê" on public.goal_logs for select to authenticated
  using (public.is_my_student(student_id));

-- Check-ins: o aluno gerencia os próprios; o mentor lê os dos seus alunos.
create policy "check-ins: aluno" on public.checkins for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "check-ins: mentor lê" on public.checkins for select to authenticated
  using (public.is_my_student(student_id));

-- Funções de apoio para materiais (evitam que as regras de materials e
-- material_assignments consultem uma à outra em círculo).
create or replace function public.material_is_mine(material uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.materials where id = material and mentor_id = auth.uid())
$$;
create or replace function public.material_sent_to_me(material uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.material_assignments where material_id = material and student_id = auth.uid())
$$;

-- Materiais: o mentor gerencia os dele; o aluno lê os que recebeu.
create policy "materiais: mentor" on public.materials for all to authenticated
  using (mentor_id = auth.uid() and public.my_role() = 'mentor')
  with check (mentor_id = auth.uid() and public.my_role() = 'mentor');
create policy "materiais: aluno lê recebidos" on public.materials for select to authenticated
  using (public.material_sent_to_me(id));

-- Envios: o mentor envia para os SEUS alunos e só de materiais DELE.
create policy "envios: mentor" on public.material_assignments for all to authenticated
  using (public.is_my_student(student_id))
  with check (public.is_my_student(student_id) and public.material_is_mine(material_id));
create policy "envios: aluno lê" on public.material_assignments for select to authenticated
  using (student_id = auth.uid());
create policy "envios: aluno muda status" on public.material_assignments for update to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());

-- Avisos: o mentor gerencia os dele (para todos ou para um aluno DELE);
-- o aluno lê os do seu mentor que são para todos ou para ele.
create policy "avisos: mentor" on public.announcements for all to authenticated
  using (mentor_id = auth.uid() and public.my_role() = 'mentor')
  with check (
    mentor_id = auth.uid() and public.my_role() = 'mentor'
    and (student_id is null or public.is_my_student(student_id))
  );
create policy "avisos: aluno lê" on public.announcements for select to authenticated
  using (mentor_id = public.my_mentor_id() and (student_id is null or student_id = auth.uid()));

-- Leituras: o aluno marca as próprias.
create policy "leituras: aluno" on public.announcement_reads for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());

-- Permissões básicas para usuários logados (as regras acima filtram as linhas).
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;
revoke insert, delete on public.profiles from authenticated;
revoke insert, update, delete on public.exams, public.exam_stages from authenticated;
grant execute on function public.accept_invite(text) to authenticated;
-- Visitantes sem login não acessam nada.
revoke all on all tables in schema public from anon;
