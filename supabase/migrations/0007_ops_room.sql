-- Operations room: marketplace orders (filled each morning by a scheduled
-- Claude task that reads the order e-mails from Gmail) and a simple daily
-- task list. Shared by every signed-in user of the app, like trend reports.
--
-- Run once in the Supabase SQL Editor.

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('trendyol', 'noon', 'amazon')),
  order_number text not null,
  order_date timestamptz not null,
  ship_by date,
  product text not null,
  sku text,
  quantity int not null default 1 check (quantity > 0),
  amount numeric(12, 2),
  currency text,
  status text not null default 'new' check (status in ('new', 'cancelled')),
  source_message_id text,
  created_at timestamptz not null default now(),
  unique (platform, order_number, product)
);

create index orders_order_date_idx on public.orders (order_date desc);

alter table public.orders enable row level security;

create policy "orders_select_authenticated" on public.orders
  for select to authenticated using (true);

create table public.ops_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  done boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  done_at timestamptz
);

alter table public.ops_tasks enable row level security;

create policy "ops_tasks_all_authenticated" on public.ops_tasks
  for all to authenticated using (true) with check (true);
