-- =====================================================================
-- Expectrum · tira a UFRJ da lista de vestibulares (rodar depois do 0004)
--
-- A UFRJ não tem vestibular próprio: o ingresso é pelo ENEM (Sisu).
-- Alunos que tinham marcado a UFRJ continuam na trilha:
--   - a UFRJ sai da lista de provas deles;
--   - se ela era o foco (ou a única prova), o foco passa a ser o ENEM.
-- Nenhum aluno é apagado. Pode rodar mais de uma vez sem problema.
-- =====================================================================
update public.student_tracks
set exam_ids = case
      when 'enem' = any (array_remove(exam_ids, 'ufrj')) then array_remove(exam_ids, 'ufrj')
      else array_remove(exam_ids, 'ufrj') || array['enem']
    end,
    focus_exam_id = case when focus_exam_id = 'ufrj' then 'enem' else focus_exam_id end
where 'ufrj' = any (exam_ids);

delete from public.exam_stages where exam_id = 'ufrj';
delete from public.exams where id = 'ufrj';
