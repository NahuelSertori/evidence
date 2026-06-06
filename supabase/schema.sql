-- Evidence PM — schema para Supabase (Track 1: PM Digital por Chat)
-- Pega esto en el SQL editor del proyecto Supabase nuevo.

create extension if not exists "pgcrypto";

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique not null default substr(md5(random()::text), 1, 6),
  whatsapp_group_id text,
  created_at timestamptz default now()
);

alter table organizations add column if not exists whatsapp_group_id text;

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  user_id uuid,
  name text not null,
  email text,
  whatsapp_id text,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz default now()
);

alter table members add column if not exists whatsapp_id text;
create index if not exists members_org_whatsapp_idx on members(org_id, whatsapp_id);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  title text not null,
  description text,
  assignee_id uuid references members(id) on delete set null,
  created_by uuid references members(id) on delete set null,
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'done')),
  priority text not null default 'normal' check (priority in ('normal', 'urgent')),
  project text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

create index if not exists tasks_org_status_idx on tasks(org_id, status);
create index if not exists tasks_org_assignee_idx on tasks(org_id, assignee_id);
create index if not exists tasks_org_due_idx on tasks(org_id, due_date);

create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  title text not null,
  due_date date not null,
  recurrence text not null default 'once' check (recurrence in ('once', 'weekly', 'monthly', 'quarterly', 'yearly')),
  completed boolean not null default false,
  created_at timestamptz default now()
);

create index if not exists reminders_org_due_idx on reminders(org_id, due_date);

create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  provider text not null check (provider in ('trello', 'asana', 'slack', 'whatsapp')),
  credentials jsonb not null default '{}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  connected_at timestamptz default now(),
  unique (org_id, provider)
);

-- ============================================================================
-- Seed demo (organización + 3 miembros + tareas de muestra)
-- org_id fijo para hardcodear en .env como NEXT_PUBLIC_DEMO_ORG_ID
-- ============================================================================

insert into organizations (id, name, invite_code)
values ('11111111-1111-1111-1111-111111111111', 'Asociación Civil Demo', 'demo01')
on conflict (id) do nothing;

insert into members (id, org_id, name, email, role) values
  ('22222222-2222-2222-2222-222222222221', '11111111-1111-1111-1111-111111111111', 'Ana',   'ana@demo.org',   'admin'),
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Lucas', 'lucas@demo.org', 'member'),
  ('22222222-2222-2222-2222-222222222223', '11111111-1111-1111-1111-111111111111', 'Sofía', 'sofia@demo.org', 'member')
on conflict (id) do nothing;

insert into tasks (org_id, title, assignee_id, due_date, priority, project, status) values
  ('11111111-1111-1111-1111-111111111111', 'Mandar reporte de impacto Q2',          '22222222-2222-2222-2222-222222222221', current_date + 3, 'urgent', 'Reportes',     'pending'),
  ('11111111-1111-1111-1111-111111111111', 'Renovar certificado web institucional', '22222222-2222-2222-2222-222222222222', current_date + 7, 'urgent', 'Operaciones',  'pending'),
  ('11111111-1111-1111-1111-111111111111', 'Coordinar taller con escuela 23',       '22222222-2222-2222-2222-222222222223', current_date + 5, 'normal', 'Talleres',     'in_progress'),
  ('11111111-1111-1111-1111-111111111111', 'Cargar planilla de asistencia abril',   '22222222-2222-2222-2222-222222222223', current_date - 2, 'normal', 'Administrativo','pending'),
  ('11111111-1111-1111-1111-111111111111', 'Reunión con financiador',               '22222222-2222-2222-2222-222222222221', current_date + 10, 'normal', 'Reportes',    'pending')
on conflict do nothing;

insert into reminders (org_id, title, due_date, recurrence) values
  ('11111111-1111-1111-1111-111111111111', 'Renovación certificado web', current_date + 30, 'yearly'),
  ('11111111-1111-1111-1111-111111111111', 'Pago monotributo',           current_date + 12, 'monthly')
on conflict do nothing;
