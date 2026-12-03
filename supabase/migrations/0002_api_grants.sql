-- Newer Supabase projects don't give the website's roles access to new tables automatically.
-- Row-level security policies (in 0001) still decide which rows each person can see or change.
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.appointments, public.documents, public.messages to authenticated;
grant insert, delete on public.documents to authenticated;
grant insert on public.messages to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant update (status, paid) on public.appointments to authenticated;
grant update (status, updated_at) on public.documents to authenticated;
grant update (read_at) on public.messages to authenticated;
grant execute on function public.create_booking to anon, authenticated;
grant execute on function public.booked_slots to anon, authenticated;
grant execute on function public.cancel_booking to authenticated;
grant execute on function public.is_staff to authenticated;
