"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * 로그아웃 (서버 액션).
 * 세션을 종료(쿠키 삭제)하고, 루트 레이아웃 캐시를 무효화해 헤더가 즉시 갱신되게 한 뒤 메인으로 이동.
 * 서버 액션이라 헤더의 <form action={signOut}> 에서 바로 사용할 수 있다(클라이언트 JS 불필요).
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
