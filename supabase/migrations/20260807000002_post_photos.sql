-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — post_photos 테이블 + post-photos 버킷 (자유 게시판 사진)
--
-- reviews / review_photos / review-photos 버킷과 같은 구조를 자유 게시판에도 만든다.
--   경로 규칙: post-photos/{uid}/{post_id}/{file}
--   image_url 에는 public URL 을 저장한다 (_storage 마이그레이션과 동일 규칙).
--
-- Storage 정책은 버킷 목록을 바꿔야 하므로 _storage 의 정책 4개를 drop 후 재생성한다.
-- 정책 본문은 버킷 목록에 'post-photos' 가 추가된 것 말고는 동일하다.
--
-- 재실행 안전: create table if not exists / on conflict do nothing / drop policy if exists.
-- ─────────────────────────────────────────────────────────────────────────────

begin;

-- ── 9. post_photos : 자유 게시판 글 사진(글 1 : 사진 N) ──────────────────────
create table if not exists public.post_photos (
  id         uuid     primary key default gen_random_uuid(),
  post_id    uuid     not null references public.posts(id) on delete cascade,
  image_url  varchar  not null,
  sort_order smallint not null default 0                   -- 갤러리 표시 순서
);

-- 글 상세에서 사진을 post_id 로 조회한다. FK 는 인덱스를 만들어 주지 않는다.
create index if not exists idx_post_photos_post_id on public.post_photos (post_id);

-- ── RLS: 공개 읽기, 부모 글 작성자만 추가/삭제 (review_photos 와 동일 패턴) ──
alter table public.post_photos enable row level security;

drop policy if exists "post_photos_select_public" on public.post_photos;
create policy "post_photos_select_public"
  on public.post_photos for select
  using (true);

drop policy if exists "post_photos_insert_post_owner" on public.post_photos;
create policy "post_photos_insert_post_owner"
  on public.post_photos for insert to authenticated
  with check (
    exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid())
  );

drop policy if exists "post_photos_delete_post_owner" on public.post_photos;
create policy "post_photos_delete_post_owner"
  on public.post_photos for delete to authenticated
  using (
    exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid())
  );

-- ── GRANT (_grants 마이그레이션과 동일 원칙: 읽기 공개, 쓰기는 로그인) ───────
-- _grants 의 default privileges 로도 부여되지만, 다른 테이블과 같이 명시해 둔다.
grant select on public.post_photos to anon, authenticated;
grant insert, update, delete on public.post_photos to authenticated;

-- ── Storage: post-photos 버킷 추가 + 정책 4개의 버킷 목록 갱신 ──────────────
insert into storage.buckets (id, name, public)
values ('post-photos', 'post-photos', true)
on conflict (id) do nothing;

drop policy if exists "pintage_storage_public_read" on storage.objects;
create policy "pintage_storage_public_read"
  on storage.objects for select
  using (bucket_id in ('review-photos', 'post-photos', 'avatars'));

drop policy if exists "pintage_storage_insert_own_folder" on storage.objects;
create policy "pintage_storage_insert_own_folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('review-photos', 'post-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "pintage_storage_update_own_folder" on storage.objects;
create policy "pintage_storage_update_own_folder"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('review-photos', 'post-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('review-photos', 'post-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "pintage_storage_delete_own_folder" on storage.objects;
create policy "pintage_storage_delete_own_folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('review-photos', 'post-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

commit;
