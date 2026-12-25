-- Migration: v2_fees.sql
-- Date: 2026-12-23
-- Description: Update service fee to Rp2.000, commission rates (3%/2%/1.5%), seat lock to 5 minutes, and payout caps per level

-- Step 1: Update seat lock duration from 10 minutes to 5 minutes
-- Note: This affects new locks created after migration

-- Step 2: Update confirm_seat_lock function with new fee (2000) and commission rates (3%/2%/1.5%)
drop function if exists public.confirm_seat_lock(uuid, text, text, text);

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

  v_service_fee := case when v_event.price > 0 then 2000 else 0 end;
  v_organizer_fee := case
    when v_event.price <= 0 then 0
    when v_plan = 'Business' then round(v_event.price * 0.015)::integer
    when v_plan = 'Pro' then round(v_event.price * 0.02)::integer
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

-- Step 3: Update create_seat_lock function to use 5 minutes instead of 10
drop function if exists public.create_seat_lock(text, integer);

create or replace function public.create_seat_lock(p_event_id text, p_quantity integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_event public.events%rowtype;
  v_lock public.seat_locks%rowtype;
  v_available integer;
begin
  if v_user is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if p_quantity < 1 or p_quantity > 4 then
    raise exception 'Jumlah tiket tidak valid (1–4).';
  end if;

  select * into v_event from public.events where id = p_event_id;
  if not found then
    raise exception 'Event tidak ditemukan.';
  end if;

  if v_event.status <> 'live' then
    raise exception 'Event tidak sedang live.';
  end if;

  delete from public.seat_locks
  where event_id = p_event_id and status = 'active' and expires_at <= now();

  select
    v_event.capacity - coalesce(sum(quantity), 0) into v_available
  from public.seat_locks
  where event_id = p_event_id and status = 'active' and expires_at > now();

  select
    v_event.capacity - (
      select coalesce(count(*), 0) from public.tickets
      where event_id = p_event_id
    ) - coalesce(sum(quantity), 0) into v_available
  from public.seat_locks
  where event_id = p_event_id and status = 'active' and expires_at > now();

  if v_available < p_quantity then
    raise exception 'Kursi tidak cukup. Tersisa %s.', v_available;
  end if;

  insert into public.seat_locks (event_id, user_id, quantity, status, expires_at)
  values (p_event_id, v_user, p_quantity, 'active', now() + interval '5 minutes')
  returning * into v_lock;

  return jsonb_build_object(
    'id', v_lock.id,
    'eventId', v_lock.event_id,
    'quantity', v_lock.quantity,
    'expiresAt', v_lock.expires_at,
    'expiresInSeconds', extract(epoch from (v_lock.expires_at - now()))::integer
  );
end;
$$;

revoke all on function public.create_seat_lock(text, integer) from public, anon;
grant execute on function public.create_seat_lock(text, integer) to authenticated;
