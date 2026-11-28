create table public.cuisine_cards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cuisine text not null check (cuisine in ('americas','home','chinese','japan-korea','southeast','south','med','europe')),
  name text not null check(length(trim(name)) between 1 and 80),
  address text not null default '' check(length(address)<=250),
  sheet jsonb not null check(jsonb_typeof(sheet)='object' and octet_length(sheet::text)<=28000000),
  check(cuisine='home' or length(trim(address))>0)
);
create index cuisine_cards_category on public.cuisine_cards(cuisine);
alter table public.cuisine_cards enable row level security;
revoke all on public.cuisine_cards from anon, authenticated;
grant select on public.cuisine_cards to anon, authenticated;
grant insert(cuisine,name,address,sheet) on public.cuisine_cards to authenticated;
create policy "read published recommendations" on public.cuisine_cards for select using(true);
create policy "publish signed in recommendations" on public.cuisine_cards for insert to authenticated with check(owner_id=(select auth.uid()));
create function public.draw_cuisine_card(category_key text, previous_id uuid default null)
returns table(id uuid,name text,address text,sheet jsonb)
language sql stable security invoker set search_path='' as $$
 select c.id,c.name,c.address,c.sheet from public.cuisine_cards c
 where c.cuisine=category_key and c.id is distinct from previous_id
 order by random() limit 1
$$;
revoke all on function public.draw_cuisine_card(text,uuid) from public;
grant execute on function public.draw_cuisine_card(text,uuid) to anon,authenticated;