-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — Row Level Security (Phase 0)
-- 원칙: 공개 읽기 / 본인만 쓰기, saves 는 비공개(개인 북마크), tags 는 읽기 전용.
-- 작성자 판별은 auth.uid() = <소유 컬럼>.
-- 재실행 안전: 각 정책은 drop policy if exists 후 create.
-- (service_role 키는 RLS 를 우회하므로 서버 전용 관리 작업에만 신중히 사용.)
-- ─────────────────────────────────────────────────────────────────────────────

begin;

-- ── users : 프로필 공개, 본인만 수정 ────────────────────────────────────────
alter table public.users enable row level security;

drop policy if exists "users_select_public" on public.users;
create policy "users_select_public"
  on public.users for select
  using (true);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own"
  on public.users for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
-- insert 정책 없음: 프로필 생성은 가입 트리거(security definer)가 담당(RLS 우회).
-- delete 정책 없음: 계정 삭제 시 auth.users cascade 로 정리.

-- ── shops : 공개 읽기, 로그인 등록, 등록자만 수정/삭제 ───────────────────────
alter table public.shops enable row level security;

drop policy if exists "shops_select_public" on public.shops;
create policy "shops_select_public"
  on public.shops for select
  using (true);

drop policy if exists "shops_insert_own" on public.shops;
create policy "shops_insert_own"
  on public.shops for insert to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "shops_update_own" on public.shops;
create policy "shops_update_own"
  on public.shops for update to authenticated
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

drop policy if exists "shops_delete_own" on public.shops;
create policy "shops_delete_own"
  on public.shops for delete to authenticated
  using (auth.uid() = created_by);

-- ── tags : 공개 읽기 전용(운영자 관리) ──────────────────────────────────────
alter table public.tags enable row level security;

drop policy if exists "tags_select_public" on public.tags;
create policy "tags_select_public"
  on public.tags for select
  using (true);
-- insert/update/delete 정책 없음 → anon/authenticated 쓰기 차단. 태그 추가는 마이그레이션/운영.

-- ── shop_tags : 공개 읽기, 해당 샵 등록자만 연결/해제 ───────────────────────
alter table public.shop_tags enable row level security;

drop policy if exists "shop_tags_select_public" on public.shop_tags;
create policy "shop_tags_select_public"
  on public.shop_tags for select
  using (true);

drop policy if exists "shop_tags_insert_shop_owner" on public.shop_tags;
create policy "shop_tags_insert_shop_owner"
  on public.shop_tags for insert to authenticated
  with check (
    exists (select 1 from public.shops s where s.id = shop_id and s.created_by = auth.uid())
  );

drop policy if exists "shop_tags_delete_shop_owner" on public.shop_tags;
create policy "shop_tags_delete_shop_owner"
  on public.shop_tags for delete to authenticated
  using (
    exists (select 1 from public.shops s where s.id = shop_id and s.created_by = auth.uid())
  );

-- ── reviews : 공개 읽기, 로그인 작성, 본인만 수정/삭제 ──────────────────────
alter table public.reviews enable row level security;

drop policy if exists "reviews_select_public" on public.reviews;
create policy "reviews_select_public"
  on public.reviews for select
  using (true);

drop policy if exists "reviews_insert_own" on public.reviews;
create policy "reviews_insert_own"
  on public.reviews for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "reviews_update_own" on public.reviews;
create policy "reviews_update_own"
  on public.reviews for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "reviews_delete_own" on public.reviews;
create policy "reviews_delete_own"
  on public.reviews for delete to authenticated
  using (auth.uid() = user_id);

-- ── review_photos : 공개 읽기, 부모 후기 작성자만 추가/삭제 ─────────────────
alter table public.review_photos enable row level security;

drop policy if exists "review_photos_select_public" on public.review_photos;
create policy "review_photos_select_public"
  on public.review_photos for select
  using (true);

drop policy if exists "review_photos_insert_review_owner" on public.review_photos;
create policy "review_photos_insert_review_owner"
  on public.review_photos for insert to authenticated
  with check (
    exists (select 1 from public.reviews r where r.id = review_id and r.user_id = auth.uid())
  );

drop policy if exists "review_photos_delete_review_owner" on public.review_photos;
create policy "review_photos_delete_review_owner"
  on public.review_photos for delete to authenticated
  using (
    exists (select 1 from public.reviews r where r.id = review_id and r.user_id = auth.uid())
  );

-- ── saves : 비공개(본인만 읽기/쓰기) ────────────────────────────────────────
alter table public.saves enable row level security;

drop policy if exists "saves_select_own" on public.saves;
create policy "saves_select_own"
  on public.saves for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "saves_insert_own" on public.saves;
create policy "saves_insert_own"
  on public.saves for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "saves_delete_own" on public.saves;
create policy "saves_delete_own"
  on public.saves for delete to authenticated
  using (auth.uid() = user_id);

-- ── posts : 공개 읽기, 로그인 작성, 본인만 수정/삭제 ────────────────────────
alter table public.posts enable row level security;

drop policy if exists "posts_select_public" on public.posts;
create policy "posts_select_public"
  on public.posts for select
  using (true);

drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own"
  on public.posts for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "posts_update_own" on public.posts;
create policy "posts_update_own"
  on public.posts for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own"
  on public.posts for delete to authenticated
  using (auth.uid() = user_id);

commit;
