-- ─────────────────────────────────────────────────────────────────────────────
-- Pintage — Storage (Phase 0)
-- 버킷 2개: review-photos(후기 사진), avatars(프로필 이미지).
-- 공개 읽기 / 로그인 업로드. 경로 첫 세그먼트를 {auth.uid()} 로 스코프해 남의 폴더에 못 쓰게 한다.
--   경로 규칙:  review-photos/{uid}/{review_id}/{file}
--               avatars/{uid}/{file}
-- image_url / profile_image_url 에는 public URL 을 저장한다.
-- 재실행 안전: 버킷은 on conflict do nothing, 정책은 drop policy if exists 후 create.
-- ─────────────────────────────────────────────────────────────────────────────

begin;

insert into storage.buckets (id, name, public)
values
  ('review-photos', 'review-photos', true),
  ('avatars',       'avatars',       true)
on conflict (id) do nothing;

-- 공개 읽기 (두 버킷)
drop policy if exists "pintage_storage_public_read" on storage.objects;
create policy "pintage_storage_public_read"
  on storage.objects for select
  using (bucket_id in ('review-photos', 'avatars'));

-- 본인 폴더에만 업로드 (경로 첫 세그먼트 = uid)
drop policy if exists "pintage_storage_insert_own_folder" on storage.objects;
create policy "pintage_storage_insert_own_folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('review-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 본인 폴더 파일만 교체
drop policy if exists "pintage_storage_update_own_folder" on storage.objects;
create policy "pintage_storage_update_own_folder"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('review-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('review-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 본인 폴더 파일만 삭제
drop policy if exists "pintage_storage_delete_own_folder" on storage.objects;
create policy "pintage_storage_delete_own_folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('review-photos', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

commit;
