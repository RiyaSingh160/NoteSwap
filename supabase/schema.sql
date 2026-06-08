create extension if not exists "uuid-ossp";

create table public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  full_name     text,
  username      text unique,
  avatar_url    text,
  university    text,
  course        text,
  bio           text,
  upi_id        text,
  pan_number    text,
  total_earned  numeric default 0,
  is_verified   boolean default false,
  created_at    timestamptz default now()
);

create table public.listings (
  id            uuid primary key default uuid_generate_v4(),
  seller_id     uuid references public.profiles(id) on delete cascade,
  title         text not null,
  description   text,
  subject       text not null,
  university    text,
  course        text,
  semester      text,
  file_url      text not null,
  preview_url   text,
  thumbnail_url text,
  file_type     text,
  page_count    int,
  price         numeric not null,
  is_active     boolean default false,
  is_approved   boolean default false,
  sales_count   int default 0,
  avg_rating    numeric default 0,
  tags          text[],
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create table public.purchases (
  id                  uuid primary key default uuid_generate_v4(),
  buyer_id            uuid references public.profiles(id),
  listing_id          uuid references public.listings(id),
  seller_id           uuid references public.profiles(id),
  amount_paid         numeric not null,
  platform_fee        numeric not null,
  seller_earnings     numeric not null,
  razorpay_order_id   text,
  razorpay_payment_id text,
  status              text default 'pending',
  created_at          timestamptz default now()
);

create table public.reviews (
  id          uuid primary key default uuid_generate_v4(),
  listing_id  uuid references public.listings(id) on delete cascade,
  buyer_id    uuid references public.profiles(id),
  purchase_id uuid references public.purchases(id),
  rating      int check (rating between 1 and 5),
  comment     text,
  created_at  timestamptz default now(),
  unique(listing_id, buyer_id)
);

create table public.payouts (
  id                 uuid primary key default uuid_generate_v4(),
  seller_id          uuid references public.profiles(id),
  amount             numeric not null,
  upi_id             text,
  razorpay_payout_id text,
  status             text default 'pending',
  created_at         timestamptz default now()
);

alter table public.profiles  enable row level security;
alter table public.listings  enable row level security;
alter table public.purchases enable row level security;
alter table public.reviews   enable row level security;
alter table public.payouts   enable row level security;

create policy "Profiles are public"      on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Anyone reads approved listings" on public.listings for select using (is_approved = true);
create policy "Sellers manage own listings"    on public.listings for all using (auth.uid() = seller_id);

create policy "Buyers see own purchases" on public.purchases for select using (auth.uid() = buyer_id);
create policy "Sellers see own sales"    on public.purchases for select using (auth.uid() = seller_id);

create policy "Reviews are public"  on public.reviews for select using (true);
create policy "Buyers post reviews" on public.reviews for insert with check (auth.uid() = buyer_id);

create policy "Sellers see own payouts" on public.payouts for select using (auth.uid() = seller_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.update_listing_rating()
returns trigger language plpgsql as $$
begin
  update public.listings
  set avg_rating = (
    select round(avg(rating)::numeric, 1)
    from public.reviews
    where listing_id = new.listing_id
  )
  where id = new.listing_id;
  return new;
end;
$$;

create trigger on_review_created
  after insert or update on public.reviews
  for each row execute procedure public.update_listing_rating();