-- در Supabase: SQL Editor ← New query ← کل این متن را بچسبانید ← Run
-- (با جدول reviews که از قبل دارید سازگار است و داده‌های قبلی را پاک نمی‌کند)
alter table public.reviews add column if not exists created_at timestamptz not null default now();
alter table public.reviews alter column approved set default true;
alter table public.reviews enable row level security;

do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'reviews' loop
    execute format('drop policy %I on public.reviews', p.policyname);
  end loop;
end $$;

create policy "public read approved" on public.reviews for select to anon, authenticated using (approved = true);
create policy "public insert" on public.reviews for insert to anon, authenticated
  with check (approved = true and food_rating between 1 and 5 and drink_rating between 1 and 5
    and environment_rating between 1 and 5 and hospitality_rating between 1 and 5
    and overall_rating between 1 and 5 and (comment is null or char_length(comment) <= 500));
create policy "admin read all" on public.reviews for select to authenticated using (true);
create policy "admin update" on public.reviews for update to authenticated using (true) with check (true);
create policy "admin delete" on public.reviews for delete to authenticated using (true);
