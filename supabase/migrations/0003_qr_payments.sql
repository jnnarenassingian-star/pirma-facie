-- GCash / InstaPay QR payments: the client pays by scanning the office QR, then sends the reference number.
-- The office checks it in the GCash app and marks the booking paid.
alter table public.appointments add column if not exists pay_ref text;

create or replace function public.submit_payment_ref(p_ref text, p_email text, p_pay_ref text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  if p_pay_ref is null or trim(p_pay_ref) !~ '^[A-Za-z0-9 -]{4,40}$' then raise exception 'Enter the reference number from your GCash or bank receipt'; end if;
  update public.appointments a set pay_ref = trim(p_pay_ref), pay_method = 'gcash'
  where a.ref = p_ref and lower(a.client_email) = lower(trim(p_email)) and a.paid = false and a.status <> 'Cancelled';
  get diagnostics v_count = row_count;
  if v_count = 0 then raise exception 'Booking not found or already paid'; end if;
  return true;
end $$;
revoke execute on function public.submit_payment_ref from public;
grant execute on function public.submit_payment_ref to anon, authenticated;
