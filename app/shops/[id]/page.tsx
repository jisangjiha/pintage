/**
 * 샵 상세 페이지 (scaffold).
 * PRD: 기본정보 + 평균 평점(reviews 집계) + 후기 목록(최신순) + 저장 + 후기 작성 CTA + 지도 미니뷰.
 *
 * Next.js 15/16에서 동적 라우트의 `params`는 Promise다 → await 해서 사용.
 */
export default async function ShopDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-2xl font-semibold">샵 상세</h1>
      <p className="text-sm text-muted-foreground">
        샵 ID: <code className="rounded bg-muted px-1.5 py-0.5">{id}</code>
      </p>
      <p className="text-sm text-muted-foreground">
        기본정보 · 평균 평점 · 후기 목록 · 저장 — 구현 예정 (scaffold)
      </p>
    </main>
  );
}
