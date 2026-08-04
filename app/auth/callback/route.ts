import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * 구글 OAuth 콜백 (Route Handler).
 * 구글 로그인 후 Supabase 가 `?code=...` 를 붙여 이 주소로 리다이렉트한다.
 * code 를 세션으로 교환(쿠키 설정)한 뒤 `next` 로 이동시킨다.
 *
 * Route Handler 는 응답 쿠키 쓰기가 허용되므로 여기서 세션 쿠키가 설정된다.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // 오픈 리다이렉트 방지: 내부 경로(/로 시작)만 허용
  const nextParam = searchParams.get("next") ?? "/";
  const next = nextParam.startsWith("/") ? nextParam : "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // 교환 실패 / code 없음 → 메인에서 로그인 모달을 다시 열어 재시도 유도
  return NextResponse.redirect(`${origin}/?modal=login&error=oauth`);
}
