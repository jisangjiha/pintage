/**
 * 로그인 페이지 (scaffold).
 * PRD: 구글 OAuth 단일 진입점. 로직은 이후 Supabase Auth로 구현.
 */
export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-2xl font-semibold">로그인</h1>
      <p className="text-sm text-muted-foreground">
        구글 OAuth 로그인 — 구현 예정 (scaffold)
      </p>
    </main>
  );
}
