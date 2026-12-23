-- Revenue model v3: paket Gratis/Pro/Business, level kepercayaan, dan snapshot biaya tiket.

alter table public.organizers drop constraint if exists organizers_plan_check;
update public.organizers set plan = 'Gratis' where plan = 'Starter';
alter table public.organizers alter column plan set default 'Gratis';
alter table public.organizers
  add constraint organizers_plan_check check (plan in ('Gratis', 'Pro', 'Business'));

alter table public.organizers
  add column if not exists trust_level integer not null default 0;

alter table public.organizers drop constraint if exists organizers_trust_level_check;
alter table public.organizers
  add constraint organizers_trust_level_check check (trust_level between 0 and 3);

update public.organizers
set trust_level = case
  when kyc_status <> 'verified' then 0
  when plan = 'Business' then 3
  when plan = 'Pro' then 2
  else 1
end
where trust_level = 0;

create or replace function public.guard_organizer_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null
     and auth.uid() = old.owner_user_id
     and not public.is_admin() then
    if new.owner_user_id is distinct from old.owner_user_id
       or new.kyc_status is distinct from old.kyc_status
       or new.plan is distinct from old.plan
       or new.trust_level is distinct from old.trust_level
       or new.highlight_credits is distinct from old.highlight_credits
       or new.banner_credits is distinct from old.banner_credits then
      raise exception 'Kolom tersebut hanya dapat diubah admin.';
    end if;
  end if;
  return new;
end;
$$;

-- Snapshot biaya per tiket: harga tiket, biaya layanan pembeli, dan komisi organizer.
alter table public.tickets
  add column if not exists price_paid integer not null default 0;
alter table public.tickets
  add column if not exists service_fee integer not null default 0;
alter table public.tickets
  add column if not exists organizer_fee integer not null default 0;

alter table public.tickets drop constraint if exists tickets_price_paid_check;
alter table public.tickets
  add constraint tickets_price_paid_check check (price_paid >= 0);
alter table public.tickets drop constraint if exists tickets_service_fee_check;
alter table public.tickets
  add constraint tickets_service_fee_check check (service_fee >= 0);
alter table public.tickets drop constraint if exists tickets_organizer_fee_check;
alter table public.tickets
  add constraint tickets_organizer_fee_check check (organizer_fee >= 0);

update public.tickets t
set
  price_paid = e.price,
  service_fee = case when e.price > 0 then 1500 else 0 end,
  organizer_fee = case
    when e.price <= 0 then 0
    when o.plan = 'Business' then 0
    when o.plan = 'Pro' then round(e.price * 0.01)::integer
    else round(e.price * 0.03)::integer
  end
from public.events e
join public.organizers o on o.id = e.organizer_id
where t.event_id = e.id
  and t.price_paid = 0
  and t.service_fee = 0
  and t.organizer_fee = 0;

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
       or new.attendee_phone is distinct from old.attendee_phone
       or new.price_paid is distinct from old.price_paid
       or new.service_fee is distinct from old.service_fee
       or new.organizer_fee is distinct from old.organizer_fee then
      raise exception 'Hanya status check-in yang dapat diubah.';
    end if;
  end if;
  return new;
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
  v_plan text := 'Gratis';
  v_ticket public.tickets%rowtype;
  v_tickets jsonb := '[]'::jsonb;
  v_code text;
  v_service_fee integer := 0;
  v_organizer_fee integer := 0;
  v_subtotal integer := 0;
  v_service_total integer := 0;
  v_commission_total integer := 0;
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
    select
      coalesce(jsonb_agg(jsonb_build_object(
        'id', t.id,
        'ticketCode', t.ticket_code,
        'attendeeName', t.attendee_name,
        'attendeeEmail', t.attendee_email,
        'attendeePhone', t.attendee_phone
      )), '[]'::jsonb),
      coalesce(sum(t.price_paid), 0)::integer,
      coalesce(sum(t.service_fee), 0)::integer,
      coalesce(sum(t.organizer_fee), 0)::integer
    into v_tickets, v_subtotal, v_service_total, v_commission_total
    from public.tickets t
    where t.order_id = v_lock.id::text;

    return jsonb_build_object(
      'orderId', v_lock.id,
      'eventId', v_lock.event_id,
      'quantity', v_lock.quantity,
      'tickets', v_tickets,
      'subtotal', v_subtotal,
      'serviceFee', v_service_total,
      'total', v_subtotal + v_service_total,
      'organizerCommission', v_commission_total
    );
  end if;

  if v_lock.status <> 'active' or v_lock.expires_at <= now() then
    update public.seat_locks set status = 'expired' where id = v_lock.id and status = 'active';
    raise exception 'Lock kursi sudah kedaluwarsa.';
  end if;

  select * into v_profile from public.profiles where id = v_lock.user_id;

  select coalesce(o.plan, 'Gratis') into v_plan
  from public.organizers o
  where o.id = v_event.organizer_id;

  v_service_fee := case when v_event.price > 0 then 1500 else 0 end;
  v_organizer_fee := case
    when v_event.price <= 0 then 0
    when v_plan = 'Business' then 0
    when v_plan = 'Pro' then round(v_event.price * 0.01)::integer
    else round(v_event.price * 0.03)::integer
  end;

  update public.seat_locks set status = 'confirmed' where id = v_lock.id;

  for i in 1..v_lock.quantity loop
    v_code := 'LK' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    insert into public.tickets (
      user_id, event_id, order_id, ticket_code,
      attendee_name, attendee_email, attendee_phone,
      price_paid, service_fee, organizer_fee
    ) values (
      v_lock.user_id,
      v_lock.event_id,
      v_lock.id::text,
      v_code,
      coalesce(nullif(trim(p_attendee_name), ''), nullif(v_profile.name, ''), 'Peserta'),
      coalesce(nullif(trim(p_attendee_email), ''), nullif(v_profile.email, ''), 'peserta@lockitin.id'),
      coalesce(nullif(trim(p_attendee_phone), ''), ''),
      v_event.price,
      v_service_fee,
      v_organizer_fee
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
    'subtotal', v_event.price * v_lock.quantity,
    'serviceFee', v_service_fee * v_lock.quantity,
    'total', (v_event.price + v_service_fee) * v_lock.quantity,
    'organizerCommission', v_organizer_fee * v_lock.quantity,
    'eventTitle', v_event.title,
    'eventDate', v_event.date,
    'eventTime', v_event.time,
    'eventVenue', v_event.venue,
    'eventArea', v_event.area
  );
end;
$$;

revoke all on function public.confirm_seat_lock(uuid, text, text, text) from public, anon;
grant execute on function public.confirm_seat_lock(uuid, text, text, text) to authenticated;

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
    insert into public.organizers (id, owner_user_id, name, handle, plan, kyc_status, trust_level, highlight_credits, banner_credits)
    values (v_organizer_id, v_application.user_id, v_application.community_name, v_application.handle, 'Gratis', 'pending', 0, 0, 0);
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

revoke all on function public.review_organizer_application(uuid, boolean) from public, anon;
grant execute on function public.review_organizer_application(uuid, boolean) to authenticated;
