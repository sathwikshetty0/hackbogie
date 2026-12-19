begin;
create function public.is_admin() returns boolean language sql stable security invoker set search_path='' as $$
 select coalesce(auth.jwt()->'app_metadata'->>'role'='admin',false)
$$;
create sequence public.application_numbers;
create function public.valid_fields(doc jsonb, keys text[]) returns boolean
language sql immutable set search_path='' as $$
 select jsonb_typeof(doc)='object' and not exists (
  select 1 from unnest(keys) k where jsonb_typeof(doc->k) is distinct from 'string' or btrim(doc->>k)=''
 )
$$;
create function public.valid_team(doc jsonb) returns boolean
language sql immutable set search_path='' as $$
 select public.valid_fields(doc,array['team','college','department','track','problem','name','email','phone','year','understanding','solution','concept','skills'])
 and jsonb_typeof(doc->'members')='array'
 and jsonb_typeof(doc->'github')='string' and jsonb_typeof(doc->'demo')='string'
 and doc ?& array['github','demo']
 and not exists (select 1 from jsonb_array_elements(doc->'members') m where not public.valid_fields(m,array['name','email','department','year']))
 and (select count(distinct lower(address)) from (
   select doc->>'email' as address union all select m->>'email' from jsonb_array_elements(doc->'members') m
 ) emails)=1+jsonb_array_length(doc->'members')
$$;
create table public.applications(
 id text primary key default 'HBG-2027-'||to_char(nextval('public.application_numbers'),'FM000000000'),
 owner uuid unique not null default auth.uid() references auth.users,
 payload jsonb not null check (jsonb_typeof(payload)='object' and payload ?& array['team','college','department','track','problem','name','email','phone','year','members','understanding','solution','concept','skills','declaration','consent'] and
 public.valid_team(payload) and jsonb_array_length(payload->'members') between 2 and 3 and payload @> '{"declaration":true,"consent":true}' and length(payload::text)<32000),
 file text not null default '' check(file='' or file like owner::text||'/%'),
 status text not null default 'Application Submitted' check(status in ('Application Submitted','Under Review','Shortlisted','Waitlisted','Not Selected','Payment Pending','Confirmed')),
 payment text not null default 'Not requested' check(payment in ('Not requested','Pending','Verified','Waived')),
 token uuid unique not null default gen_random_uuid(),
 compartment text not null default '',
 attendance boolean not null default false,
 feedback text not null default '',
 certificate text not null default '',
 created_at timestamptz not null default now()
);
create table public.scores(id text primary key references public.applications, scores numeric[] not null check(cardinality(scores)=3 and 0<=all(scores) and 100>=all(scores)));
create table public.content(id integer primary key check(id=1),data jsonb not null);
alter table public.applications enable row level security;
alter table public.content enable row level security;
alter table public.scores enable row level security;
revoke all on public.applications,public.scores,public.content from public,anon,authenticated;
grant select on public.content to anon,authenticated;
grant insert,update on public.content to authenticated;
grant select,insert,update on public.scores to authenticated;
grant usage on sequence public.application_numbers to authenticated;
grant select,insert(payload,file),update(payload,file,status,payment,compartment,attendance,feedback,certificate) on public.applications to authenticated;
create policy read_content on public.content for select using(true);
create policy edit_content on public.content for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy private_scores on public.scores for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy own_team on public.applications for select to authenticated using(owner=auth.uid() or public.is_admin());
create policy apply on public.applications for insert to authenticated with check(owner=auth.uid());
create policy edit on public.applications for update to authenticated using(public.is_admin() or (owner=auth.uid() and status='Application Submitted')) with check(public.is_admin() or (owner=auth.uid() and status='Application Submitted'));
create function public.guard_entry() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if not public.is_admin() and (to_jsonb(new)-'payload'-'file') is distinct from (to_jsonb(old)-'payload'-'file') then
 raise exception 'Only organisers can change decisions';
 end if;
 if new.status in ('Shortlisted','Payment Pending','Confirmed') and old.status not in ('Shortlisted','Payment Pending','Confirmed') then
 perform pg_advisory_xact_lock(1655516556);
 if (select count(*) from public.applications where status in ('Shortlisted','Payment Pending','Confirmed'))>=35 then raise exception 'Selection full'; end if;
 end if;
 return new;
end $$;
create trigger guard_entry before update on public.applications for each row execute function public.guard_entry();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('submissions','submissions',false,10485760,array['application/pdf']);
create policy upload_submission on storage.objects for insert to authenticated with check(bucket_id='submissions' and (storage.foldername(name))[1]=auth.uid()::text);
create policy read_submission on storage.objects for select to authenticated using(bucket_id='submissions' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
commit;
