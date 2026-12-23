create table if not exists public.event_reviews (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create index if not exists event_reviews_event_id_idx on public.event_reviews (event_id);
create index if not exists event_reviews_user_id_idx on public.event_reviews (user_id);

drop trigger if exists event_reviews_set_updated_at on public.event_reviews;
create trigger event_reviews_set_updated_at
before update on public.event_reviews
for each row execute function public.set_updated_at();

create or replace function public.has_checked_in(p_user_id uuid, p_event_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tickets t
    where t.user_id = p_user_id
      and t.event_id = p_event_id
      and t.checked_in_at is not null
  );
$$;

create or replace function public.guard_event_review_write()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    if new.event_id is distinct from old.event_id
       or new.user_id is distinct from old.user_id then
      raise exception 'Event dan penulis ulasan tidak dapat diubah.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists event_reviews_guard_write on public.event_reviews;
create trigger event_reviews_guard_write
before update on public.event_reviews
for each row execute function public.guard_event_review_write();

alter table public.event_reviews enable row level security;

drop policy if exists event_reviews_select_own_or_admin on public.event_reviews;
create policy event_reviews_select_own_or_admin on public.event_reviews
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists event_reviews_insert_own on public.event_reviews;
create policy event_reviews_insert_own on public.event_reviews
for insert to authenticated
with check (user_id = auth.uid() and public.has_checked_in(auth.uid(), event_id));

drop policy if exists event_reviews_update_own on public.event_reviews;
create policy event_reviews_update_own on public.event_reviews
for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists event_reviews_delete_own on public.event_reviews;
create policy event_reviews_delete_own on public.event_reviews
for delete to authenticated
using (user_id = auth.uid());

create or replace function public.get_event_reviews(p_event_id text)
returns table (
  id uuid,
  event_id text,
  rating integer,
  comment text,
  author_name text,
  is_mine boolean,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.id,
    r.event_id,
    r.rating,
    r.comment,
    coalesce(nullif(trim(p.name), ''), 'Peserta') as author_name,
    coalesce(r.user_id = auth.uid(), false) as is_mine,
    r.created_at,
    r.updated_at
  from public.event_reviews r
  join public.events e on e.id = r.event_id and e.status = 'live'
  left join public.profiles p on p.id = r.user_id
  where r.event_id = p_event_id
  order by r.created_at desc;
$$;

create or replace function public.event_review_summary(p_event_ids text[])
returns table (event_id text, average numeric, review_count integer)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.event_id,
    round(avg(r.rating)::numeric, 2) as average,
    count(*)::integer as review_count
  from public.event_reviews r
  where r.event_id = any(p_event_ids)
  group by r.event_id;
$$;

create or replace function public.submit_event_review(
  p_event_id text,
  p_rating integer,
  p_comment text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_comment text;
  v_review public.event_reviews%rowtype;
begin
  if v_user is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Rating harus antara 1 sampai 5.';
  end if;

  if not exists (
    select 1 from public.events e where e.id = p_event_id and e.status = 'live'
  ) then
    raise exception 'Event tidak tersedia.';
  end if;

  if not public.has_checked_in(v_user, p_event_id) then
    raise exception 'NOT_ELIGIBLE';
  end if;

  v_comment := left(trim(coalesce(p_comment, '')), 1000);

  insert into public.event_reviews (event_id, user_id, rating, comment)
  values (p_event_id, v_user, p_rating, v_comment)
  on conflict (event_id, user_id) do update
    set rating = excluded.rating,
        comment = excluded.comment
  returning * into v_review;

  return jsonb_build_object(
    'id', v_review.id,
    'eventId', v_review.event_id,
    'rating', v_review.rating,
    'comment', v_review.comment,
    'createdAt', v_review.created_at,
    'updatedAt', v_review.updated_at
  );
end;
$$;

revoke all on function public.has_checked_in(uuid, text) from public, anon;
grant execute on function public.has_checked_in(uuid, text) to authenticated;
revoke all on function public.guard_event_review_write() from public, anon, authenticated;
revoke all on function public.submit_event_review(text, integer, text) from public, anon;
revoke all on function public.get_event_reviews(text) from public;
revoke all on function public.event_review_summary(text[]) from public;

grant execute on function public.submit_event_review(text, integer, text) to authenticated;
grant execute on function public.get_event_reviews(text) to anon, authenticated;
grant execute on function public.event_review_summary(text[]) to anon, authenticated;
