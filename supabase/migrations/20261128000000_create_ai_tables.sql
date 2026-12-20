-- Rainbo AI foundation tables (additive). Follows existing RLS/security patterns.
-- Stores minimal operational metadata; do not store raw sensitive chat content by default.

create table if not exists public.ai_sources (
  id text primary key,
  title text not null,
  url text,
  publisher text not null,
  source_type text not null,
  verification_status text not null default 'needs_review' check (verification_status in ('verified','needs_review','unverified')),
  last_reviewed date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_documents (
  id text primary key,
  source_id text references public.ai_sources(id) on delete set null,
  title text not null,
  path text,
  doc_type text not null default 'markdown',
  version text,
  verification_status text not null default 'needs_review' check (verification_status in ('verified','needs_review','unverified')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_chunks (
  id text primary key,
  document_id text references public.ai_documents(id) on delete cascade,
  chunk_index integer not null default 0,
  section text,
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  embedding jsonb, -- placeholder for future vector/embedding pipeline
  created_at timestamptz not null default now()
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  channel text not null default 'web',
  language text,
  district text,
  consent_to_store boolean not null default false,
  risk_level text not null default 'low' check (risk_level in ('low','medium','high','critical')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content_redacted text, -- store redacted/minimal content only when consented
  safety_flags jsonb not null default '[]'::jsonb,
  citations jsonb not null default '[]'::jsonb,
  model_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_feedback (
  id bigint generated always as identity primary key,
  conversation_id uuid references public.ai_conversations(id) on delete set null,
  message_id bigint references public.ai_messages(id) on delete set null,
  rating smallint check (rating between 1 and 5),
  helpful boolean,
  comment_redacted text,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_safety_events (
  id bigint generated always as identity primary key,
  conversation_id uuid references public.ai_conversations(id) on delete set null,
  event_type text not null,
  risk_level text not null default 'low' check (risk_level in ('low','medium','high','critical')),
  details_redacted jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- updated_at triggers
drop trigger if exists ai_sources_set_updated_at on public.ai_sources;
create trigger ai_sources_set_updated_at before update on public.ai_sources
for each row execute function public.set_updated_at();

drop trigger if exists ai_documents_set_updated_at on public.ai_documents;
create trigger ai_documents_set_updated_at before update on public.ai_documents
for each row execute function public.set_updated_at();

drop trigger if exists ai_conversations_set_updated_at on public.ai_conversations;
create trigger ai_conversations_set_updated_at before update on public.ai_conversations
for each row execute function public.set_updated_at();

-- RLS
alter table public.ai_sources enable row level security;
alter table public.ai_documents enable row level security;
alter table public.ai_chunks enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_feedback enable row level security;
alter table public.ai_safety_events enable row level security;

-- Read access for verified knowledge metadata/content can be granted via service/admin flows.
-- Default: admin only. (Public chat should use server-side vetted responses, not direct table reads.)
drop policy if exists ai_sources_admin_all on public.ai_sources;
create policy ai_sources_admin_all on public.ai_sources for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists ai_documents_admin_all on public.ai_documents;
create policy ai_documents_admin_all on public.ai_documents for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists ai_chunks_admin_all on public.ai_chunks;
create policy ai_chunks_admin_all on public.ai_chunks for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists ai_conversations_select_own_or_admin on public.ai_conversations;
create policy ai_conversations_select_own_or_admin on public.ai_conversations
for select using (public.is_admin() or (user_id is not null and user_id = auth.uid()));
drop policy if exists ai_conversations_insert_own_or_anon on public.ai_conversations;
create policy ai_conversations_insert_own_or_anon on public.ai_conversations
for insert with check (public.is_admin() or user_id is null or user_id = auth.uid());
drop policy if exists ai_conversations_admin_all on public.ai_conversations;
create policy ai_conversations_admin_all on public.ai_conversations for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists ai_messages_select_admin_or_owner on public.ai_messages;
create policy ai_messages_select_admin_or_owner on public.ai_messages
for select using (
  public.is_admin() or exists (
    select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()
  )
);
drop policy if exists ai_messages_insert_admin_or_owner on public.ai_messages;
create policy ai_messages_insert_admin_or_owner on public.ai_messages
for insert with check (
  public.is_admin() or exists (
    select 1 from public.ai_conversations c where c.id = conversation_id and (c.user_id is null or c.user_id = auth.uid())
  )
);
drop policy if exists ai_messages_admin_all on public.ai_messages;
create policy ai_messages_admin_all on public.ai_messages for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists ai_feedback_admin_all on public.ai_feedback;
create policy ai_feedback_admin_all on public.ai_feedback for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists ai_feedback_insert_any_consented on public.ai_feedback;
create policy ai_feedback_insert_any_consented on public.ai_feedback for insert with check (true);

drop policy if exists ai_safety_events_admin_all on public.ai_safety_events;
create policy ai_safety_events_admin_all on public.ai_safety_events for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists ai_safety_events_insert_server on public.ai_safety_events;
create policy ai_safety_events_insert_server on public.ai_safety_events for insert with check (true);

grant select on public.ai_sources, public.ai_documents, public.ai_chunks to authenticated;
grant all on public.ai_sources, public.ai_documents, public.ai_chunks, public.ai_conversations, public.ai_messages, public.ai_feedback, public.ai_safety_events to service_role;
