import { createClient } from "@/lib/supabase/client";

/**
 * 구글 OAuth 로그인 시작 (브라우저).
 * 호출 즉시 구글 동의 화면으로 리다이렉트되고, 완료 후 Supabase 가 code 를 붙여
 * `redirectTo`(= 우리 콜백 라우트)로 되돌려보낸다. 콜백에서 세션으로 교환한다.
 *
 * @param next 로그인 완료 후 최종 이동 경로 (기본: 메인)
 */
export async function signInWithGoogle(next: string = "/") {
  const supabase = createClient();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      // Supabase 대시보드 → Authentication → URL Configuration → Redirect URLs 에
      // http://localhost:3000/** 를 등록해 두어야 이 주소로의 복귀가 허용된다.
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  // 성공 시엔 이미 구글로 리다이렉트되어 이 아래는 실행되지 않는다.
  if (error) throw error;
}
