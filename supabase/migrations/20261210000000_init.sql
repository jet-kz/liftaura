-- Liftaura Initiative — initial schema. Apply with: npm run db:push

create table if not exists public.applications (
  id               uuid primary key default gen_random_uuid(),
  application_id   text not null unique,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  status           text not null default 'new',

  full_name        text not null,
  gender           text,
  dob              date,
  phone            text not null,
  email            text not null,
  state            text,
  lga              text,
  occupation       text,

  category         text not null,
  education_level  text,
  other_category   text,

  answers          jsonb not null default '{}'::jsonb,
  received_support_before boolean not null default false,
  previous_support_details text,

  documents        jsonb not null default '[]'::jsonb,
  admin_notes      text
);

create index if not exists applications_created_at_idx on public.applications (created_at desc);
create index if not exists applications_status_idx on public.applications (status);

-- Row level security ON with no policies: the public (anon) key can neither read
-- nor write. Only the server, using the service-role key, can access applications.
alter table public.applications enable row level security;

-- Private bucket for applicant documents (5 MB, PDF/JPG/PNG only).
-- Files are only reachable through short-lived signed URLs created by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('application-documents', 'application-documents', false, 5242880,
        array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
