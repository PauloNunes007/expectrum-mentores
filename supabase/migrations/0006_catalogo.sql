-- =====================================================================
-- Expectrum · catálogo de matérias e assuntos (rodar depois do 0005)
--
-- Por que existe: para analisar o desempenho por assunto, todo mundo
-- precisa usar os MESMOS nomes ("Química → Equilíbrio químico"), e não
-- texto livre. Este arquivo cria:
--   - subjects: matérias;  topics: assuntos de cada matéria;
--   - um CATÁLOGO-BASE do ENEM e dos vestibulares (mentor_id vazio),
--     igual para todos os mentores;
--   - itens próprios de cada mentor (mentor_id = id do mentor);
--   - catalog_hidden: o mentor esconde itens do catálogo-base que não usa.
-- As metas da semana ganham ligação OPCIONAL com o catálogo; as metas
-- antigas continuam funcionando com o texto que já tinham.
-- Nada é apagado. Pode rodar mais de uma vez sem duplicar o catálogo.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tabelas
-- ---------------------------------------------------------------------
create table if not exists public.subjects (
  id           uuid primary key default gen_random_uuid(),
  -- vazio = catálogo-base (criado por este arquivo); preenchido = do mentor
  mentor_id    uuid references public.profiles (id) on delete cascade,
  name         text not null check (char_length(name) between 2 and 40),
  area         text not null default 'outra'
               check (area in ('linguagens', 'matematica', 'natureza', 'humanas', 'redacao', 'outra')),
  position     smallint not null default 0,
  archived_at  timestamptz,
  created_at   timestamptz not null default now()
);
create unique index if not exists subjects_nome_unico
  on public.subjects (coalesce(mentor_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));

create table if not exists public.topics (
  id           uuid primary key default gen_random_uuid(),
  subject_id   uuid not null references public.subjects (id) on delete cascade,
  mentor_id    uuid references public.profiles (id) on delete cascade,
  name         text not null check (char_length(name) between 2 and 60),  -- igual ao limite do tema das metas
  position     smallint not null default 0,
  archived_at  timestamptz,
  created_at   timestamptz not null default now()
);
create unique index if not exists topics_nome_unico
  on public.topics (subject_id, coalesce(mentor_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));
create index if not exists topics_materia on public.topics (subject_id);

create table if not exists public.catalog_hidden (
  mentor_id   uuid not null references public.profiles (id) on delete cascade,
  subject_id  uuid references public.subjects (id) on delete cascade,
  topic_id    uuid references public.topics (id) on delete cascade,
  hidden_at   timestamptz not null default now(),
  check ((subject_id is null) <> (topic_id is null))
);
create unique index if not exists catalog_hidden_unico
  on public.catalog_hidden (mentor_id, coalesce(subject_id, topic_id));

-- Metas da semana: ligação opcional com o catálogo
alter table public.weekly_goals add column if not exists subject_id uuid references public.subjects (id) on delete set null;
alter table public.weekly_goals add column if not exists topic_id uuid references public.topics (id) on delete set null;

-- ---------------------------------------------------------------------
-- 2. Regras de segurança
-- ---------------------------------------------------------------------
alter table public.subjects       enable row level security;
alter table public.topics         enable row level security;
alter table public.catalog_hidden enable row level security;

-- Quem pode ver um item: catálogo-base (todos), o próprio mentor e os alunos dele.
create or replace function public.catalog_visible(owner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select owner is null or owner = auth.uid() or owner = public.my_mentor_id()
$$;

drop policy if exists "materias: ver" on public.subjects;
create policy "materias: ver" on public.subjects for select to authenticated
  using (public.catalog_visible(mentor_id));
drop policy if exists "materias: mentor cria as suas" on public.subjects;
create policy "materias: mentor cria as suas" on public.subjects for insert to authenticated
  with check (mentor_id = auth.uid() and public.my_role() = 'mentor');
drop policy if exists "materias: mentor altera as suas" on public.subjects;
create policy "materias: mentor altera as suas" on public.subjects for update to authenticated
  using (mentor_id = auth.uid()) with check (mentor_id = auth.uid());
drop policy if exists "materias: mentor apaga as suas" on public.subjects;
create policy "materias: mentor apaga as suas" on public.subjects for delete to authenticated
  using (mentor_id = auth.uid());

drop policy if exists "assuntos: ver" on public.topics;
create policy "assuntos: ver" on public.topics for select to authenticated
  using (public.catalog_visible(mentor_id));
-- O mentor cria assuntos dentro de matérias do catálogo-base ou dele mesmo.
drop policy if exists "assuntos: mentor cria os seus" on public.topics;
create policy "assuntos: mentor cria os seus" on public.topics for insert to authenticated
  with check (
    mentor_id = auth.uid() and public.my_role() = 'mentor'
    and exists (select 1 from public.subjects s where s.id = subject_id and (s.mentor_id is null or s.mentor_id = auth.uid()))
  );
drop policy if exists "assuntos: mentor altera os seus" on public.topics;
create policy "assuntos: mentor altera os seus" on public.topics for update to authenticated
  using (mentor_id = auth.uid())
  with check (
    mentor_id = auth.uid()
    and exists (select 1 from public.subjects s where s.id = subject_id and (s.mentor_id is null or s.mentor_id = auth.uid()))
  );
drop policy if exists "assuntos: mentor apaga os seus" on public.topics;
create policy "assuntos: mentor apaga os seus" on public.topics for delete to authenticated
  using (mentor_id = auth.uid());

drop policy if exists "ocultos: mentor gerencia" on public.catalog_hidden;
create policy "ocultos: mentor gerencia" on public.catalog_hidden for all to authenticated
  using (mentor_id = auth.uid())
  with check (mentor_id = auth.uid() and public.my_role() = 'mentor');

-- Metas: a matéria e o assunto ligados precisam estar visíveis para o mentor.
create or replace function public.guard_goal_catalog() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.subject_id is not null and not exists (
    select 1 from public.subjects s where s.id = new.subject_id
      and (s.mentor_id is null or s.mentor_id = (select mentor_id from public.profiles where id = new.student_id))
  ) then
    raise exception 'Matéria fora do catálogo deste mentor.';
  end if;
  if new.topic_id is not null and not exists (
    select 1 from public.topics t where t.id = new.topic_id
      and (new.subject_id is null or t.subject_id = new.subject_id)
      and (t.mentor_id is null or t.mentor_id = (select mentor_id from public.profiles where id = new.student_id))
  ) then
    raise exception 'Assunto fora do catálogo deste mentor (ou de outra matéria).';
  end if;
  return new;
end $$;
drop trigger if exists guard_goal_catalog on public.weekly_goals;
create trigger guard_goal_catalog before insert or update of subject_id, topic_id on public.weekly_goals
  for each row execute function public.guard_goal_catalog();

grant select, insert, update, delete on public.subjects, public.topics, public.catalog_hidden to authenticated;
revoke all on public.subjects, public.topics, public.catalog_hidden from anon;

-- ---------------------------------------------------------------------
-- 3. Catálogo-base (matérias e principais assuntos do ENEM e vestibulares)
--    É uma lista de NOMES para organizar o estudo, não dados de aluno.
--    O mentor pode esconder o que não usa e criar os próprios itens.
-- ---------------------------------------------------------------------
do $$
declare
  catalogo jsonb := $json$[
    ["Matemática", "matematica", ["Razão, proporção e regra de três", "Porcentagem e matemática financeira", "Escalas e unidades de medida", "Leitura de gráficos e tabelas", "Equações e inequações", "Funções (afim e quadrática)", "Função exponencial e logaritmo", "Progressões (PA e PG)", "Trigonometria", "Geometria plana", "Geometria espacial", "Geometria analítica", "Análise combinatória", "Probabilidade", "Estatística", "Matrizes, determinantes e sistemas", "Números complexos", "Polinômios"]],
    ["Física", "natureza", ["Cinemática", "Leis de Newton (dinâmica)", "Trabalho, energia e potência", "Impulso e quantidade de movimento", "Gravitação", "Estática", "Hidrostática", "Termologia e calorimetria", "Termodinâmica", "Óptica geométrica", "Ondulatória e acústica", "Eletrostática", "Eletrodinâmica (circuitos)", "Magnetismo e eletromagnetismo", "Física moderna"]],
    ["Química", "natureza", ["Atomística e tabela periódica", "Ligações químicas", "Funções inorgânicas", "Reações químicas e balanceamento", "Estequiometria", "Soluções", "Propriedades coligativas", "Termoquímica", "Cinética química", "Equilíbrio químico", "Equilíbrio iônico (pH e pOH)", "Eletroquímica", "Radioatividade", "Funções orgânicas", "Isomeria", "Reações orgânicas", "Polímeros", "Química ambiental"]],
    ["Biologia", "natureza", ["Citologia", "Bioquímica", "Metabolismo energético", "Genética", "Evolução", "Ecologia", "Fisiologia humana", "Botânica", "Zoologia", "Microbiologia e doenças", "Embriologia e histologia", "Biotecnologia"]],
    ["Português", "linguagens", ["Interpretação de texto", "Gêneros textuais", "Funções da linguagem", "Variação linguística", "Figuras de linguagem", "Morfologia (classes de palavras)", "Sintaxe", "Concordância e regência", "Crase", "Pontuação", "Semântica, coesão e coerência"]],
    ["Literatura", "linguagens", ["Do Trovadorismo ao Arcadismo", "Romantismo", "Realismo e Naturalismo", "Parnasianismo e Simbolismo", "Pré-Modernismo", "Modernismo", "Literatura contemporânea", "Obras de leitura obrigatória"]],
    ["Inglês", "linguagens", ["Interpretação de texto", "Vocabulário e falsos cognatos", "Gramática em contexto"]],
    ["Espanhol", "linguagens", ["Interpretação de texto", "Vocabulário e falsos cognatos", "Gramática em contexto"]],
    ["Artes", "linguagens", ["História da arte", "Arte brasileira", "Linguagens artísticas (música, teatro e dança)"]],
    ["Redação", "redacao", ["Competência 1: norma padrão", "Competência 2: tema, tipo textual e repertório", "Competência 3: argumentação", "Competência 4: coesão", "Competência 5: proposta de intervenção"]],
    ["História", "humanas", ["Antiguidade", "Idade Média", "Idade Moderna", "Revoluções Industrial e Francesa", "Brasil Colônia", "Brasil Império", "Primeira República", "Era Vargas", "Ditadura militar", "Redemocratização e Brasil contemporâneo", "Guerras mundiais", "Guerra Fria", "História da África e cultura afro-brasileira", "Povos indígenas"]],
    ["Geografia", "humanas", ["Cartografia", "Geologia e relevo", "Clima", "Hidrografia", "Biomas e vegetação", "Questões ambientais", "População e demografia", "Urbanização", "Espaço agrário", "Indústria e energia", "Globalização e geopolítica", "Geografia do Brasil"]],
    ["Filosofia", "humanas", ["Filosofia antiga", "Filosofia medieval", "Filosofia moderna", "Ética e política", "Filosofia contemporânea"]],
    ["Sociologia", "humanas", ["Clássicos da sociologia", "Cultura e identidade", "Trabalho e sociedade", "Movimentos sociais e cidadania", "Estado, poder e democracia", "Desigualdade e estratificação"]]
  ]$json$;
  m jsonb;
  s_id uuid;
  i int := 0;
  j int;
begin
  for m in select * from jsonb_array_elements(catalogo) loop
    i := i + 1;
    select id into s_id from public.subjects where mentor_id is null and lower(name) = lower(m ->> 0);
    if s_id is null then
      insert into public.subjects (name, area, position) values (m ->> 0, m ->> 1, i) returning id into s_id;
    end if;
    for j in 0 .. jsonb_array_length(m -> 2) - 1 loop
      insert into public.topics (subject_id, name, position)
      select s_id, m -> 2 ->> j, j + 1
      where not exists (
        select 1 from public.topics t where t.subject_id = s_id and t.mentor_id is null and lower(t.name) = lower(m -> 2 ->> j)
      );
    end loop;
  end loop;
end $$;
