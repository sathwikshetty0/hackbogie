begin;
alter table public.applications alter column status set default 'Waitlisted';
-- Only the migration owner can disable this trigger. The table lock lasts until commit.
alter table public.applications disable trigger guard_entry;
update public.applications set status='Waitlisted' where status='Application Submitted';
alter table public.applications enable trigger guard_entry;
alter policy edit on public.applications
 using(public.is_admin() or (owner=auth.uid() and status='Waitlisted'))
 with check(public.is_admin() or (owner=auth.uid() and status='Waitlisted'));
commit;
