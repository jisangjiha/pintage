-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — 초기 스키마 (MVP / Phase 1)
-- schema.md 를 PostgreSQL(Supabase) DDL 로 옮긴 것.
--
-- 실행 방법(둘 중 하나):
--   A) Supabase 대시보드 → SQL Editor 에 이 파일 내용을 붙여넣고 Run  ← 가장 간단
--   B) Supabase CLI:  supabase db push   (또는 supabase migration up)
--
-- 특징: create ... if not exists / on conflict do nothing 로 작성해 재실행해도 안전.
-- 표기 메모: schema.md 의 TIMESTAMP 는 시간대 안전성을 위해 timestamptz 로 채택.
-- ─────────────────────────────────────────────────────────────────────────────

begin;

-- gen_random_uuid() 보장용 (PostgreSQL 13+ 에선 기본 제공되지만 방어적으로 활성화)
create extension if not exists pgcrypto;

-- ── 1. users : 구글 OAuth 사용자 / 프로필 ────────────────────────────────────
-- 참고) 여기서는 schema.md 를 그대로 따라 google_id 를 식별자로 둔다.
--       (Supabase Auth 를 쓸 경우 id 를 auth.users(id) 와 연결하는 설계도 가능하지만,
--        그건 인증 로직을 붙일 때의 결정 사항이라 scaffold 단계에선 문서 그대로 둔다.)
create table if not exists public.users (
  id                uuid        primary key default gen_random_uuid(),
  google_id         varchar     not null unique,          -- 구글 OAuth sub (동일인 판별)
  email             varchar,
  nickname          varchar     not null unique,          -- 별명(중복·길이 검증은 앱에서)
  profile_image_url varchar,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz
);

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
create index if not exists idx_shops_lat_lng   on public.shops (latitude, longitude);   -- 지도 경계박스 조회
create index if not exists idx_reviews_shop_id on public.reviews (shop_id);              -- 샵 상세 후기 목록
create index if not exists idx_shop_tags_tag_id on public.shop_tags (tag_id);            -- 태그 필터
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

-- ─────────────────────────────────────────────────────────────────────────────
-- TODO (배포/운영 전 반드시): Row Level Security(RLS)
--   Supabase 는 anon/authenticated 역할로 접근하므로, 운영 전에 각 테이블에
--   RLS 를 켜고 정책을 정의해야 한다. 지금은 scaffold 단계라 켜지 않았다
--   (켠 채 정책이 없으면 모든 접근이 막혀 초기 개발이 불편하기 때문).
--
--   예시(로그인 로직을 붙일 때 실제 정책으로 교체):
--     alter table public.shops enable row level security;
--     create policy "shops are readable by everyone"
--       on public.shops for select using (true);
--     create policy "authenticated users can insert shops"
--       on public.shops for insert to authenticated with check (true);
-- ─────────────────────────────────────────────────────────────────────────────
