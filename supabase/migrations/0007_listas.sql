-- =====================================================================
-- Expectrum · listas inteligentes (rodar depois do 0006)
--
-- O mentor monta listas de questões (com ou sem enunciado: a "lista só
-- com gabarito" serve para livros e apostilas), cadastra o gabarito e
-- atribui a lista aos alunos. O aluno envia as respostas e o BANCO
-- corrige (função submit_attempt), para que:
--   - o aluno nunca leia o gabarito antes de enviar;
--   - ninguém consiga marcar uma resposta errada como certa;
--   - cada tentativa fique guardada, sem apagar as anteriores.
-- Cada resposta guarda o gabarito do momento da correção. Se o mentor
-- corrigir um gabarito depois, a recorreção fica registrada.
--
-- Tabelas: questions, answer_keys, answer_key_log, exercise_lists,
-- list_questions, list_assignments, attempts, question_responses.
-- Nada existente é apagado.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Banco de questões do mentor
-- ---------------------------------------------------------------------
create table if not exists public.questions (
  id             uuid primary key default gen_random_uuid(),
  mentor_id      uuid not null references public.profiles (id) on delete cascade,
  subject_id     uuid references public.subjects (id) on delete set null,
  topic_id       uuid references public.topics (id) on delete set null,
  -- multipla: alternativas A, B, C... (2 a 5); certo_errado: itens C ou E (estilo UnB)
  kind           text not null default 'multipla' check (kind in ('multipla', 'certo_errado')),
  alt_count      smallint not null default 5 check (alt_count between 2 and 5),
  -- Enunciado em texto (aceita fórmulas entre $...$). Vazio = questão só com gabarito.
  statement      text check (statement is null or char_length(statement) <= 6000),
  -- Alternativas: [{"letter":"A","text":"...","image":"caminho opcional"}]
  alternatives   jsonb check (alternatives is null or jsonb_typeof(alternatives) = 'array'),
  image_paths    text[] not null default '{}',
  difficulty     smallint check (difficulty between 1 and 3),        -- 1 fácil, 2 média, 3 difícil
  source         text check (source is null or char_length(source) <= 80),  -- ex.: "Fuvest 2023"
  -- Observação/instrução da questão. ATENÇÃO: o aluno que recebe a lista também lê este campo.
  notes          text check (notes is null or char_length(notes) <= 1000),
  origin         text not null default 'manual' check (origin in ('manual', 'importada', 'gabarito')),
  -- Importadas começam "a conferir"; só entram em listas depois de conferidas.
  review_status  text not null default 'conferida' check (review_status in ('a_conferir', 'conferida')),
  archived_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists questions_mentor on public.questions (mentor_id);
create index if not exists questions_topic on public.questions (topic_id);

-- Gabarito separado: o aluno NÃO tem nenhum acesso a esta tabela.
create table if not exists public.answer_keys (
  question_id  uuid primary key references public.questions (id) on delete cascade,
  mentor_id    uuid not null references public.profiles (id) on delete cascade,
  answer       text check (answer is null or answer ~ '^[A-E]$'),    -- certo_errado usa C ou E
  annulled     boolean not null default false,                       -- questão anulada: não conta
  check (annulled or answer is not null),                            -- sem letra, só se anulada
  explanation  text check (explanation is null or char_length(explanation) <= 4000),
  updated_at   timestamptz not null default now()
);

-- Histórico de mudanças de gabarito (para recorreção transparente).
create table if not exists public.answer_key_log (
  id           bigint generated always as identity primary key,
  question_id  uuid not null references public.questions (id) on delete cascade,
  mentor_id    uuid not null,
  old_answer   text,
  new_answer   text,
  old_annulled boolean,
  new_annulled boolean,
  changed_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. Listas e atribuições
-- ---------------------------------------------------------------------
create table if not exists public.exercise_lists (
  id                  uuid primary key default gen_random_uuid(),
  mentor_id           uuid not null references public.profiles (id) on delete cascade,
  title               text not null check (char_length(title) between 3 and 80),
  subject_id          uuid references public.subjects (id) on delete set null,
  topic_id            uuid references public.topics (id) on delete set null,
  instructions        text not null default '' check (char_length(instructions) <= 1000),
  -- De onde vêm as questões quando a lista é "só gabarito": PDF/link da biblioteca e/ou texto livre
  source_material_id  uuid references public.materials (id) on delete set null,
  source_note         text check (source_note is null or char_length(source_note) <= 160),
  archived_at         timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists exercise_lists_mentor on public.exercise_lists (mentor_id);

create table if not exists public.list_questions (
  list_id      uuid not null references public.exercise_lists (id) on delete cascade,
  question_id  uuid not null references public.questions (id) on delete restrict,
  position     smallint not null check (position between 1 and 200),
  label        text not null check (char_length(label) between 1 and 8),  -- número mostrado (ex.: "12")
  primary key (list_id, question_id),
  unique (list_id, position)
);

create table if not exists public.list_assignments (
  id                   uuid primary key default gen_random_uuid(),
  list_id              uuid not null references public.exercise_lists (id) on delete restrict,
  student_id           uuid not null references public.profiles (id) on delete cascade,
  mentor_id            uuid not null references public.profiles (id) on delete cascade,
  assigned_at          timestamptz not null default now(),
  due_on               date,
  max_attempts         smallint not null default 1 check (max_attempts between 1 and 5),
  -- Quando o aluno vê o resultado e o gabarito
  results_visibility   text not null default 'apos_envio' check (results_visibility in ('apos_envio', 'apos_prazo', 'nunca')),
  purpose              text not null default 'regular' check (purpose in ('regular', 'diagnostica', 'reforco', 'reavaliacao')),
  -- Meta da semana ligada: enviar a lista conclui a meta
  goal_id              uuid references public.weekly_goals (id) on delete set null,
  note                 text check (note is null or char_length(note) <= 400),
  canceled_at          timestamptz
);
create unique index if not exists list_assignments_ativa
  on public.list_assignments (list_id, student_id) where canceled_at is null;
create index if not exists list_assignments_student on public.list_assignments (student_id);

-- ---------------------------------------------------------------------
-- 3. Tentativas e respostas (criadas SÓ pela função submit_attempt)
-- ---------------------------------------------------------------------
create table if not exists public.attempts (
  id             uuid primary key default gen_random_uuid(),
  assignment_id  uuid not null references public.list_assignments (id) on delete cascade,
  student_id     uuid not null references public.profiles (id) on delete cascade,
  number         smallint not null check (number between 1 and 5),
  -- rapido: o aluno diz quais errou (corrigiu no papel); completo: informa a alternativa de cada questão
  mode           text not null check (mode in ('rapido', 'completo')),
  minutes        smallint check (minutes between 1 and 600),
  submitted_at   timestamptz not null default now(),
  unique (assignment_id, number)
);
create index if not exists attempts_student on public.attempts (student_id, submitted_at);

create table if not exists public.question_responses (
  attempt_id      uuid not null references public.attempts (id) on delete cascade,
  question_id     uuid not null references public.questions (id) on delete restrict,
  student_id      uuid not null references public.profiles (id) on delete cascade,
  label           text not null,                 -- número da questão na lista, no momento do envio
  chosen          text check (chosen ~ '^[A-E]$'),
  -- certa / errada / em_branco são SEMPRE separadas; sem_gabarito e anulada não contam como erro
  status          text not null check (status in ('certa', 'errada', 'em_branco', 'sem_gabarito', 'anulada')),
  key_snapshot    text,                          -- gabarito usado na correção
  recorrected_at  timestamptz,
  -- Revisão do aluno (opcional, preenchida depois do envio)
  confidence      smallint check (confidence between 1 and 4),  -- 1 muito baixa … 4 alta
  error_reason    text check (error_reason in ('nao_sabia', 'interpretacao', 'calculo', 'conceitos', 'atencao', 'tempo', 'duvida_alternativas', 'outro')),
  note            text check (note is null or char_length(note) <= 500),
  help_requested  boolean not null default false,
  reviewed_at     timestamptz,
  primary key (attempt_id, question_id)
);
create index if not exists responses_student on public.question_responses (student_id);
create index if not exists responses_question on public.question_responses (question_id);

-- ---------------------------------------------------------------------
-- 4. Funções de apoio às regras
-- ---------------------------------------------------------------------
create or replace function public.list_is_mine(list uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.exercise_lists where id = list and mentor_id = auth.uid())
$$;

-- O aluno conectado recebeu (e não teve cancelada) uma lista com esta questão?
create or replace function public.question_assigned_to_me(question uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.list_questions lq
    join public.list_assignments a on a.list_id = lq.list_id
    where lq.question_id = question and a.student_id = auth.uid() and a.canceled_at is null
  )
$$;

create or replace function public.list_assigned_to_me(list uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.list_assignments a where a.list_id = list and a.student_id = auth.uid() and a.canceled_at is null)
$$;

-- O aluno já pode ver o resultado desta tentativa?
create or replace function public.attempt_result_visible(attempt uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case a.results_visibility
      when 'apos_envio' then true
      when 'apos_prazo' then a.due_on is null or a.due_on < current_date
      else false end
    from public.attempts t join public.list_assignments a on a.id = t.assignment_id
    where t.id = attempt
  ), false)
$$;

-- ---------------------------------------------------------------------
-- 5. Proteções de integridade
-- ---------------------------------------------------------------------
-- Catálogo das questões e listas precisa ser visível ao mentor dono.
create or replace function public.guard_owner_catalog() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.subject_id is not null and not exists (
    select 1 from public.subjects s where s.id = new.subject_id and (s.mentor_id is null or s.mentor_id = new.mentor_id)
  ) then raise exception 'Matéria fora do seu catálogo.'; end if;
  if new.topic_id is not null and not exists (
    select 1 from public.topics t where t.id = new.topic_id
      and (new.subject_id is null or t.subject_id = new.subject_id)
      and (t.mentor_id is null or t.mentor_id = new.mentor_id)
  ) then raise exception 'Assunto fora do seu catálogo (ou de outra matéria).'; end if;
  if tg_op = 'UPDATE' then new.updated_at := now(); end if;
  return new;
end $$;
drop trigger if exists guard_question_catalog on public.questions;
create trigger guard_question_catalog before insert or update on public.questions
  for each row execute function public.guard_owner_catalog();
drop trigger if exists guard_list_catalog on public.exercise_lists;
create trigger guard_list_catalog before insert or update on public.exercise_lists
  for each row execute function public.guard_owner_catalog();

-- Questão já respondida não muda de tipo nem de número de alternativas.
create or replace function public.guard_question_shape() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.kind, new.alt_count) is distinct from (old.kind, old.alt_count)
     and exists (select 1 from public.question_responses where question_id = old.id) then
    raise exception 'Esta questão já foi respondida. Não dá para mudar o tipo nem o número de alternativas; crie uma questão nova.';
  end if;
  return new;
end $$;
drop trigger if exists guard_question_shape on public.questions;
create trigger guard_question_shape before update on public.questions
  for each row execute function public.guard_question_shape();

-- Gabarito: do mesmo mentor da questão, letra válida para o tipo; mudanças ficam no histórico.
create or replace function public.guard_answer_key() returns trigger
language plpgsql security definer set search_path = public as $$
declare q record;
begin
  select * into q from public.questions where id = new.question_id;
  if q.mentor_id is distinct from new.mentor_id then raise exception 'Gabarito de questão de outro mentor.'; end if;
  if new.answer is null then
    null; -- anulada sem letra
  elsif q.kind = 'certo_errado' and new.answer not in ('C', 'E') then
    raise exception 'Nos itens de certo ou errado, o gabarito é C ou E.';
  end if;
  if q.kind = 'multipla' and ascii(new.answer) - 64 > q.alt_count then
    raise exception 'O gabarito precisa ser uma das % alternativas.', q.alt_count;
  end if;
  new.updated_at := now();
  if tg_op = 'UPDATE' and (new.answer, new.annulled) is distinct from (old.answer, old.annulled) then
    insert into public.answer_key_log (question_id, mentor_id, old_answer, new_answer, old_annulled, new_annulled)
    values (new.question_id, new.mentor_id, old.answer, new.answer, old.annulled, new.annulled);
  end if;
  return new;
end $$;
drop trigger if exists guard_answer_key on public.answer_keys;
create trigger guard_answer_key before insert or update on public.answer_keys
  for each row execute function public.guard_answer_key();

-- Lista já respondida não troca de questões (o histórico ficaria sem sentido).
create or replace function public.guard_list_questions() returns trigger
language plpgsql security definer set search_path = public as $$
declare l uuid := coalesce(new.list_id, old.list_id);
begin
  if exists (
    select 1 from public.attempts t join public.list_assignments a on a.id = t.assignment_id where a.list_id = l
  ) then
    raise exception 'Esta lista já foi respondida por algum aluno. Para mudar as questões, duplique a lista.';
  end if;
  if tg_op <> 'DELETE' and not exists (
    select 1 from public.questions q join public.exercise_lists x on x.id = new.list_id
    where q.id = new.question_id and q.mentor_id = x.mentor_id and q.review_status = 'conferida'
  ) then
    raise exception 'A questão precisa ser sua e estar conferida para entrar na lista.';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists guard_list_questions on public.list_questions;
create trigger guard_list_questions before insert or update or delete on public.list_questions
  for each row execute function public.guard_list_questions();

-- Atribuição: lista do mentor, aluno do mentor, meta (se houver) do mesmo aluno.
create or replace function public.guard_list_assignment() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.exercise_lists where id = new.list_id and mentor_id = new.mentor_id) then
    raise exception 'Lista não encontrada.';
  end if;
  if not exists (select 1 from public.profiles where id = new.student_id and role = 'aluno' and mentor_id = new.mentor_id) then
    raise exception 'Este aluno não é seu.';
  end if;
  if new.goal_id is not null and not exists (select 1 from public.weekly_goals where id = new.goal_id and student_id = new.student_id) then
    raise exception 'A meta escolhida não é deste aluno.';
  end if;
  if tg_op = 'UPDATE' and (new.list_id, new.student_id) is distinct from (old.list_id, old.student_id) then
    raise exception 'Não dá para trocar a lista ou o aluno de uma atribuição. Cancele e atribua de novo.';
  end if;
  return new;
end $$;
drop trigger if exists guard_list_assignment on public.list_assignments;
create trigger guard_list_assignment before insert or update on public.list_assignments
  for each row execute function public.guard_list_assignment();

-- ---------------------------------------------------------------------
-- 6. Envio e correção (o coração do módulo)
--
-- submit_attempt(atribuição, modo, respostas, minutos)
--   modo 'completo': respostas = {"<question_id>": "A" | null}
--                    (null ou ausente = em branco)
--   modo 'rapido':   respostas = {"<question_id>": "errada" | "em_branco"}
--                    (questões não citadas = certas, pois o aluno corrigiu no papel)
-- Devolve o id da tentativa. Se a atribuição tem meta ligada, a meta fica feita.
-- ---------------------------------------------------------------------
create or replace function public.submit_attempt(p_assignment uuid, p_mode text, p_answers jsonb, p_minutes int default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  a        record;
  n        int;
  att      uuid;
  q        record;
  given    text;
  v_status text;
  v_chosen text;
  v_certas int := 0;
  v_feitas int := 0;
  k        text;
begin
  select * into a from public.list_assignments where id = p_assignment and student_id = auth.uid() and canceled_at is null;
  if not found then raise exception 'Atividade não encontrada.'; end if;
  if p_mode not in ('rapido', 'completo') then raise exception 'Modo de envio inválido.'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then raise exception 'Respostas em formato inválido.'; end if;
  if p_minutes is not null and (p_minutes < 1 or p_minutes > 600) then raise exception 'Informe o tempo entre 1 e 600 minutos.'; end if;

  -- Todas as chaves enviadas precisam ser questões desta lista.
  for k in select jsonb_object_keys(p_answers) loop
    if not exists (select 1 from public.list_questions where list_id = a.list_id and question_id::text = k) then
      raise exception 'Questão que não pertence a esta lista.';
    end if;
  end loop;

  -- Uma tentativa por vez (trava a atribuição) e respeita o limite.
  perform 1 from public.list_assignments where id = a.id for update;
  select count(*) into n from public.attempts where assignment_id = a.id;
  if n >= a.max_attempts then
    raise exception 'Você já usou todas as tentativas desta atividade (%).', a.max_attempts;
  end if;

  insert into public.attempts (assignment_id, student_id, number, mode, minutes)
  values (a.id, auth.uid(), n + 1, p_mode, p_minutes) returning id into att;

  for q in
    select lq.question_id, lq.label, qq.kind, qq.alt_count, ak.answer, coalesce(ak.annulled, false) as annulled
    from public.list_questions lq
    join public.questions qq on qq.id = lq.question_id
    left join public.answer_keys ak on ak.question_id = lq.question_id
    where lq.list_id = a.list_id
    order by lq.position
  loop
    given := p_answers ->> q.question_id::text;
    v_chosen := null;
    if p_mode = 'completo' then
      if given is not null then
        given := upper(trim(given));
        if q.kind = 'certo_errado' and given not in ('C', 'E') then raise exception 'Questão %: responda C ou E.', q.label; end if;
        if q.kind = 'multipla' and (given !~ '^[A-E]$' or ascii(given) - 64 > q.alt_count) then
          raise exception 'Questão %: alternativa inválida.', q.label;
        end if;
        v_chosen := given;
      end if;
      v_status := case
        when v_chosen is null then 'em_branco'
        when q.annulled then 'anulada'
        when q.answer is null then 'sem_gabarito'
        when v_chosen = q.answer then 'certa'
        else 'errada' end;
    else
      if given is not null and given not in ('errada', 'em_branco') then
        raise exception 'No modo rápido, marque cada questão como errada ou em branco.';
      end if;
      v_status := case
        when given = 'em_branco' then 'em_branco'
        when q.annulled then 'anulada'
        when given = 'errada' then 'errada'
        else 'certa' end;
    end if;
    if v_status in ('certa', 'errada') then v_feitas := v_feitas + 1; end if;
    if v_status = 'certa' then v_certas := v_certas + 1; end if;
    insert into public.question_responses (attempt_id, question_id, student_id, label, chosen, status, key_snapshot)
    values (att, q.question_id, auth.uid(), q.label, v_chosen, v_status, q.answer);
  end loop;

  -- Meta ligada: marca como feita com os números exatos da lista (só na 1ª tentativa).
  if a.goal_id is not null and n = 0 then
    insert into public.goal_logs (goal_id, student_id, done_on, minutes, questions, correct)
    select a.goal_id, auth.uid(), current_date, p_minutes, v_feitas, v_certas
    where exists (
      select 1 from public.weekly_goals g join public.week_plans w on w.student_id = g.student_id and w.week_start = g.week_start
      where g.id = a.goal_id and w.published_at is not null
    )
    on conflict (goal_id) do update set minutes = excluded.minutes, questions = excluded.questions, correct = excluded.correct;
  end if;

  return att;
end $$;

-- Recorrige as respostas de uma questão com o gabarito atual (modo completo).
-- No modo rápido o aluno corrigiu no papel; só a anulação muda o resultado.
-- Devolve quantas respostas mudaram de resultado (essas ficam marcadas com recorrected_at).
create or replace function public.recorrect_question(p_question uuid) returns int
language plpgsql security definer set search_path = public as $$
declare k record; n int;
begin
  if not exists (select 1 from public.questions where id = p_question and mentor_id = auth.uid()) then
    raise exception 'Questão não encontrada.';
  end if;
  select answer, annulled into k from public.answer_keys where question_id = p_question;

  with calc as (
    select r.attempt_id, r.status as old_status,
      case
        when r.status = 'em_branco' then 'em_branco'
        when coalesce(k.annulled, false) then 'anulada'
        when t.mode = 'rapido' then case when r.status = 'anulada' then 'certa' else r.status end
        when k.answer is null then 'sem_gabarito'
        when r.chosen = k.answer then 'certa'
        else 'errada' end as new_status
    from public.question_responses r join public.attempts t on t.id = r.attempt_id
    where r.question_id = p_question
  ), upd as (
    update public.question_responses r set
      recorrected_at = case when c.old_status <> c.new_status then now() else r.recorrected_at end,
      status = c.new_status,
      key_snapshot = k.answer
    from calc c
    where r.attempt_id = c.attempt_id and r.question_id = p_question
    returning 1
  )
  select count(*) filter (where old_status <> new_status) into n from calc;
  return n;
end $$;

-- ---------------------------------------------------------------------
-- 7. Regras de segurança
-- ---------------------------------------------------------------------
alter table public.questions          enable row level security;
alter table public.answer_keys        enable row level security;
alter table public.answer_key_log     enable row level security;
alter table public.exercise_lists     enable row level security;
alter table public.list_questions     enable row level security;
alter table public.list_assignments   enable row level security;
alter table public.attempts           enable row level security;
alter table public.question_responses enable row level security;

-- Questões: o mentor gerencia as dele; o aluno lê as das listas que recebeu (sem gabarito).
drop policy if exists "questoes: mentor" on public.questions;
create policy "questoes: mentor" on public.questions for all to authenticated
  using (mentor_id = auth.uid()) with check (mentor_id = auth.uid() and public.my_role() = 'mentor');
drop policy if exists "questoes: aluno lê as recebidas" on public.questions;
create policy "questoes: aluno lê as recebidas" on public.questions for select to authenticated
  using (public.question_assigned_to_me(id));

-- Gabarito e histórico: só o mentor dono.
drop policy if exists "gabaritos: mentor" on public.answer_keys;
create policy "gabaritos: mentor" on public.answer_keys for all to authenticated
  using (mentor_id = auth.uid()) with check (mentor_id = auth.uid() and public.my_role() = 'mentor');
drop policy if exists "historico de gabarito: mentor lê" on public.answer_key_log;
create policy "historico de gabarito: mentor lê" on public.answer_key_log for select to authenticated
  using (mentor_id = auth.uid());

-- Listas
drop policy if exists "listas: mentor" on public.exercise_lists;
create policy "listas: mentor" on public.exercise_lists for all to authenticated
  using (mentor_id = auth.uid()) with check (mentor_id = auth.uid() and public.my_role() = 'mentor');
drop policy if exists "listas: aluno lê as recebidas" on public.exercise_lists;
create policy "listas: aluno lê as recebidas" on public.exercise_lists for select to authenticated
  using (public.list_assigned_to_me(id));

drop policy if exists "questoes da lista: mentor" on public.list_questions;
create policy "questoes da lista: mentor" on public.list_questions for all to authenticated
  using (public.list_is_mine(list_id)) with check (public.list_is_mine(list_id));
drop policy if exists "questoes da lista: aluno lê" on public.list_questions;
create policy "questoes da lista: aluno lê" on public.list_questions for select to authenticated
  using (public.list_assigned_to_me(list_id));

-- Atribuições
drop policy if exists "atribuicoes: mentor" on public.list_assignments;
create policy "atribuicoes: mentor" on public.list_assignments for all to authenticated
  using (mentor_id = auth.uid())
  with check (mentor_id = auth.uid() and public.my_role() = 'mentor' and public.is_my_student(student_id));
drop policy if exists "atribuicoes: aluno lê as suas" on public.list_assignments;
create policy "atribuicoes: aluno lê as suas" on public.list_assignments for select to authenticated
  using (student_id = auth.uid() and canceled_at is null);

-- Tentativas: só leitura pelas regras; a criação é pela função submit_attempt.
drop policy if exists "tentativas: aluno lê as suas" on public.attempts;
create policy "tentativas: aluno lê as suas" on public.attempts for select to authenticated
  using (student_id = auth.uid());
drop policy if exists "tentativas: mentor lê" on public.attempts;
create policy "tentativas: mentor lê" on public.attempts for select to authenticated
  using (public.is_my_student(student_id));

-- Respostas: o aluno lê quando o resultado já pode ser visto; o mentor sempre.
drop policy if exists "respostas: aluno lê" on public.question_responses;
create policy "respostas: aluno lê" on public.question_responses for select to authenticated
  using (student_id = auth.uid() and public.attempt_result_visible(attempt_id));
drop policy if exists "respostas: aluno revisa" on public.question_responses;
create policy "respostas: aluno revisa" on public.question_responses for update to authenticated
  using (student_id = auth.uid() and public.attempt_result_visible(attempt_id))
  with check (student_id = auth.uid());
drop policy if exists "respostas: mentor lê" on public.question_responses;
create policy "respostas: mentor lê" on public.question_responses for select to authenticated
  using (public.is_my_student(student_id));

-- Permissões por coluna: o que cada um pode gravar diretamente.
grant select, insert, update, delete on public.questions, public.answer_keys, public.exercise_lists,
  public.list_questions, public.list_assignments to authenticated;
grant select on public.answer_key_log, public.attempts, public.question_responses to authenticated;
revoke insert, update, delete on public.attempts, public.answer_key_log from authenticated;
-- Atribuição não é apagada (levaria junto o histórico): o mentor cancela (canceled_at).
revoke delete on public.list_assignments from authenticated;
revoke insert, update, delete on public.question_responses from authenticated;
-- O aluno só preenche a própria revisão (nunca a resposta, o status ou o gabarito).
grant update (confidence, error_reason, note, help_requested, reviewed_at) on public.question_responses to authenticated;
revoke all on public.questions, public.answer_keys, public.answer_key_log, public.exercise_lists, public.list_questions,
  public.list_assignments, public.attempts, public.question_responses from anon;

revoke execute on function public.submit_attempt(uuid, text, jsonb, int) from public, anon;
grant execute on function public.submit_attempt(uuid, text, jsonb, int) to authenticated;
revoke execute on function public.recorrect_question(uuid) from public, anon;
grant execute on function public.recorrect_question(uuid) to authenticated;
