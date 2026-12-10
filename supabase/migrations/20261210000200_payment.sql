-- Admins confirm an applicant's proof of payment against the bank statement.
alter table public.applications
  add column if not exists payment_verified    boolean not null default false,
  add column if not exists payment_verified_at timestamptz,
  add column if not exists payment_verified_by text;

create index if not exists applications_category_idx on public.applications (category);
