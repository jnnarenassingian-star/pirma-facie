-- Files tied to a booking:
--   'review'    = pages the client uploads when booking, so the office can check they are complete
--                 (including the notarial page). Deleted when the office confirms the booking.
--   'notarized' = the office's own copy of the notarized document, kept for the notary's records
--                 (monthly compliance). Only the office can see these; clients cannot.
-- Safe to run more than once.
create table if not exists public.booking_files (
  id uuid primary key default gen_random_uuid(),
  appointment_ref text not null references public.appointments (ref) on delete cascade,
  kind text not null check (kind in ('review', 'notarized')),
  name text not null,
  path text not null unique,
  file_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);
create index if not exists booking_files_ref_idx on public.booking_files (appointment_ref);
alter table public.booking_files enable row level security;

-- Booking reference still waiting for the office to confirm it.
create or replace function public.booking_is_pending(p_ref text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.appointments a where a.ref = p_ref and a.status = 'Pending');
$$;
grant execute on function public.booking_is_pending to anon, authenticated;

drop policy if exists "staff read booking files" on public.booking_files;
create policy "staff read booking files" on public.booking_files for select to authenticated
  using ((select public.is_staff()));
drop policy if exists "staff add notarized copies" on public.booking_files;
create policy "staff add notarized copies" on public.booking_files for insert to authenticated
  with check ((select public.is_staff()) and kind = 'notarized');
drop policy if exists "staff delete booking files" on public.booking_files;
create policy "staff delete booking files" on public.booking_files for delete to authenticated
  using ((select public.is_staff()));
grant select, insert, delete on public.booking_files to authenticated;

-- The client (often not signed in yet) attaches uploaded pages to their new booking.
create or replace function public.attach_booking_file(p_ref text, p_email text, p_path text, p_name text, p_type text, p_size bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if split_part(p_path, '/', 1) <> p_ref or split_part(p_path, '/', 2) <> 'review' then raise exception 'Upload the file again'; end if;
  if not exists (select 1 from public.appointments a where a.ref = p_ref and lower(a.client_email) = lower(trim(p_email)) and a.status = 'Pending') then
    raise exception 'Booking not found';
  end if;
  insert into public.booking_files (appointment_ref, kind, name, path, file_type, size_bytes)
  values (p_ref, 'review', left(p_name, 200), p_path, left(p_type, 20), p_size);
  return true;
end $$;
revoke execute on function public.attach_booking_file from public;
grant execute on function public.attach_booking_file to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit)
values ('booking-files', 'booking-files', false, 20971520)
on conflict (id) do nothing;
drop policy if exists "client uploads pages to a pending booking" on storage.objects;
create policy "client uploads pages to a pending booking" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'booking-files' and (storage.foldername(name))[2] = 'review' and public.booking_is_pending((storage.foldername(name))[1]));
drop policy if exists "staff upload booking files" on storage.objects;
create policy "staff upload booking files" on storage.objects for insert to authenticated
  with check (bucket_id = 'booking-files' and (select public.is_staff()));
drop policy if exists "staff or owner read booking files" on storage.objects;
drop policy if exists "staff read booking files" on storage.objects;
create policy "staff read booking files" on storage.objects for select to authenticated
  using (bucket_id = 'booking-files' and (select public.is_staff()));
drop policy if exists "staff delete booking files" on storage.objects;
create policy "staff delete booking files" on storage.objects for delete to authenticated
  using (bucket_id = 'booking-files' and (select public.is_staff()));
