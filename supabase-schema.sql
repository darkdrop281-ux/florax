create table if not exists public.florax_store (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Keep this table inaccessible to the browser. The Vercel API uses the service-role key server-side.
alter table public.florax_store enable row level security;

insert into storage.buckets (id, name, public) values ('products','products',true)
on conflict (id) do nothing;

-- No public RLS policies are created intentionally.
