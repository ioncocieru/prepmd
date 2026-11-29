-- 1) user_exams acceptă noile chei
alter table public.user_exams drop constraint if exists user_exams_exam_key_check;
alter table public.user_exams add constraint user_exams_exam_key_check
 check (exam_key in ('python','pythonNextGen','databases','deviceConfig','deviceConfig10','deviceConfig11','networking','html5'));
-- 2) (făcut deja) catalog + nume
update public.prep_catalog set name='Device Configuration and Management · Windows 10' where exam_key='deviceConfig10';
update public.prep_catalog set name='Device Configuration and Management · Windows 11' where exam_key='deviceConfig11';
-- 3) funcția prep_admin_new_sale_currency: limita cardinality(p_exam_keys)>6 se schimbă în >10 (vezi mesajul cu funcția completă)
