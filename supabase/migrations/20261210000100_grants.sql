-- The website's server uses the service_role (secret) key. Newer Supabase projects
-- don't grant table access to API roles automatically, so grant it explicitly.
-- anon / authenticated (the public key) get nothing: applicant data stays server-only.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.applications to service_role;
revoke all on table public.applications from anon, authenticated;
