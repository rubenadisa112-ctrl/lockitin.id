create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null,
  role text not null default 'user' check (role in ('user', 'organizer', 'admin')),
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizers (
  id text primary key,
  owner_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  handle text not null unique,
  plan text not null default 'Starter' check (plan in ('Starter', 'Pro', 'Business')),
  kyc_status text not null default 'unverified' check (kyc_status in ('unverified', 'pending', 'verified')),
  highlight_credits integer not null default 1 check (highlight_credits >= 0),
  banner_credits integer not null default 0 check (banner_credits >= 0),
  bio text not null default '',
  initials text not null default '',
  color text not null default '#A45D45',
  instagram text not null default 'https://instagram.com',
  events_hosted_base integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizer_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  community_name text not null,
  handle text not null,
  instagram text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create unique index if not exists organizer_applications_one_pending_idx
  on public.organizer_applications (user_id)
  where status = 'pending';

create table if not exists public.events (
  id text primary key,
  organizer_id text not null references public.organizers(id) on delete cascade,
  slug text not null unique,
  title text not null,
  tagline text not null,
  description text not null default '',
  category text not null,
  area text not null,
  venue text not null,
  address text not null default '',
  date date not null,
  time text not null,
  end_time text not null,
  schedule text not null,
  price integer not null default 0 check (price >= 0),
  capacity integer not null check (capacity between 1 and 100),
  base_sold integer not null default 0 check (base_sold >= 0),
  base_check_in_rate integer not null default 0 check (base_check_in_rate between 0 and 100),
  status text not null default 'pending' check (status in ('pending', 'live', 'rejected')),
  rejection_reason text,
  highlight boolean not null default false,
  banner boolean not null default false,
  target_interests text[] not null default '{}',
  image text,
  image_alt text not null default '',
  highlights text[] not null default '{}',
  includes text[] not null default '{}',
  good_to_know text[] not null default '{}',
  featured boolean not null default false,
  badge text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_organizer_id_idx on public.events (organizer_id);
create index if not exists events_status_idx on public.events (status);

create table if not exists public.seat_locks (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 4),
  status text not null default 'active' check (status in ('active', 'confirmed', 'cancelled', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists seat_locks_event_status_idx
  on public.seat_locks (event_id, status, expires_at);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id text not null references public.events(id) on delete cascade,
  order_id text not null,
  ticket_code text not null unique,
  attendee_name text not null,
  attendee_email text not null,
  attendee_phone text not null default '',
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.tickets
  add column if not exists attendee_phone text not null default '';

create index if not exists tickets_user_id_idx on public.tickets (user_id);
create index if not exists tickets_event_id_idx on public.tickets (event_id);
create index if not exists tickets_order_id_idx on public.tickets (order_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists organizers_set_updated_at on public.organizers;
create trigger organizers_set_updated_at
before update on public.organizers
for each row execute function public.set_updated_at();

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
begin
  display_name := nullif(trim(new.raw_user_meta_data ->> 'name'), '');
  if display_name is null then
    display_name := split_part(coalesce(new.email, 'Pengguna'), '@', 1);
  end if;

  insert into public.profiles (id, name, email, interests)
  values (
    new.id,
    left(display_name, 80),
    coalesce(new.email, ''),
    coalesce(
      (
        select array_agg(item.value)
        from jsonb_array_elements_text(
          coalesce(new.raw_user_meta_data -> 'interests', '[]'::jsonb)
        ) as item(value)
        where item.value in (
          'Olahraga', 'Live cooking', 'Networking', 'Musik', 'Kuliner',
          'Seni & Budaya', 'Teknologi', 'Wellness', 'Sosial'
        )
      ),
      '{}'::text[]
    )
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and auth.uid() = old.id then
    if new.role is distinct from old.role then
      raise exception 'Role tidak dapat diubah dari profil.';
    end if;
    if new.email is distinct from old.email then
      raise exception 'Email hanya dapat diubah lewat autentikasi.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_update on public.profiles;
create trigger profiles_guard_update
before update on public.profiles
for each row execute function public.guard_profile_update();

create or replace function public.guard_organizer_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and auth.uid() = old.owner_user_id then
    if new.owner_user_id is distinct from old.owner_user_id
       or new.kyc_status is distinct from old.kyc_status
       or new.plan is distinct from old.plan
       or new.highlight_credits is distinct from old.highlight_credits
       or new.banner_credits is distinct from old.banner_credits then
      raise exception 'Kolom tersebut hanya dapat diubah admin.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists organizers_guard_update on public.organizers;
create trigger organizers_guard_update
before update on public.organizers
for each row execute function public.guard_organizer_update();

create or replace function public.guard_event_write()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  is_admin_user boolean;
  is_owner boolean;
  v_organizer_id text;
begin
  if auth.uid() is null then
    return new;
  end if;

  is_admin_user := public.is_admin();
  v_organizer_id := new.organizer_id;
  select exists (
    select 1 from public.organizers o
    where o.id = v_organizer_id
      and o.owner_user_id = auth.uid()
  ) into is_owner;

  if tg_op = 'INSERT' then
    if not is_admin_user then
      if not is_owner then
        raise exception 'Event hanya dapat dibuat untuk organizer milikmu.';
      end if;
      if new.status <> 'pending'
         or new.highlight
         or new.banner
         or new.featured
         or new.badge is not null
         or new.base_sold <> 0
         or new.base_check_in_rate <> 0
         or coalesce(array_length(new.target_interests, 1), 0) <> 0
         or new.rejection_reason is not null then
        raise exception 'Event baru harus memakai pengaturan review standar.';
      end if;
    end if;
    return new;
  end if;

  if not is_admin_user then
    if not is_owner then
      raise exception 'Kamu bukan pemilik event ini.';
    end if;
    if new.organizer_id is distinct from old.organizer_id then
      raise exception 'Organizer event tidak dapat dipindahkan.';
    end if;
    if new.slug is distinct from old.slug
       or new.status is distinct from old.status
       or new.highlight is distinct from old.highlight
       or new.banner is distinct from old.banner
       or new.target_interests is distinct from old.target_interests
       or new.featured is distinct from old.featured
       or new.badge is distinct from old.badge
       or new.base_sold is distinct from old.base_sold
       or new.base_check_in_rate is distinct from old.base_check_in_rate
       or new.rejection_reason is distinct from old.rejection_reason then
      raise exception 'Status, statistik dasar, dan booster event hanya dapat diubah admin.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists events_guard_write on public.events;
create trigger events_guard_write
before insert or update on public.events
for each row execute function public.guard_event_write();

create or replace function public.guard_application_write()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      if new.user_id <> auth.uid() or new.status <> 'pending' then
        raise exception 'Pengajuan harus atas nama sendiri dan berstatus pending.';
      end if;
    elsif tg_op = 'UPDATE' then
      if new.status is distinct from old.status
         or new.user_id is distinct from old.user_id then
        raise exception 'Hanya admin yang dapat memproses pengajuan.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists organizer_applications_guard_write on public.organizer_applications;
create trigger organizer_applications_guard_write
before insert or update on public.organizer_applications
for each row execute function public.guard_application_write();

create or replace function public.guard_seat_lock_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and old.user_id = auth.uid() then
    if new.event_id is distinct from old.event_id
       or new.user_id is distinct from old.user_id
       or new.quantity is distinct from old.quantity
       or new.expires_at is distinct from old.expires_at then
      raise exception 'Data lock kursi tidak dapat diubah.';
    end if;
    if new.status is distinct from old.status and new.status <> 'cancelled' then
      raise exception 'Status lock hanya dapat dibatalkan.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists seat_locks_guard_update on public.seat_locks;
create trigger seat_locks_guard_update
before update on public.seat_locks
for each row execute function public.guard_seat_lock_update();

create or replace function public.guard_ticket_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.user_id is distinct from old.user_id
       or new.event_id is distinct from old.event_id
       or new.order_id is distinct from old.order_id
       or new.ticket_code is distinct from old.ticket_code
       or new.attendee_name is distinct from old.attendee_name
       or new.attendee_email is distinct from old.attendee_email
       or new.attendee_phone is distinct from old.attendee_phone then
      raise exception 'Hanya status check-in yang dapat diubah.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists tickets_guard_update on public.tickets;
create trigger tickets_guard_update
before update on public.tickets
for each row execute function public.guard_ticket_update();

create or replace function public.event_ticket_stats(p_event_ids text[])
returns table (event_id text, sold integer, checked_in integer)
language sql
stable
security definer
set search_path = public
as $$
  select
    t.event_id,
    count(*)::integer as sold,
    count(t.checked_in_at)::integer as checked_in
  from public.tickets t
  where t.event_id = any(p_event_ids)
  group by t.event_id;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.is_organizer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'organizer'
  );
$$;

create or replace function public.event_organizer_id(p_event_id text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select e.organizer_id from public.events e where e.id = p_event_id;
$$;

create or replace function public.owns_event(p_event_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.events e
    join public.organizers o on o.id = e.organizer_id
    where e.id = p_event_id and o.owner_user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.organizers enable row level security;
alter table public.organizer_applications enable row level security;
alter table public.events enable row level security;
alter table public.seat_locks enable row level security;
alter table public.tickets enable row level security;

drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
for select to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists organizers_select_all on public.organizers;
create policy organizers_select_all on public.organizers
for select to anon, authenticated
using (true);

drop policy if exists organizers_update_owner_or_admin on public.organizers;
create policy organizers_update_owner_or_admin on public.organizers
for update to authenticated
using (owner_user_id = auth.uid() or public.is_admin())
with check (owner_user_id = auth.uid() or public.is_admin());

drop policy if exists organizers_admin_insert on public.organizers;
create policy organizers_admin_insert on public.organizers
for insert to authenticated
with check (public.is_admin());

drop policy if exists events_select_visible on public.events;
create policy events_select_visible on public.events
for select to anon, authenticated
using (
  status = 'live'
  or (auth.uid() is not null and public.owns_event(id))
  or (auth.uid() is not null and public.is_admin())
);

drop policy if exists events_insert_own_organizer on public.events;
create policy events_insert_own_organizer on public.events
for insert to authenticated
with check (
  public.is_admin()
  or exists (
    select 1 from public.organizers o
    where o.id = organizer_id and o.owner_user_id = auth.uid()
  )
);

drop policy if exists events_update_owner_or_admin on public.events;
create policy events_update_owner_or_admin on public.events
for update to authenticated
using (public.owns_event(id) or public.is_admin())
with check (public.owns_event(id) or public.is_admin());

drop policy if exists events_delete_owner_or_admin on public.events;
create policy events_delete_owner_or_admin on public.events
for delete to authenticated
using (public.owns_event(id) or public.is_admin());

drop policy if exists applications_select_own_or_admin on public.organizer_applications;
create policy applications_select_own_or_admin on public.organizer_applications
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists applications_insert_own on public.organizer_applications;
create policy applications_insert_own on public.organizer_applications
for insert to authenticated
with check (user_id = auth.uid() and status = 'pending');

drop policy if exists applications_update_admin on public.organizer_applications;
create policy applications_update_admin on public.organizer_applications
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists seat_locks_select_own_or_event_owner on public.seat_locks;
create policy seat_locks_select_own_or_event_owner on public.seat_locks
for select to authenticated
using (
  user_id = auth.uid()
  or public.owns_event(event_id)
  or public.is_admin()
);

drop policy if exists seat_locks_cancel_own on public.seat_locks;
create policy seat_locks_cancel_own on public.seat_locks
for update to authenticated
using (user_id = auth.uid() and status = 'active')
with check (user_id = auth.uid());

drop policy if exists seat_locks_delete_own on public.seat_locks;
create policy seat_locks_delete_own on public.seat_locks
for delete to authenticated
using (user_id = auth.uid() and status = 'active');

drop policy if exists tickets_select_own_or_event_owner_or_admin on public.tickets;
create policy tickets_select_own_or_event_owner_or_admin on public.tickets
for select to authenticated
using (
  user_id = auth.uid()
  or public.owns_event(event_id)
  or public.is_admin()
);

drop policy if exists tickets_checkin_event_owner_or_admin on public.tickets;
create policy tickets_checkin_event_owner_or_admin on public.tickets
for update to authenticated
using (public.owns_event(event_id) or public.is_admin())
with check (public.owns_event(event_id) or public.is_admin());

create or replace function public.create_seat_lock(p_event_id text, p_quantity integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_event public.events%rowtype;
  v_sold integer;
  v_locked integer;
  v_lock public.seat_locks%rowtype;
begin
  if v_user is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 4 then
    raise exception 'Jumlah tiket harus 1 sampai 4.';
  end if;

  select * into v_event
  from public.events
  where id = p_event_id
  for update;

  if not found or v_event.status <> 'live' then
    raise exception 'Event tidak tersedia.';
  end if;

  update public.seat_locks
  set status = 'expired'
  where event_id = p_event_id and status = 'active' and expires_at <= now();

  select v_event.base_sold + count(*) into v_sold
  from public.tickets
  where event_id = p_event_id;

  select coalesce(sum(quantity), 0) into v_locked
  from public.seat_locks
  where event_id = p_event_id and status = 'active' and expires_at > now();

  if v_sold + v_locked + p_quantity > v_event.capacity then
    raise exception 'Kursi tidak cukup. Sisa % kursi.', greatest(v_event.capacity - v_sold - v_locked, 0);
  end if;

  insert into public.seat_locks (event_id, user_id, quantity, status, expires_at)
  values (p_event_id, v_user, p_quantity, 'active', now() + interval '10 minutes')
  returning * into v_lock;

  return jsonb_build_object(
    'lockId', v_lock.id,
    'eventId', v_lock.event_id,
    'quantity', v_lock.quantity,
    'expiresAt', v_lock.expires_at,
    'remaining', v_event.capacity - v_sold - v_locked - p_quantity
  );
end;
$$;

drop function if exists public.confirm_seat_lock(uuid);

create or replace function public.confirm_seat_lock(
  p_lock_id uuid,
  p_attendee_name text default null,
  p_attendee_email text default null,
  p_attendee_phone text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_lock public.seat_locks%rowtype;
  v_event_id text;
  v_profile public.profiles%rowtype;
  v_event public.events%rowtype;
  v_ticket public.tickets%rowtype;
  v_tickets jsonb := '[]'::jsonb;
  v_code text;
  i integer;
begin
  if v_user is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select event_id into v_event_id
  from public.seat_locks
  where id = p_lock_id;
  if not found then
    raise exception 'Lock kursi tidak ditemukan.';
  end if;

  select * into v_event from public.events where id = v_event_id for update;
  if not found then
    raise exception 'Event tiket tidak ditemukan.';
  end if;

  select * into v_lock
  from public.seat_locks
  where id = p_lock_id
  for update;
  if not found or (v_lock.user_id <> v_user and not public.is_admin()) then
    raise exception 'Lock kursi tidak ditemukan.';
  end if;

  if v_lock.status = 'confirmed' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', t.id,
      'ticketCode', t.ticket_code,
      'attendeeName', t.attendee_name,
      'attendeeEmail', t.attendee_email,
      'attendeePhone', t.attendee_phone
    )), '[]'::jsonb)
    into v_tickets
    from public.tickets t
    where t.order_id = v_lock.id::text;

    return jsonb_build_object(
      'orderId', v_lock.id,
      'eventId', v_lock.event_id,
      'quantity', v_lock.quantity,
      'tickets', v_tickets
    );
  end if;

  if v_lock.status <> 'active' or v_lock.expires_at <= now() then
    update public.seat_locks set status = 'expired' where id = v_lock.id and status = 'active';
    raise exception 'Lock kursi sudah kedaluwarsa.';
  end if;

  select * into v_profile from public.profiles where id = v_lock.user_id;

  update public.seat_locks set status = 'confirmed' where id = v_lock.id;

  for i in 1..v_lock.quantity loop
    v_code := 'LK' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    insert into public.tickets (
      user_id, event_id, order_id, ticket_code,
      attendee_name, attendee_email, attendee_phone
    ) values (
      v_lock.user_id,
      v_lock.event_id,
      v_lock.id::text,
      v_code,
      coalesce(nullif(trim(p_attendee_name), ''), nullif(v_profile.name, ''), 'Peserta'),
      coalesce(nullif(trim(p_attendee_email), ''), nullif(v_profile.email, ''), 'peserta@lockitin.id'),
      coalesce(nullif(trim(p_attendee_phone), ''), '')
    )
    returning * into v_ticket;

    v_tickets := v_tickets || jsonb_build_array(jsonb_build_object(
      'id', v_ticket.id,
      'ticketCode', v_ticket.ticket_code,
      'attendeeName', v_ticket.attendee_name,
      'attendeeEmail', v_ticket.attendee_email,
      'attendeePhone', v_ticket.attendee_phone
    ));
  end loop;

  return jsonb_build_object(
    'orderId', v_lock.id,
    'eventId', v_lock.event_id,
    'quantity', v_lock.quantity,
    'tickets', v_tickets,
    'eventTitle', v_event.title,
    'eventDate', v_event.date,
    'eventTime', v_event.time,
    'eventVenue', v_event.venue,
    'eventArea', v_event.area
  );
end;
$$;

create or replace function public.review_organizer_application(
  p_application_id uuid,
  p_approve boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_application public.organizer_applications%rowtype;
  v_organizer_id text;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN';
  end if;

  select * into v_application
  from public.organizer_applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'Pengajuan tidak ditemukan.';
  end if;

  if v_application.status <> 'pending' then
    raise exception 'Pengajuan sudah diproses.';
  end if;

  if not p_approve then
    update public.organizer_applications
    set status = 'rejected', reviewed_at = now()
    where id = p_application_id;
    return jsonb_build_object('status', 'rejected');
  end if;

  select o.id into v_organizer_id
  from public.organizers o
  where o.owner_user_id = v_application.user_id;

  if v_organizer_id is null then
    v_organizer_id := 'org-' || substr(replace(v_application.id::text, '-', ''), 1, 10);
    insert into public.organizers (id, owner_user_id, name, handle, plan, kyc_status, highlight_credits, banner_credits)
    values (v_organizer_id, v_application.user_id, v_application.community_name, v_application.handle, 'Starter', 'pending', 1, 0);
  end if;

  update public.organizer_applications
  set status = 'approved', reviewed_at = now()
  where id = p_application_id;

  update public.profiles
  set role = 'organizer'
  where id = v_application.user_id and role = 'user';

  return jsonb_build_object('status', 'approved', 'organizerId', v_organizer_id);
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.guard_profile_update() from public, anon, authenticated;
revoke all on function public.guard_organizer_update() from public, anon, authenticated;
revoke all on function public.guard_event_write() from public, anon, authenticated;
revoke all on function public.guard_application_write() from public, anon, authenticated;
revoke all on function public.guard_seat_lock_update() from public, anon, authenticated;
revoke all on function public.guard_ticket_update() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.create_seat_lock(text, integer) from public, anon;
revoke all on function public.confirm_seat_lock(uuid, text, text, text) from public, anon;
revoke all on function public.review_organizer_application(uuid, boolean) from public, anon;

grant execute on function public.create_seat_lock(text, integer) to authenticated;
grant execute on function public.confirm_seat_lock(uuid, text, text, text) to authenticated;
grant execute on function public.review_organizer_application(uuid, boolean) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.event_ticket_stats(text[]) to anon, authenticated;
grant execute on function public.is_organizer() to authenticated;
grant execute on function public.owns_event(text) to authenticated;
grant execute on function public.event_organizer_id(text) to authenticated;
