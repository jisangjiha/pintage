"use client";

import dynamic from "next/dynamic";

/**
 * 지도 진입점 래퍼.
 *
 * Leaflet은 SSR이 불가능하므로 `next/dynamic`으로 `ssr: false` 로딩한다.
 * (`ssr: false`는 클라이언트 컴포넌트에서만 허용되므로 이 파일은 "use client".)
 *
 * 서버 컴포넌트(예: `app/page.tsx`)에서는 이 `<Map />`만 import 해서 쓰면 된다.
 */
const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
      지도를 불러오는 중…
    </div>
  ),
});

export function Map() {
  return <LeafletMap />;
}
