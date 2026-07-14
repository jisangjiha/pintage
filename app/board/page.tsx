/**
 * 게시판 페이지 (scaffold).
 * PRD: (a) 빈티지샵 후기 게시판(지도·샵 연동, reviews 공용), (b) 자유 게시판(posts).
 * 탭/목록/작성 로직은 이후 구현.
 */
export default function BoardPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-2xl font-semibold">게시판</h1>
      <p className="text-sm text-muted-foreground">
        빈티지샵 후기 · 자유 게시판 — 구현 예정 (scaffold)
      </p>
    </main>
  );
}
