import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * 지도 핀 · 클러스터 마커 — docs/design-tokens.md 「지도 핀」 스펙.
 *
 * 티어드롭(viewBox 24×30, 비율 0.8:1) + 가운데 투명 펀치 구멍(r=3.6).
 * 아웃라인 없는 플랫 형태. 구멍은 배경색 매칭이 아니라 실제 투명 펀치라 어떤 타일 위에서도 동작한다.
 * (path 를 evenodd 로 결합 — 두 번째 서브패스[구멍]가 실제로 뚫린다.)
 */

// 티어드롭 외곽 + 구멍(원)을 하나의 path 로. fillRule="evenodd" 로 구멍이 뚫린다.
const TEARDROP =
  "M12 0C5.373 0 0 5.373 0 12c0 9 12 18 12 18s12-9 12-18C24 5.373 18.627 0 12 0Z"
const HOLE = "M15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 0 0 7.2 0Z"

export type MapPinProps = React.ComponentProps<"svg"> & {
  /** 저장한 샵이면 코랄, 아니면 그린 */
  saved?: boolean
  /** 선택(활성) 핀: 1.33배 확대 + 그림자 */
  active?: boolean
}

export function MapPin({ saved = false, active = false, className, ...props }: MapPinProps) {
  const width = active ? 32 : 24
  const height = active ? 40 : 30

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 30"
      role="img"
      aria-label={saved ? "저장한 빈티지샵" : "빈티지샵"}
      className={cn(
        saved ? "fill-coral" : "fill-primary",
        active && "drop-shadow-[0_6px_18px_rgba(36,35,30,0.08)]",
        className
      )}
      {...props}
    >
      <path fillRule="evenodd" clipRule="evenodd" d={`${TEARDROP} ${HOLE}`} />
    </svg>
  )
}

/**
 * 클러스터 마커 — 핀 밀집 시 숫자 묶음.
 * 기본(2–9개): 36×36 · 대형(10개+): 44×44. 그린 배경 + 2.5px 잉크 아웃라인 + 하드 오프셋.
 */
export function MapCluster({
  count,
  className,
  ...props
}: React.ComponentProps<"div"> & { count: number }) {
  const large = count >= 10
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full border-[2.5px] border-ink-900 bg-primary font-extrabold text-ink-900 shadow-pop transition-[transform,box-shadow] hover:-translate-x-px hover:-translate-y-px hover:shadow-pop-lg",
        large ? "size-11 text-[16px]" : "size-9 text-[14px]",
        className
      )}
      {...props}
    >
      {count}
    </div>
  )
}

/**
 * Leaflet divIcon 용 raw SVG 마크업 (leaflet 을 여기서 import 하지 않기 위한 헬퍼).
 * 지도 통합 시 사용 예:
 *   import L from "leaflet";
 *   const icon = L.divIcon({
 *     html: pinSvgMarkup({ saved, active }),
 *     className: "",                    // Leaflet 기본 스타일 제거
 *     iconSize: active ? [32, 40] : [24, 30],
 *     iconAnchor: active ? [16, 40] : [12, 30],   // 뾰족한 끝(하단 중앙)이 좌표에 꽂힘
 *   });
 */
export function pinSvgMarkup({ saved = false, active = false } = {}): string {
  const width = active ? 32 : 24
  const height = active ? 40 : 30
  const fill = saved ? "var(--coral)" : "var(--green)"
  const filter = active
    ? ' style="filter:drop-shadow(0 6px 18px rgba(36,35,30,0.08))"'
    : ""
  return `<svg width="${width}" height="${height}" viewBox="0 0 24 30" fill="${fill}"${filter}><path fill-rule="evenodd" clip-rule="evenodd" d="${TEARDROP} ${HOLE}"/></svg>`
}
