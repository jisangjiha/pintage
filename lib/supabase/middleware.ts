import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";

/**
 * 요청마다 Supabase 세션을 갱신한다(만료 임박 토큰 리프레시 + 쿠키 재기록).
 * 루트 `middleware.ts`에서 호출한다.
 *
 * 패턴: 요청 쿠키를 읽어 클라이언트를 만들고, `getUser()`로 세션을 확인하며,
 * 갱신된 쿠키를 응답에 실어 돌려준다. (Supabase SSR 공식 패턴)
 *
 * 참고: 보호 라우트 리다이렉트(미로그인 시 /login 등)는 로그인 UI를 붙이는
 * 다음 Phase에서 이 함수 안 `getUser()` 결과로 분기하면 된다. 지금은 세션 배관만.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getUser() 호출이 세션 토큰을 필요 시 리프레시한다. (반환값은 여기선 사용 안 함)
  await supabase.auth.getUser();

  return supabaseResponse;
}
