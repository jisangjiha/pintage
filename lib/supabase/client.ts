import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

/**
 * 브라우저(클라이언트 컴포넌트)에서 쓰는 Supabase 클라이언트.
 *
 * - `NEXT_PUBLIC_*` 환경변수만 사용한다(브라우저 번들에 노출되어도 되는 anon 키).
 * - 클라이언트 컴포넌트 안에서 호출: `const supabase = createClient()`.
 *
 * 서버(Server Component / Route Handler / Server Action)에서는
 * 대신 `lib/supabase/server.ts`의 `createClient()`를 사용할 것.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
