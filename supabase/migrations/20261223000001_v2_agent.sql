-- Migration: v2_agent.sql
-- Date: 2026-12-23
-- Description: Create tables for Agen Isi Kursi, mandate, messages, escalations, and consent

-- 1. Agent mandates (per-event config and active state)
create table if not exists public.agent_mandates (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events(id) on delete cascade,
  is_active boolean not null default true,
  auto_qa boolean not null default true,
  auto_followup boolean not null default false,
  auto_followup_max_messages integer not null default 2,
  allow_draft_promo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(event_id)
);

-- 2. Agent messages (drafts, approved messages, and logs)
create table if not exists public.agent_messages (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events(id) on delete cascade,
  message_type text not null check (message_type in ('promo_draft', 'followup_draft', 'system_notice')),
  content text not null,
  recipients jsonb not null default '[]'::jsonb, -- array of user ids or emails
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected', 'sent')),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Agent conversations (participant Q&A log)
create table if not exists public.agent_conversations (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events(id) on delete cascade,
  user_id uuid references public.profiles(id),
  user_name text,
  user_message text not null,
  agent_response text not null,
  confidence_score float not null default 1.0,
  escalated boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Escalations (queue for human support)
create table if not exists public.escalations (
  id uuid primary key default gen_random_uuid(),
  event_id text references public.events(id) on delete cascade,
  user_id uuid references public.profiles(id),
  user_name text not null,
  user_email text,
  topic text not null, -- e.g. 'refund', 'dispute', 'general', 'out_of_scope'
  reason text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  assigned_to uuid references public.profiles(id),
  response_note text,
  resolved_at timestamptz,
  deadline_at timestamptz not null default (now() + interval '12 hours'),
  created_at timestamptz not null default now()
);

-- 5. Consents (user opt-in for promo messages)
create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  channel text not null check (channel in ('email', 'whatsapp', 'platform')),
  granted boolean not null default false,
  granted_at timestamptz,
  revoked_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, channel)
);

-- RLS Policies (simplified for demo / RPC access)
alter table public.agent_mandates enable row level security;
alter table public.agent_messages enable row level security;
alter table public.agent_conversations enable row level security;
alter table public.escalations enable row level security;
alter table public.consents enable row level security;

-- Admin and organizer full access to mandates/messages for their events
create policy "Allow read agent mandates" on public.agent_mandates for select using (true);
create policy "Allow read agent messages" on public.agent_messages for select using (true);
create policy "Allow read escalations" on public.escalations for select using (true);
create policy "Allow read consents" on public.consents for select using (true);
