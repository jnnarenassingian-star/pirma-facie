-- Clients upload a screenshot of their GCash / InstaPay receipt instead of typing a reference number.
alter table public.appointments add column if not exists pay_receipt text;

-- True when a booking with this reference exists and is still unpaid (used by the upload policy).
create or replace function public.booking_awaits_payment(p_ref text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.appointments a where a.ref = p_ref and a.paid = false and a.status <> 'Cancelled');
$$;
grant execute on function public.booking_awaits_payment to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'])
on conflict (id) do nothing;

create policy "upload receipt for an unpaid booking" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'receipts' and public.booking_awaits_payment((storage.foldername(name))[1]));
create policy "staff read receipts" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and (select public.is_staff()));

create or replace function public.submit_payment_receipt(p_ref text, p_email text, p_path text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  if p_path is null or split_part(p_path, '/', 1) <> p_ref then raise exception 'Upload your receipt again'; end if;
  update public.appointments a set pay_receipt = p_path, pay_method = 'gcash'
  where a.ref = p_ref and lower(a.client_email) = lower(trim(p_email)) and a.paid = false and a.status <> 'Cancelled';
  get diagnostics v_count = row_count;
  if v_count = 0 then raise exception 'Booking not found or already paid'; end if;
  return true;
end $$;
revoke execute on function public.submit_payment_receipt from public;
grant execute on function public.submit_payment_receipt to anon, authenticated;
