import Link from "next/link";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { getProfile } from "@/lib/supabase/user";
import { signOut } from "@/app/auth/actions";
import LoginButton from "./login-button";

/**
 * 공통 네비 헤더 (서버 컴포넌트).
 * 세션 배관 검증용: 로그인 상태면 프로필(별명/아바타)을, 아니면 로그인 진입점을 보여준다.
 *
 * ⚠️ 프론트 개발자 TODO (Phase 0 범위 밖 — 여기서는 자리/뼈대만):
 *   - 아바타 클릭 시 드롭다운 메뉴(마이페이지 / 로그아웃) — 클라이언트 상호작용 필요
 *   - 모바일 햄버거 네비
 *   - 지도 페이지(app/page.tsx)는 h-[100dvh] 풀스크린이라, 이 헤더 높이만큼
 *     레이아웃 조정 필요(예: 지도 컨테이너를 h-[calc(100dvh-3.5rem)] 로).
 */
export async function SiteHeader() {
  const profile = await getProfile();

  return (
    <header className="sticky top-0 z-[var(--z-panel)] border-b-[1.5px] border-ink-100 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between gap-4 px-6">
        {/* 로고 */}
        <Link
          href="/"
          className="font-display-en text-h3 leading-none text-ink-900"
        >
          Pintage
        </Link>

        {/* 주요 네비 */}
        <nav className="flex items-center gap-1 text-body-sm font-semibold text-ink-700">
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-paper-2"
          >
            지도
          </Link>
          <Link
            href="/board"
            className="rounded-full px-3 py-1.5 transition-colors hover:bg-paper-2"
          >
            게시판
          </Link>
        </nav>

        {/* 로그인 상태 슬롯 */}
        <div className="flex items-center gap-3">
          {profile ? (
            // TODO(프론트): 아바타 클릭 → 드롭다운으로 묶기(마이페이지/로그아웃). 지금은 나란히 노출.
            <>
              <Link href="/mypage" className="flex items-center gap-2">
                <span
                  className="flex size-8 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-ink-900 bg-primary-tint text-body-sm font-bold text-ink-900"
                  aria-hidden
                >
                  {profile.profile_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.profile_image_url}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    profile.nickname.charAt(0).toUpperCase()
                  )}
                </span>
                <span className="text-body-sm font-semibold text-ink-900">
                  {profile.nickname}
                </span>
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                  )}
                >
                  로그아웃
                </button>
              </form>
            </>
          ) : (
            <>
              <LoginButton />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
