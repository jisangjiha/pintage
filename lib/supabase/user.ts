import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

/** public.users 프로필 행 타입 */
export type Profile = Tables<"users">;

/**
 * 현재 로그인한 auth 유저를 반환한다(미로그인이면 null).
 * 서버 컴포넌트 / Route Handler / Server Action 에서 사용.
 */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * 현재 유저의 public.users 프로필을 반환한다(미로그인이거나 프로필이 없으면 null).
 * 헤더·마이페이지 등에서 별명/프로필 이미지를 표시할 때 사용.
 */
export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  return data;
}
