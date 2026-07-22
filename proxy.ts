import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Next.js 16 프록시(구 middleware 컨벤션). 모든 요청에서 Supabase 세션을 갱신한다.
 * 정적 자산·이미지는 matcher 에서 제외해 불필요한 실행을 줄인다.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // _next 정적/이미지, favicon, 흔한 이미지 확장자를 제외한 모든 경로
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
