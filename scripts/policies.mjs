import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const pg = new PGlite();
try {
  await pg.exec(`create role anon; create role authenticated;create schema auth; create schema storage;
create table auth.users(id uuid primary key);
insert into auth.users values('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$select current_setting('test.jwt')::jsonb$$;
create table storage.buckets(id text,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
create function storage.foldername(text) returns text[] language sql as $$select string_to_array($1,'/')$$;
grant usage on schema auth,storage to authenticated;
grant select,insert on storage.objects to authenticated;`);
  await pg.exec(
    readFileSync("supabase/migrations/001_event.sql", "utf8").trim(),
  );
  await pg.exec(
    readFileSync("supabase/migrations/002_reservation.sql", "utf8").trim(),
  );
  await pg.exec(
    readFileSync("supabase/migrations/003_waiting_list.sql", "utf8").trim(),
  );
  await pg.exec(
    `set role authenticated;set test.uid='00000000-0000-0000-0000-000000000001';set test.jwt='{}';`,
  );
  const team = {
    team: "Cedar",
    name: "Leader",
    email: "leader@example.org",
    track: "Open innovation",
    problem: "OWN",
    custom: "The network is unreliable.",
    demo: "",
    members: ["a@example.org", "b@example.org"].map((email) => ({
      name: "Student",
      email,
    })),
    consent: true,
    declaration: true,
  };
  const insert = "insert into applications(payload,file) values ($1,$2)";
  const path = "00000000-0000-0000-0000-000000000001/slides.pptx";
  const apply = (data) => pg.query(insert, [JSON.stringify(data), path]);
  await assert.rejects(apply(team));
  await pg.query("insert into storage.objects values ('submissions',$1)", [
    path,
  ]);
  await assert.rejects(apply({ ...team, custom: "" }));
  await assert.rejects(apply({ ...team, email: "A@example.org" }));
  await assert.rejects(apply({ ...team, consent: false }));
  await apply(team);
  assert.equal(
    (await pg.query("select status from applications")).rows[0].status,
    "Waitlisted",
  );
  await pg.query("update applications set payload=$1", [
    JSON.stringify({
      ...team,
      track: "Railway Innovation",
      problem: "R8",
      custom: "",
    }),
  ]);
  await assert.rejects(pg.exec("update applications set status='Confirmed'"));
  await assert.rejects(pg.exec("update applications set payment='Verified'"));
  await assert.rejects(pg.exec("insert into content values (1,'{}')"));
  await pg.exec(
    "insert into storage.objects values ('submissions','00000000-0000-0000-0000-000000000001/test.pdf')",
  );
  await pg.exec("set test.uid='00000000-0000-0000-0000-000000000002'");
  for (const table of ["applications", "storage.objects"])
    assert.equal((await pg.query("select * from " + table)).rows.length, 0);
  await pg.exec(
    `set test.jwt='{"app_metadata":{"role":"admin"}}';update applications set status='Confirmed';`,
  );
  assert.equal(
    (await pg.query("select status from applications")).rows[0].status,
    "Confirmed",
  );
  await pg.exec(
    "set test.jwt='{}';set test.uid='00000000-0000-0000-0000-000000000001'",
  );
  assert.equal(
    (await pg.query("update applications set payload=payload returning id"))
      .rows.length,
    0,
  );
  console.log("Local SQL policy checks passed");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await pg.close();
}
