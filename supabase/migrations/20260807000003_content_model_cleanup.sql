-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — 콘텐츠 모델 정리 (후기 게시판 폐지)
--
-- 결정: 게시판을 후기/자유로 나누지 않는다. 글 작성 흐름은 도착지 기준 3가지다.
--   샵 등록  → 지도에서만 보임          → shops
--   후기 작성 → 샵 상세에서만 보임        → reviews (+ review_photos)
--   새 글 쓰기 → 자유게시판에서 보임       → posts  (+ post_photos)
--
-- 그래서:
--  1) reviews.title 제거 — 후기가 목록에 나열될 일이 없으니 제목이 필요 없다.
--     20260807000001 에서 NOT NULL 로 올렸던 것을 되돌리는 게 아니라 컬럼째 지운다.
--     (그 마이그레이션의 근거였던 "후기 게시판 목록" 자체가 없어졌다.)
--  2) posts.category 제거 — 자유게시판이 하나뿐이라 말머리가 과하다.
--     값 제약이 없어 표기가 흩어질 위험도 있었다.
--  3) shops.price_range / hours 제거 — UGC 로 채우기 어렵고 금방 낡는다.
--  4) shops.updated_at 추가 — 수정 가능한 다른 엔티티(users/reviews/posts)와 맞춘다.
--
-- ⚠️ drop column 은 되돌릴 수 없다. 위 4개 컬럼에 들어 있던 값은 사라진다.
-- 태그는 계속 샵에 붙는다(shop_tags). 후기 태그는 만들지 않는다 — 지도 태그 필터의
-- 소스가 샵이어야 후기 0개인 신규 샵도 필터에 걸린다.
-- 재실행 안전: drop column if exists / add column if not exists.
-- ─────────────────────────────────────────────────────────────────────────────

begin;

alter table public.reviews drop column if exists title;

alter table public.posts   drop column if exists category;

alter table public.shops   drop column if exists price_range;
alter table public.shops   drop column if exists hours;
alter table public.shops   add  column if not exists updated_at timestamptz;

commit;
