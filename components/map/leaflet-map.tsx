"use client";

import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// 지도 기본 시점(임시값). 실제로는 사용자 현재 위치를 기준으로 렌더링할 예정.
const DEFAULT_CENTER: [number, number] = [37.5665, 126.978]; // 서울 시청 근처
const DEFAULT_ZOOM = 12;

/**
 * Leaflet 지도 스텁.
 *
 * Leaflet은 `window`에 의존해 SSR이 불가능하므로 이 컴포넌트는
 * 반드시 클라이언트 전용(`components/map/map.tsx`의 dynamic import, ssr:false)으로만 로드한다.
 * 직접 import 하지 말 것.
 *
 * 지금은 OpenStreetMap 기본 타일만 표시하는 뼈대다.
 * TODO: 샵 핀(Marker), 클러스터링, 화면 이동/줌에 따른 영역 조회 등은 이후 구현.
 */
export default function LeafletMap() {
  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      scrollWheelZoom
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {/* TODO: 여기에 샵 핀(Marker)들을 렌더링 */}
    </MapContainer>
  );
}
