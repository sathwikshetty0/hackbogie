begin;
update storage.buckets set allowed_mime_types=array['application/pdf','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation']
where id='submissions';

-- Retain existing entries. New or edited submissions use the shorter form.
create or replace function public.valid_team(doc jsonb) returns boolean
language sql immutable set search_path='' as $$
 select coalesce(
 public.valid_fields(doc,array['team','track','problem','name','email'])
 and doc ?& array['members','demo','declaration','consent']
 and jsonb_typeof(doc->'members')='array'
 and jsonb_array_length(doc->'members') between 2 and 3
 and jsonb_typeof(doc->'demo')='string'
 and (doc->>'demo'='' or doc->>'demo' ~ '^https://[^[:space:]]+$')
 and (doc->>'problem'<>'OWN' or (public.valid_fields(doc,array['custom']) and length(trim(doc->>'custom')) between 10 and 1500))
 and not exists(select 1 from jsonb_array_elements(doc->'members') m where not public.valid_fields(m,array['name','email']))
 and (select count(distinct lower(trim(address))) from (
 select doc->>'email' as address union all select m->>'email' from jsonb_array_elements(doc->'members') m
 ) emails where address ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')=1+jsonb_array_length(doc->'members')
 and doc @> '{"declaration":true,"consent":true}' and length(doc::text)<32000
 and not exists(select 1 from jsonb_each(doc) pair where pair.key not in ('members','consent','declaration') and jsonb_typeof(pair.value)<>'string')
 and not exists(select 1 from jsonb_array_elements(doc->'members') m, lateral jsonb_each(m) pair where jsonb_typeof(pair.value)<>'string')
 ,false)
$$;
alter table public.applications drop constraint applications_payload_check;
alter table public.applications add constraint applications_payload_check check(public.valid_team(payload)) not valid;

create function public.require_deck() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.file !~* '[.](pptx?|pdf)$' or not exists (
  select 1 from storage.objects where bucket_id='submissions' and name=new.file
 ) then raise exception 'Upload your presentation before submitting'; end if;
 return new;
end $$;
create trigger deck_required before insert or update of payload,file on public.applications
for each row execute function public.require_deck();
commit;
