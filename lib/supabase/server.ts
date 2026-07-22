import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";

/**
 * 서버(Server Component / Route Handler / Server Action)에서 쓰는 Supabase 클라이언트.
 *
 * - Next.js 15/16에서 `cookies()`는 비동기이므로 이 팩토리도 `async`다.
 *   사용 예: `const supabase = await createClient()`.
 * - 세션 쿠키를 읽고 쓰기 위해 요청 쿠키 저장소를 주입한다.
 *
 * 참고: Server Component에서는 쿠키 쓰기가 무시될 수 있다(응답이 이미 시작된 경우).
 * 로그인/세션 갱신을 실제로 붙일 때는 `middleware.ts`에서 세션을 리프레시하도록
 * 별도 헬퍼를 추가하는 것이 일반적이다(지금은 scaffold 단계라 미포함).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component에서 호출된 경우 쿠키 쓰기가 불가할 수 있다.
            // 미들웨어가 세션을 갱신한다면 무시해도 안전하다.
          }
        },
      },
    },
  );
}
