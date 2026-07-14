import { Map } from "@/components/map/map";

/**
 * 메인 페이지 = 세계 지도(발견의 시작점).
 * 지금은 지도 스텁만 표시한다. 핀 표시 · 샵 등록 진입 · 필터 등은 이후 구현.
 */
export default function HomePage() {
  return (
    <main className="relative h-[100dvh] w-full">
      <Map />

      {/* scaffold 표시용 오버레이 — 실제 UI로 교체 예정 */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-[1000] -translate-x-1/2 rounded-full bg-background/90 px-4 py-1.5 text-sm shadow">
        Pintage 지도 (scaffold) — 핀 · 샵 등록 · 필터는 추후 구현
      </div>
    </main>
  );
}
