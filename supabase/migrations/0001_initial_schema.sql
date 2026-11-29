-- LingoCards Phase 1 (+ Phase 2 ready) Schema
-- Run this in your Supabase project's SQL Editor.

create extension if not exists pgcrypto;

-- 1. Helper: generate human-friendly share codes like "ABCD-42" (avoiding ambiguous 0/O/1/I)
create or replace function public.generate_share_code()
returns text
language plpgsql
as $$
declare
  letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  digits  constant text := '23456789';
  code    text := '';
  i       int;
begin
  for i in 1..4 loop
    code := code || substr(letters, 1 + floor(random() * length(letters))::int, 1);
  end loop;
  code := code || '-';
  for i in 1..2 loop
    code := code || substr(digits, 1 + floor(random() * length(digits))::int, 1);
  end loop;
  return code;
end;
$$;

-- 2. Decks table (owned by authenticated parent/teacher)
create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 100),
  language text not null check (char_length(trim(language)) between 1 and 50),
  share_code text not null unique default public.generate_share_code(),
  is_shareable boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_decks_owner_id on public.decks(owner_id);
create index if not exists idx_decks_share_code on public.decks(upper(share_code));

-- 3. Cards table
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.decks(id) on delete cascade,
  word_native text not null check (char_length(trim(word_native)) between 1 and 200),
  word_translation text not null check (char_length(trim(word_translation)) between 1 and 200),
  emoji text check (emoji is null or char_length(emoji) <= 16),
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_cards_deck_id on public.cards(deck_id, position);

-- 4. Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_decks_updated_at on public.decks;
create trigger trg_decks_updated_at
  before update on public.decks
  for each row
  execute function public.set_updated_at();

-- 5. Row Level Security (RLS)
alter table public.decks enable row level security;
alter table public.cards enable row level security;

-- Decks: owners have full access to their own decks
drop policy if exists "Owners can select own decks" on public.decks;
create policy "Owners can select own decks"
  on public.decks for select
  to authenticated
  using (auth.uid() = owner_id);

drop policy if exists "Owners can insert own decks" on public.decks;
create policy "Owners can insert own decks"
  on public.decks for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can update own decks" on public.decks;
create policy "Owners can update own decks"
  on public.decks for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can delete own decks" on public.decks;
create policy "Owners can delete own decks"
  on public.decks for delete
  to authenticated
  using (auth.uid() = owner_id);

-- Cards: owners have full access to cards belonging to their own decks
drop policy if exists "Owners can select own cards" on public.cards;
create policy "Owners can select own cards"
  on public.cards for select
  to authenticated
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id and d.owner_id = auth.uid()
    )
  );

drop policy if exists "Owners can insert own cards" on public.cards;
create policy "Owners can insert own cards"
  on public.cards for insert
  to authenticated
  with check (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id and d.owner_id = auth.uid()
    )
  );

drop policy if exists "Owners can update own cards" on public.cards;
create policy "Owners can update own cards"
  on public.cards for update
  to authenticated
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id and d.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id and d.owner_id = auth.uid()
    )
  );

drop policy if exists "Owners can delete own cards" on public.cards;
create policy "Owners can delete own cards"
  on public.cards for delete
  to authenticated
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id and d.owner_id = auth.uid()
    )
  );

-- 6. Safe public lookup RPC by exact share_code (prevents listing/scraping all decks)
create or replace function public.get_deck_by_share_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deck record;
  v_cards jsonb;
begin
  if p_code is null or char_length(trim(p_code)) < 4 then
    return null;
  end if;

  select id, title, language, share_code, updated_at
  into v_deck
  from public.decks
  where upper(share_code) = upper(trim(p_code))
    and is_shareable = true
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'wordNative', c.word_native,
        'wordTranslation', c.word_translation,
        'emoji', c.emoji
      )
      order by c.position asc, c.created_at asc
    ),
    '[]'::jsonb
  )
  into v_cards
  from public.cards c
  where c.deck_id = v_deck.id;

  return jsonb_build_object(
    'schemaVersion', 1,
    'title', v_deck.title,
    'language', v_deck.language,
    'shareCode', v_deck.share_code,
    'updatedAt', v_deck.updated_at,
    'cards', v_cards
  );
end;
$$;

revoke all on function public.get_deck_by_share_code(text) from public;
grant execute on function public.get_deck_by_share_code(text) to anon, authenticated;
