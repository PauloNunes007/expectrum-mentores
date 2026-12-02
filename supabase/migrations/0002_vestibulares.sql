-- =====================================================================
-- Expectrum · lista de vestibulares (somente os NOMES).
--
-- As DATAS não estão aqui de propósito: elas devem ser cadastradas a
-- partir dos editais oficiais, no painel do Supabase:
--   Table Editor → exam_stages → Insert row
--   (exam_id, stage, exam_date, year, source_url = link do edital)
-- =====================================================================
insert into public.exams (id, name, full_name) values
  ('enem',    'ENEM',    'Exame Nacional do Ensino Médio'),
  ('fuvest',  'Fuvest',  'Fuvest (USP)'),
  ('unicamp', 'Unicamp', 'Vestibular Unicamp'),
  ('unesp',   'Unesp',   'Vestibular Unesp'),
  ('uerj',    'UERJ',    'Vestibular UERJ'),
  ('ufrj',    'UFRJ',    'Seleção UFRJ')
on conflict (id) do nothing;
