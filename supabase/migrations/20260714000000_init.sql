-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — 초기 스키마 (MVP / Phase 1)
-- schema.md 를 PostgreSQL(Supabase) DDL 로 옮긴 것.
--
-- 인증 모델(Phase 0 설계 확정):
--   public.users.id = auth.users.id (Supabase Auth 프로필 1:1 연결).
--   가입 시 트리거가 public.users 프로필 행을 자동 생성한다. google_id 컬럼은 제거
--   (provider 정체성은 auth.users / auth.identities 가 보관).
--
-- 실행: supabase db push  (또는 대시보드 SQL Editor).
-- RLS 정책과 Storage 버킷은 각각 별도 마이그레이션(_rls, _storage)에서 설정한다.
-- 표기: schema.md 의 TIMESTAMP 는 시간대 안전성을 위해 timestamptz 로 채택.
-- ─────────────────────────────────────────────────────────────────────────────

begin;

-- gen_random_uuid() 보장용 (PostgreSQL 13+ 기본 제공이지만 방어적으로 활성화)
create extension if not exists pgcrypto;

-- ── 1. users : 프로필 (auth.users 에 1:1 연결) ───────────────────────────────
create table if not exists public.users (
  id                uuid        primary key references auth.users(id) on delete cascade,
  email             varchar,
  nickname          varchar     not null unique,          -- 별명(중복·길이 검증은 앱 + unique)
  profile_image_url varchar,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz
);

-- 가입 시 프로필 자동 생성.
--   nickname 기본값 = 구글 표시이름(name/full_name) → 없으면 email 앞부분.
--   유니크 충돌 시 짧은 접미사(-1, -2 …)를 붙인다. 이후 마이페이지에서 변경 가능.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  base_nick  text;
  final_nick text;
  suffix     int := 0;
begin
  base_nick := coalesce(
    nullif(new.raw_user_meta_data->>'name', ''),
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'user'
  );
  final_nick := left(base_nick, 20);

  while exists (select 1 from public.users where nickname = final_nick) loop
    suffix := suffix + 1;
    final_nick := left(base_nick, 16) || '-' || suffix::text;
  end loop;

  insert into public.users (id, email, nickname)
  values (new.id, new.email, final_nick);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── 2. shops : 빈티지샵(위치·메타) ───────────────────────────────────────────
create table if not exists public.shops (
  id              uuid             primary key default gen_random_uuid(),
  name            varchar          not null,
  google_place_id varchar          unique,               -- Places 식별자(중복 등록 감지)
  latitude        double precision not null,             -- 지도 핀 좌표
  longitude       double precision not null,             -- 지도 핀 좌표
  address         varchar,
  price_range     varchar,                               -- 예: 저가/중가/고가 (표기 방식 추후 확정)
  hours           text,                                  -- 영업시간(자유 텍스트)
  description     text,                                  -- 한 줄 소개
  created_by      uuid             references public.users(id) on delete set null,
  created_at      timestamptz      not null default now()
);
-- 카테고리 컬럼 없음: 샵 성격은 shop_tags(스타일 태그)로 표현.

-- ── 3. tags : 스타일 태그 사전(운영자 큐레이션 목록) ─────────────────────────
create table if not exists public.tags (
  id         uuid        primary key default gen_random_uuid(),
  name       varchar     not null unique,                -- 표시 이름 (예: 아메카지)
  slug       varchar     unique,                         -- URL/필터용 (예: amekaji)
  created_at timestamptz not null default now()
);

-- ── 4. shop_tags : 샵 ↔ 태그 (다대다 연결) ──────────────────────────────────
create table if not exists public.shop_tags (
  shop_id uuid not null references public.shops(id) on delete cascade,
  tag_id  uuid not null references public.tags(id)  on delete cascade,
  primary key (shop_id, tag_id)                          -- 복합 PK: 같은 태그 중복 방지
);

-- ── 5. reviews : 샵 후기(별점·본문). 샵 상세 + 후기 게시판 공용 ──────────────
create table if not exists public.reviews (
  id         uuid        primary key default gen_random_uuid(),
  shop_id    uuid        not null references public.shops(id) on delete cascade,
  user_id    uuid        not null references public.users(id) on delete cascade,
  title      varchar,                                    -- 게시판 목록용 제목
  content    text        not null,
  rating     smallint    not null check (rating between 1 and 5),  -- 별점(MVP 필수)
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
-- 샵 평균 별점은 저장하지 않고 reviews 에서 AVG 로 집계.

-- ── 6. review_photos : 후기 사진(후기 1 : 사진 N) ──────────────────────────
create table if not exists public.review_photos (
  id         uuid     primary key default gen_random_uuid(),
  review_id  uuid     not null references public.reviews(id) on delete cascade,
  image_url  varchar  not null,
  sort_order smallint not null default 0                 -- 갤러리 표시 순서
);

-- ── 7. saves : 저장/북마크(유저 ↔ 샵) ───────────────────────────────────────
create table if not exists public.saves (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references public.users(id) on delete cascade,
  shop_id    uuid        not null references public.shops(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, shop_id)                              -- 같은 샵 중복 저장 방지(토글)
);

-- ── 8. posts : 자유 게시판 글 ───────────────────────────────────────────────
create table if not exists public.posts (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references public.users(id) on delete cascade,
  title      varchar     not null,
  content    text        not null,
  category   varchar,                                    -- 말머리 (예: 추천/질문)
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

-- ── 인덱스 (schema.md §7) ───────────────────────────────────────────────────
create index if not exists idx_shops_lat_lng    on public.shops (latitude, longitude);   -- 지도 경계박스 조회
create index if not exists idx_reviews_shop_id  on public.reviews (shop_id);              -- 샵 상세 후기 목록
create index if not exists idx_shop_tags_tag_id on public.shop_tags (tag_id);             -- 태그 필터
-- saves(user_id, shop_id) 는 위 unique 제약이 인덱스를 겸함.

-- ── 시드: 스타일 태그(초안, schema.md §5) ───────────────────────────────────
insert into public.tags (name, slug) values
  ('아메카지',          'amekaji'),
  ('워크웨어',          'workwear'),
  ('밀리터리',          'military'),
  ('페미닌',            'feminine'),
  ('로맨틱',            'romantic'),
  ('하이엔드/디자이너', 'high-end-designer'),
  ('스트릿',            'street'),
  ('Y2K',               'y2k'),
  ('스포티',            'sporty'),
  ('미니멀',            'minimal'),
  ('아방가르드',        'avant-garde'),
  ('레트로(70·80s)',    'retro'),
  ('그런지',            'grunge'),
  ('프레피',            'preppy'),
  ('보헤미안',          'bohemian')
on conflict (name) do nothing;

commit;
