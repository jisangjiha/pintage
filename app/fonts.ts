import localFont from "next/font/local";

/**
 * 폰트 (docs/design-tokens.md §2) — 모두 프로젝트에 번들(app/fonts/)해 next/font/local 로 로드.
 * 빌드/런타임에 외부 CDN·Google Fonts 네트워크 의존이 없어 오프라인에서도 동일하게 동작한다.
 * 각 폰트는 CSS 변수로 노출되고 globals.css 의 @theme 에서 --font-* 로 매핑된다.
 */

// 본문·UI 전체 — Pretendard Variable (weight 축 100–900)
export const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "100 900",
  display: "swap",
});

// 영어 디스플레이 강조 — Barrio (Google Fonts, weight 400 단일)
export const barrio = localFont({
  src: "./fonts/Barrio-Regular.woff2",
  variable: "--font-barrio",
  weight: "400",
  display: "swap",
});

// 한글 디스플레이 강조 — BM 기랑해랑체 (weight 400 단일)
export const kirang = localFont({
  src: "./fonts/BMKirangHaerang.otf",
  variable: "--font-kirang",
  weight: "400",
  display: "swap",
});
