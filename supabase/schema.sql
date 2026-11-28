-- =====================================================================
-- Zavello · esquema do banco (Supabase / Postgres)
-- Rode este arquivo inteiro no SQL Editor do Supabase, uma única vez.
-- Pode ser rodado de novo: usa "if not exists" e recria políticas.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Perfis (um por usuário do Auth)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null default 'Novo perfil' check (char_length(name) between 1 and 60),
  handle      text not null unique check (handle ~ '^[a-z0-9._]{3,24}$'),
  bio         text not null default '' check (char_length(bio) <= 200),
  city        text not null default '' check (char_length(city) <= 80),
  avatar_url  text,
  cover_url   text,
  created_at  timestamptz not null default now()
);

-- Cria o perfil automaticamente quando alguém se cadastra
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  base text;
  candidate text;
begin
  base := lower(regexp_replace(split_part(coalesce(new.email, 'usuario'), '@', 1), '[^a-z0-9]', '', 'g'));
  if char_length(base) < 3 then base := 'usuario'; end if;
  base := left(base, 18);
  candidate := base;
  while exists (select 1 from public.profiles where handle = candidate) loop
    candidate := base || floor(random() * 9000 + 1000)::int;
  end loop;
  insert into public.profiles (id, name, handle)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'name', ''), 'Novo perfil'), candidate);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Lojas (um perfil pode ter uma loja). Endereço completo fica separado
-- e só o dono lê; aqui ficam só bairro e cidade, que são públicos.
-- ---------------------------------------------------------------------
create table if not exists public.stores (
  owner_id     uuid primary key references public.profiles(id) on delete cascade,
  name         text not null check (char_length(name) between 3 and 60),
  segment      text not null default 'Outros',
  description  text not null default '' check (char_length(description) <= 300),
  phone        text not null default '',
  district     text not null default '',
  city         text not null default '',
  uf           text not null default '' check (uf = '' or uf ~ '^[A-Z]{2}$'),
  created_at   timestamptz not null default now()
);

create table if not exists public.store_addresses (
  owner_id    uuid primary key references public.stores(owner_id) on delete cascade,
  cep         text not null check (cep ~ '^[0-9]{5}-[0-9]{3}$'),
  street      text not null,
  number      text not null,
  complement  text not null default '',
  district    text not null,
  city        text not null,
  uf          text not null check (uf ~ '^[A-Z]{2}$'),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Assinatura ZavelloPro. Só o servidor (gateway, com a service_role)
-- pode criar ou mudar: o usuário não consegue se dar o plano sozinho.
-- ---------------------------------------------------------------------
create table if not exists public.subscriptions (
  user_id             uuid primary key references public.profiles(id) on delete cascade,
  plan                text not null default 'pro',
  status              text not null check (status in ('active', 'past_due', 'canceled')),
  started_at          timestamptz not null default now(),
  current_period_end  timestamptz
);

create or replace function public.is_pro(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = uid and s.status = 'active'
      and (s.current_period_end is null or s.current_period_end > now())
  );
$$;

-- Interesse no plano enquanto o pagamento não está disponível
create table if not exists public.pro_interest (
  user_id     uuid primary key references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Produtos (estoque da loja)
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.stores(owner_id) on delete cascade,
  name         text not null check (char_length(name) between 3 and 80),
  price        numeric(12,2) not null check (price > 0),
  stock        integer not null default 1 check (stock >= 0),
  sku          text not null default '',
  category     text not null default 'Outros',
  condition    text not null default 'Novo' check (condition in ('Novo', 'Usado')),
  description  text not null default '' check (char_length(description) <= 2000),
  photos       text[] not null default '{}',
  created_at   timestamptz not null default now()
);
create index if not exists products_owner_idx on public.products(owner_id);
create index if not exists products_created_idx on public.products(created_at desc);

-- ---------------------------------------------------------------------
-- Promoções
-- ---------------------------------------------------------------------
create table if not exists public.promotions (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references public.stores(owner_id) on delete cascade,
  name          text not null check (char_length(name) between 3 and 60),
  pct           integer not null check (pct between 1 and 90),
  starts_on     date not null,
  ends_on       date not null,
  all_products  boolean not null default true,
  product_ids   uuid[] not null default '{}',
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create index if not exists promotions_owner_idx on public.promotions(owner_id);

-- ---------------------------------------------------------------------
-- Vídeos (Para Você) e curtidas
-- ---------------------------------------------------------------------
create table if not exists public.videos (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.profiles(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  caption      text not null default '' check (char_length(caption) <= 300),
  video_url    text,
  likes_count  integer not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists videos_created_idx on public.videos(created_at desc);

create table if not exists public.video_likes (
  video_id    uuid not null references public.videos(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (video_id, user_id)
);

create or replace function public.sync_video_likes()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update public.videos set likes_count = likes_count + 1 where id = new.video_id;
  else
    update public.videos set likes_count = greatest(likes_count - 1, 0) where id = old.video_id;
  end if;
  return null;
end $$;
drop trigger if exists video_likes_count on public.video_likes;
create trigger video_likes_count after insert or delete on public.video_likes
  for each row execute function public.sync_video_likes();

-- ---------------------------------------------------------------------
-- Seguidores
-- ---------------------------------------------------------------------
create table if not exists public.follows (
  follower_id   uuid not null references public.profiles(id) on delete cascade,
  following_id  uuid not null references public.profiles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- ---------------------------------------------------------------------
-- Comunidades (grupos)
-- ---------------------------------------------------------------------
create table if not exists public.groups (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.profiles(id) on delete cascade,
  name         text not null check (char_length(name) between 3 and 50),
  description  text not null default '' check (char_length(description) <= 200),
  created_at   timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id   uuid not null references public.groups(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.group_posts (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.groups(id) on delete cascade,
  author_id   uuid not null references public.profiles(id) on delete cascade,
  body        text not null default '' check (char_length(body) <= 2000),
  product_id  uuid references public.products(id) on delete set null,
  created_at  timestamptz not null default now(),
  check (char_length(body) > 0 or product_id is not null)
);
create index if not exists group_posts_group_idx on public.group_posts(group_id, created_at desc);

-- Quem cria o grupo entra nele automaticamente
create or replace function public.join_own_group()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.group_members (group_id, user_id) values (new.id, new.owner_id)
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists group_owner_joins on public.groups;
create trigger group_owner_joins after insert on public.groups
  for each row execute function public.join_own_group();

-- ---------------------------------------------------------------------
-- Chat privado (conversa entre comprador e loja)
-- ---------------------------------------------------------------------
create table if not exists public.conversations (
  id               uuid primary key default gen_random_uuid(),
  buyer_id         uuid not null references public.profiles(id) on delete cascade,
  seller_id        uuid not null references public.profiles(id) on delete cascade,
  product_id       uuid references public.products(id) on delete set null,
  last_message_at  timestamptz not null default now(),
  buyer_read_at    timestamptz not null default now(),
  seller_read_at   timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  check (buyer_id <> seller_id)
);
create unique index if not exists conversations_pair_idx
  on public.conversations(buyer_id, seller_id, coalesce(product_id, '00000000-0000-0000-0000-000000000000'::uuid));

create table if not exists public.messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations(id) on delete cascade,
  sender_id        uuid not null references public.profiles(id) on delete cascade,
  body             text not null check (char_length(body) between 1 and 2000),
  created_at       timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages(conversation_id, created_at);

create or replace function public.is_participant(conv uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.conversations c
                 where c.id = conv and auth.uid() in (c.buyer_id, c.seller_id));
$$;

-- Marca a conversa como lida por quem chamou (sem dar permissão de editar a conversa)
create or replace function public.mark_read(conv uuid)
returns void language sql security definer set search_path = public as $$
  update public.conversations
     set buyer_read_at  = case when buyer_id  = auth.uid() then now() else buyer_read_at end,
         seller_read_at = case when seller_id = auth.uid() then now() else seller_read_at end
   where id = conv and auth.uid() in (buyer_id, seller_id);
$$;

create or replace function public.touch_conversation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end $$;
drop trigger if exists messages_touch on public.messages;
create trigger messages_touch after insert on public.messages
  for each row execute function public.touch_conversation();

-- ---------------------------------------------------------------------
-- Pagamentos (escritos só pelo gateway, com a service_role)
-- ---------------------------------------------------------------------
create table if not exists public.payments (
  id           text primary key,                -- id do pagamento no gateway
  seller_id    uuid not null references public.profiles(id) on delete cascade,
  amount       numeric(12,2) not null check (amount >= 0),
  fee          numeric(12,2) not null default 0 check (fee >= 0),
  status       text not null check (status in ('aprovado', 'pendente', 'recusado', 'estornado')),
  method       text not null check (method in ('Pix', 'Cartão', 'Boleto')),
  buyer_name   text not null default '',
  product_id   uuid references public.products(id) on delete set null,
  description  text not null default '',
  paid_at      timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists payments_seller_idx on public.payments(seller_id, paid_at desc);

-- Pagamento aprovado tira uma unidade do estoque (uma vez só)
create or replace function public.payment_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'aprovado' and new.product_id is not null
     and (tg_op = 'INSERT' or old.status is distinct from 'aprovado') then
    update public.products set stock = greatest(stock - 1, 0) where id = new.product_id;
  end if;
  return new;
end $$;
drop trigger if exists payments_stock on public.payments;
create trigger payments_stock after insert or update of status on public.payments
  for each row execute function public.payment_stock();

-- =====================================================================
-- Segurança (Row Level Security)
-- =====================================================================
alter table public.profiles        enable row level security;
alter table public.stores          enable row level security;
alter table public.store_addresses enable row level security;
alter table public.subscriptions   enable row level security;
alter table public.pro_interest    enable row level security;
alter table public.products        enable row level security;
alter table public.promotions      enable row level security;
alter table public.videos          enable row level security;
alter table public.video_likes     enable row level security;
alter table public.follows         enable row level security;
alter table public.groups          enable row level security;
alter table public.group_members   enable row level security;
alter table public.group_posts     enable row level security;
alter table public.conversations   enable row level security;
alter table public.messages        enable row level security;
alter table public.payments        enable row level security;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Leitura pública (vitrine): perfis, lojas, produtos, promoções, vídeos, grupos
create policy "perfis visíveis"        on public.profiles   for select using (true);
create policy "editar o próprio perfil" on public.profiles  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "lojas visíveis"         on public.stores     for select using (true);
create policy "criar a própria loja"   on public.stores     for insert with check (auth.uid() = owner_id);
create policy "editar a própria loja"  on public.stores     for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "apagar a própria loja"  on public.stores     for delete using (auth.uid() = owner_id);

create policy "endereço só do dono"    on public.store_addresses for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "assinaturas visíveis"   on public.subscriptions for select using (true);
create policy "registrar interesse"    on public.pro_interest  for insert with check (auth.uid() = user_id);
create policy "ver o próprio interesse" on public.pro_interest for select using (auth.uid() = user_id);

create policy "produtos visíveis"      on public.products   for select using (true);
create policy "loja cria produto"      on public.products   for insert with check (auth.uid() = owner_id);
create policy "loja edita produto"     on public.products   for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "loja apaga produto"     on public.products   for delete using (auth.uid() = owner_id);

create policy "promoções visíveis"     on public.promotions for select using (true);
create policy "loja gerencia promoções" on public.promotions for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "vídeos visíveis"        on public.videos     for select using (true);
create policy "postar vídeo"           on public.videos     for insert with check (auth.uid() = owner_id);
create policy "apagar o próprio vídeo" on public.videos     for delete using (auth.uid() = owner_id);

create policy "curtidas visíveis"      on public.video_likes for select using (true);
create policy "curtir"                 on public.video_likes for insert with check (auth.uid() = user_id);
create policy "descurtir"              on public.video_likes for delete using (auth.uid() = user_id);

create policy "seguidores visíveis"    on public.follows    for select using (true);
create policy "seguir"                 on public.follows    for insert with check (auth.uid() = follower_id);
create policy "deixar de seguir"       on public.follows    for delete using (auth.uid() = follower_id);

create policy "grupos visíveis"        on public.groups     for select using (true);
create policy "criar grupo"            on public.groups     for insert with check (auth.uid() = owner_id);
create policy "dono edita grupo"       on public.groups     for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "dono apaga grupo"       on public.groups     for delete using (auth.uid() = owner_id);

create policy "membros visíveis"       on public.group_members for select using (true);
create policy "entrar no grupo"        on public.group_members for insert with check (auth.uid() = user_id);
create policy "sair do grupo"          on public.group_members for delete using (auth.uid() = user_id);

create policy "posts visíveis"         on public.group_posts for select using (true);
create policy "membro publica"         on public.group_posts for insert with check (
  auth.uid() = author_id
  and exists (select 1 from public.group_members m where m.group_id = group_posts.group_id and m.user_id = auth.uid())
  and (product_id is null or exists (select 1 from public.products p where p.id = product_id))
);
create policy "autor apaga post"       on public.group_posts for delete using (auth.uid() = author_id);

create policy "ver minhas conversas"   on public.conversations for select using (auth.uid() in (buyer_id, seller_id));
create policy "iniciar conversa"       on public.conversations for insert with check (auth.uid() = buyer_id);

create policy "ler mensagens"          on public.messages   for select using (public.is_participant(conversation_id));
create policy "enviar mensagem"        on public.messages   for insert with check (auth.uid() = sender_id and public.is_participant(conversation_id));

create policy "loja vê seus pagamentos" on public.payments  for select using (auth.uid() = seller_id);
-- sem políticas de escrita: só a service_role (gateway) grava pagamentos e assinaturas

-- =====================================================================
-- Arquivos (fotos e vídeos) no Storage: bucket público "media",
-- cada usuário só escreve dentro da própria pasta  <id-do-usuário>/...
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media pública" on storage.objects;
drop policy if exists "enviar na própria pasta" on storage.objects;
drop policy if exists "trocar na própria pasta" on storage.objects;
drop policy if exists "apagar da própria pasta" on storage.objects;
create policy "media pública" on storage.objects for select using (bucket_id = 'media');
create policy "enviar na própria pasta" on storage.objects for insert
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "trocar na própria pasta" on storage.objects for update
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "apagar da própria pasta" on storage.objects for delete
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

-- =====================================================================
-- Tempo real para o chat
-- =====================================================================
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'conversations') then
    alter publication supabase_realtime add table public.conversations;
  end if;
end $$;
