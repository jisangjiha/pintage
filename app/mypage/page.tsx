/**
 * 마이페이지 (scaffold).
 * PRD: 별명·프로필 이미지 변경, 저장한 샵, 내가 쓴 글·후기 관리.
 * (여러 테이블에서 조립되는 화면 — users + saves + reviews + posts)
 */
export default function MyPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-2xl font-semibold">마이페이지</h1>
      <p className="text-sm text-muted-foreground">
        프로필 · 저장한 샵 · 내 글/후기 — 구현 예정 (scaffold)
      </p>
    </main>
  );
}
