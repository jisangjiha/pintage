-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — reviews.title 을 NOT NULL 로
--
-- 왜: 후기는 샵 상세와 "후기 게시판" 두 곳에서 같은 데이터를 쓴다(schema.md §1).
-- 게시판 목록은 제목으로 글을 구분하므로 title 이 비면 목록에 빈 줄이 생긴다.
--
-- 기존 행 백필: "<샵 이름> 후기". 샵 이름이 비어 있는 예외는 '후기'.
-- 앞으로 후기 작성 폼은 샵 상세·후기 게시판 양쪽 모두 제목을 필수로 받아야 한다.
--
-- 재실행 안전: 백필은 빈 제목만 대상으로 하고, set not null 은 멱등하다.
-- ─────────────────────────────────────────────────────────────────────────────

begin;

-- 1) 샵 이름으로 백필
update public.reviews r
set title = coalesce(nullif(btrim(s.name), '') || ' 후기', '후기')
from public.shops s
where s.id = r.shop_id
  and (r.title is null or btrim(r.title) = '');

-- 2) 위에서 안 걸린 나머지(샵 이름이 비었거나 조인이 빈 예외)를 마저 채운다.
update public.reviews
set title = '후기'
where title is null or btrim(title) = '';

-- 3) 제약 적용
alter table public.reviews alter column title set not null;

commit;
