-- Clients booking "Drafting and notarization" can fill in the details of a standard affidavit.
-- Their answers are saved as an unshared draft on the booking for the office to check.
create or replace function public.submit_booking_draft(p_ref text, p_email text, p_template text, p_values jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_template not in ('loss', 'two-persons', 'discrepancy', 'support-consent', 'no-income') then raise exception 'Unknown template'; end if;
  if jsonb_typeof(p_values) <> 'object' or length(p_values::text) > 20000 then raise exception 'Too much text'; end if;
  if not exists (select 1 from public.appointments a where a.ref = p_ref and lower(a.client_email) = lower(trim(p_email)) and a.status = 'Pending') then
    raise exception 'Booking not found';
  end if;
  insert into public.drafts (appointment_ref, client_email, template, values, shared)
  values (p_ref, lower(trim(p_email)), p_template, p_values, false);
  return true;
end $$;
revoke execute on function public.submit_booking_draft from public;
grant execute on function public.submit_booking_draft to anon, authenticated;
