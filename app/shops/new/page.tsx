/**
 * 샵 등록 페이지 (scaffold).
 * PRD: 구글 Places 자동완성으로 상호/주소 입력, 스타일 태그(복수) · 설명 저장,
 *      중복 등록 시 기존 샵 안내(google_place_id 기준). 폼 로직은 이후 구현.
 */
export default function NewShopPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-2xl font-semibold">샵 등록</h1>
      <p className="text-sm text-muted-foreground">
        Places 자동완성 · 스타일 태그 선택 — 구현 예정 (scaffold)
      </p>
    </main>
  );
}
