-- Pirma Facie: clients, bookings, documents, messages.
-- Clients sign in with email link or Google. Staff (the office) can see and manage everything.

create table public.staff_emails (email text primary key);
insert into public.staff_emails (email) values ('jnnarenas.singian@gmail.com');
alter table public.staff_emails enable row level security; -- no policies: only definer functions read it

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role text not null default 'client' check (role in ('client', 'staff')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    case when exists (select 1 from public.staff_emails s where lower(s.email) = lower(new.email)) then 'staff' else 'client' end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'staff');
$$;

create policy "own profile or staff can read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy "own profile can update name and phone" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.profiles from authenticated, anon;
grant update (full_name, phone) on public.profiles to authenticated;

-- Appointments. Guests can book before having an account; the booking is matched to them by email when they sign in.
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default ('PF-' || lpad((floor(random() * 90000) + 10000)::text, 5, '0')),
  client_email text not null,
  client_name text not null,
  client_phone text not null,
  service_id text not null,
  service_name text not null,
  day date not null,
  slot text not null,
  mode text not null default 'In person' check (mode in ('In person', 'Online')),
  copies int not null default 1 check (copies between 1 and 50),
  amount int not null default 0 check (amount >= 0),
  pay_method text check (pay_method in ('gcash', 'card', 'desk')),
  paid boolean not null default false,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  id_type text,
  purpose text,
  notes text,
  created_at timestamptz not null default now()
);
create unique index appointments_one_per_slot on public.appointments (day, slot) where status <> 'Cancelled';
create index appointments_email_idx on public.appointments (lower(client_email));
alter table public.appointments enable row level security;

create policy "clients read their bookings, staff read all" on public.appointments for select to authenticated
  using (lower(client_email) = lower((select auth.jwt() ->> 'email')) or (select public.is_staff()));
create policy "staff update bookings" on public.appointments for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- Booking goes through this function so prices and slot rules are checked on the server.
create or replace function public.create_booking(
  p_email text, p_name text, p_phone text, p_service_id text, p_day date, p_slot text,
  p_mode text default 'In person', p_copies int default 1, p_pay_method text default 'desk',
  p_id_type text default null, p_purpose text default null, p_notes text default null
) returns table (ref text, amount int, status text)
language plpgsql security definer set search_path = '' as $$
declare
  v_name text; v_price int; v_per_doc boolean; v_amount int; v_ref text; v_status text;
begin
  select s.name, s.price, s.per_document into v_name, v_price, v_per_doc
  from (values
    ('notarize', 'Notarization', 300, true),
    ('draft', 'Drafting and notarization', 600, true),
    ('deed', 'Deed of absolute sale', null::int, false),
    ('review', 'Document review', 3000, false),
    ('consult', 'Legal consultation', 1500, false),
    ('retainer', 'Business retainer', 8000, false)
  ) as s(id, name, price, per_document) where s.id = p_service_id;
  if v_name is null then raise exception 'Unknown service'; end if;
  if p_day <= current_date or extract(dow from p_day) = 0 then raise exception 'That day is not available'; end if;
  if p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email'; end if;
  v_amount := coalesce(v_price, 0) * case when v_per_doc then greatest(1, least(p_copies, 50)) else 1 end;
  -- Online payment is confirmed by the payment provider later; until then everything starts as Pending.
  v_status := 'Pending';
  insert into public.appointments (client_email, client_name, client_phone, service_id, service_name, day, slot, mode, copies, amount, pay_method, status, id_type, purpose, notes)
  values (lower(trim(p_email)), trim(p_name), trim(p_phone), p_service_id, v_name, p_day, p_slot,
          case when p_mode = 'Online' then 'Online' else 'In person' end, greatest(1, least(p_copies, 50)), v_amount,
          case when v_price is null then 'desk' else p_pay_method end, v_status, p_id_type, p_purpose, p_notes)
  returning appointments.ref into v_ref;
  return query select v_ref, v_amount, v_status;
exception when unique_violation then
  raise exception 'Sorry, that time was just taken. Please pick another slot.';
end $$;
grant execute on function public.create_booking to anon, authenticated;

-- Which slots are taken, without revealing who booked them.
create or replace function public.booked_slots(p_from date, p_to date) returns table (day date, slot text)
language sql stable security definer set search_path = '' as $$
  select a.day, a.slot from public.appointments a
  where a.day between p_from and p_to and a.status <> 'Cancelled';
$$;
grant execute on function public.booked_slots to anon, authenticated;

-- Client asks to cancel (allowed until 24 hours before; the office handles the refund).
create or replace function public.cancel_booking(p_ref text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.appointments a set status = 'Cancelled'
  where a.ref = p_ref and lower(a.client_email) = lower((select auth.jwt() ->> 'email'))
    and a.status in ('Pending', 'Confirmed')
    and (a.day::timestamp + (a.slot)::time) > (now() at time zone 'Asia/Manila') + interval '24 hours';
  if not found then raise exception 'This booking can no longer be cancelled online. Please message us.'; end if;
end $$;
grant execute on function public.cancel_booking to authenticated;

-- Documents: files live in the private "documents" storage bucket under <user id>/...
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  name text not null,
  path text not null unique,
  file_type text,
  size_bytes bigint,
  status text not null default 'Received' check (status in ('Received', 'In review', 'Ready for signing', 'Notarized')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index documents_owner_idx on public.documents (owner_id);
alter table public.documents enable row level security;
create policy "owner or staff read documents" on public.documents for select to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_staff()));
create policy "owner adds documents" on public.documents for insert to authenticated
  with check (owner_id = (select auth.uid()) and status = 'Received');
create policy "staff update documents" on public.documents for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "owner or staff delete documents" on public.documents for delete to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_staff()));

insert into storage.buckets (id, name, public, file_size_limit)
values ('documents', 'documents', false, 20971520)
on conflict (id) do nothing;
create policy "owner uploads to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owner or staff read files" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff())));
create policy "owner or staff delete files" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff())));

-- Messages: one conversation per client, between the client and the office.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  body text not null check (length(body) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index messages_client_idx on public.messages (client_id, created_at);
alter table public.messages enable row level security;
create policy "client or staff read conversation" on public.messages for select to authenticated
  using (client_id = (select auth.uid()) or (select public.is_staff()));
create policy "client or staff send" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and (client_id = (select auth.uid()) or (select public.is_staff())));
create policy "staff or recipient mark read" on public.messages for update to authenticated
  using (client_id = (select auth.uid()) or (select public.is_staff()))
  with check (client_id = (select auth.uid()) or (select public.is_staff()));

revoke update on public.messages from authenticated, anon;
grant update (read_at) on public.messages to authenticated;
revoke update on public.documents from authenticated, anon;
grant update (status, updated_at) on public.documents to authenticated;
revoke update on public.appointments from authenticated, anon;
grant update (status, paid) on public.appointments to authenticated;
revoke insert on public.appointments from authenticated, anon;

alter publication supabase_realtime add table public.messages;
