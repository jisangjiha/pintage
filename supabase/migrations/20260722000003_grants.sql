-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — 역할 GRANT (Phase 0 보강)
--
-- 왜 필요한가: RLS 는 "어떤 행을 보일지"만 통제하고, 그 전제로 역할(anon/authenticated)이
-- 테이블에 접근할 수 있는 GRANT 가 있어야 한다. GRANT 가 없으면 RLS 이전에
-- `42501 permission denied for table ...` 로 막힌다.
--
-- Supabase 는 보통 이 GRANT 를 기본 제공하지만, `supabase db reset` 등으로 public 스키마가
-- 드롭·재생성되면 그 기본 권한이 사라진다. 여기서 명시적으로 복구하고,
-- 이후 새 테이블에도 자동 적용되도록 default privileges 를 건다.
--
-- 실제 행 노출/쓰기 허용 여부는 여전히 RLS(_rls 마이그레이션)가 최종 통제한다.
-- ─────────────────────────────────────────────────────────────────────────────

begin;

-- 스키마 접근
grant usage on schema public to anon, authenticated;

-- 읽기: 공개 테이블은 anon + authenticated 가 SELECT 가능해야 한다(행 노출은 RLS 가 통제).
grant select on all tables in schema public to anon, authenticated;

-- 쓰기: 로그인 사용자만. (tags 는 RLS 에 쓰기 정책이 없어 실제로는 차단되므로 대상에서 제외.)
grant insert, update, delete on
  public.users,
  public.shops,
  public.shop_tags,
  public.reviews,
  public.review_photos,
  public.saves,
  public.posts
to authenticated;

-- 이후 새로 만들 테이블에도 동일 권한이 자동 부여되도록 기본 권한 설정
alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant insert, update, delete on tables to authenticated;

commit;
