-- Affidavit drafts made by the office from templates. Shared drafts are readable by the client
-- (matched by the email they booked with) so they can check names and facts before signing.
create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  appointment_ref text references public.appointments (ref) on delete set null,
  client_email text not null,
  template text not null,
  values jsonb not null default '{}'::jsonb,
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists drafts_email_idx on public.drafts (lower(client_email));
create index if not exists drafts_ref_idx on public.drafts (appointment_ref);
alter table public.drafts enable row level security;

drop policy if exists "staff manage drafts" on public.drafts;
create policy "staff manage drafts" on public.drafts for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists "client reads shared drafts" on public.drafts;
create policy "client reads shared drafts" on public.drafts for select to authenticated
  using (shared and lower(client_email) = lower((select auth.jwt() ->> 'email')));
grant select, insert, update, delete on public.drafts to authenticated;
