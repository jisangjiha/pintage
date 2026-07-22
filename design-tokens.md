# Pintage — Design Tokens v2 (개발 핸드오프)

> 소스 오브 트루스: `tokens/*.css` (CSS 변수) + `components/*/*.jsx`.
> 이 문서의 모든 값은 해당 소스에서 그대로 추출한 것. 변수명은 CSS 커스텀 프로퍼티 이름.
> **다크모드는 범위 외 (라이트 전용).**

## 1. 색상 (Colors)

### Primary

| 역할                                   | 토큰           | HEX       |
| -------------------------------------- | -------------- | --------- |
| Primary (브랜드 그린)                  | `--green`      | `#86cc5e` |
| Primary 텍스트용 (페이퍼 위 가독 그린) | `--green-ink`  | `#3f7a24` |
| Primary 틴트 (연한 배경 fill)          | `--green-tint` | `#dcf0cc` |

### Secondary

| 역할                                    | 토큰        | HEX       |
| --------------------------------------- | ----------- | --------- |
| Secondary (잉크 — 아웃라인·강조 텍스트) | `--ink-900` | `#24231e` |

### Accent

| 역할                | 토큰       | HEX       | 틴트                      |
| ------------------- | ---------- | --------- | ------------------------- |
| Yellow (하이라이트) | `--yellow` | `#ffdd4e` | `--yellow-tint` `#fdf2b6` |
| Coral (CTA·warmth)  | `--coral`  | `#ec6f5b` | `--coral-tint` `#fad6cf`  |
| Sky (블루 포인트)   | `--sky`    | `#5b93ee` | `--sky-tint` `#d5e3fb`    |
| Lilac               | `--lilac`  | `#d8c4ee` | `--lilac-tint` `#ece2f7`  |
| Mint                | `--mint`   | `#97e0b6` | `--mint-tint` `#d9f3e5`   |
| Peach               | `--peach`  | `#f4c8a3` | —                         |
| Pink                | `--pink`   | `#f2c4d6` | —                         |

### Background / Surface

| 역할                                           | 토큰                        | HEX       |
| ---------------------------------------------- | --------------------------- | --------- |
| Background 기본 (웜 크림 페이퍼 — 페이지 전체) | `--paper` / `--bg`          | `#f6f3e7` |
| Background 대체 (recessed·alt 섹션)            | `--paper-2` / `--bg-alt`    | `#efeada` |
| Surface (카드 배경)                            | `--card` / `--surface-card` | `#ffffff` |

### Text

| 역할                                       | 토큰                           | HEX                         |
| ------------------------------------------ | ------------------------------ | --------------------------- |
| 제목 (heading)                             | `--ink-900` / `--text-heading` | `#24231e`                   |
| 본문 (body)                                | `--ink-700` / `--text-body`    | `#46443c`                   |
| 보조·캡션 (secondary/caption)              | `--ink-500` / `--text-muted`   | `#6d6a5e`                   |
| 비활성·placeholder 전용 (읽는 텍스트 금지) | `--ink-300`                    | `#a7a394`                   |
| 반전 텍스트 (다크 배경 위)                 | `--paper` / `--text-inverse`   | `#f6f3e7`                   |
| 링크                                       | `--link`                       | `#3f7a24` (hover `#24231e`) |

### Border

| 역할                | 토큰                            | HEX       |
| ------------------- | ------------------------------- | --------- |
| 기본 헤어라인       | `--ink-100` / `--border`        | `#d9d5c6` |
| 강조(청키) 아웃라인 | `--ink-900` / `--border-strong` | `#24231e` |

### 상태색 (Semantic)

| 역할           | 토큰           | HEX                                                                   |
| -------------- | -------------- | --------------------------------------------------------------------- |
| 성공 (success) | `--success`    | `#4faa4d`                                                             |
| 에러 (danger)  | `--danger`     | `#d8503f`                                                             |
| 경고 (warning) | `--warning`    | `#e8a63a`                                                             |
| 정보 (info)    | `--info`       | `#5b93ee`                                                             |
| 포커스 링      | `--focus-ring` | `#5b93ee` 55% 투명도 (`color-mix(in srgb, #5b93ee 55%, transparent)`) |

## 2. 타이포그래피 (Typography)

### 폰트 패밀리

| 용도                 | 토큰                | 폰트                                                                                           |
| -------------------- | ------------------- | ---------------------------------------------------------------------------------------------- |
| 본문·UI 전체         | `--font-body`       | **Pretendard Variable** (fallback: Apple SD Gothic Neo, Malgun Gothic, system-ui)              |
| 영어 디스플레이 강조 | `--font-display-en` | **Barrio** (Google Fonts, weight 400만 존재)                                                   |
| 한글 디스플레이 강조 | `--font-display-ko` | **BM Kirang Haerang** (배민 기랑해랑체, `assets/fonts/BMKIRANGHAERANG.otf`, weight 400만 존재) |
| 모노                 | `--font-mono`       | SFMono-Regular / ui-monospace / JetBrains Mono / Menlo                                         |

### 크기 단계 (px) — 데스크톱 (≥768px)

| 단계                             | 토큰           | 크기 | weight                           | line-height          |
| -------------------------------- | -------------- | ---- | -------------------------------- | -------------------- |
| Display (Barrio/기랑해랑 히어로) | `--fs-display` | 76px | 400 (디스플레이 폰트는 400 고정) | 1.04 (`--lh-tight`)  |
| H1                               | `--fs-h1`      | 52px | 800                              | 1.04                 |
| H2                               | `--fs-h2`      | 38px | 800                              | 1.2 (`--lh-snug`)    |
| H3                               | `--fs-h3`      | 28px | 700                              | 1.2                  |
| H4                               | `--fs-h4`      | 22px | 700                              | 1.2                  |
| Body Large                       | `--fs-lg`      | 19px | 400–500                          | 1.55 (`--lh-normal`) |
| Body                             | `--fs-body`    | 16px | 400                              | 1.55                 |
| Small                            | `--fs-sm`      | 14px | 500–600                          | 1.55                 |
| Caption / XS                     | `--fs-xs`      | 12px | 600–700                          | 1.4                  |

### 반응형 스케일 — 모바일 (<768px)

브레이크포인트 **768px** 단일. `@media (max-width: 767px)`에서 아래로 교체 (H4 이하는 동일).

| 단계    | 데스크톱 | 모바일 | weight / line-height |
| ------- | -------- | ------ | -------------------- |
| Display | 76px     | 48px   | 400 / 1.04           |
| H1      | 52px     | 36px   | 800 / 1.08           |
| H2      | 38px     | 28px   | 800 / 1.2            |
| H3      | 28px     | 22px   | 700 / 1.25           |

### Weight 토큰 (Pretendard)

`--fw-regular` 400 · `--fw-medium` 500 · `--fw-semibold` 600 · `--fw-bold` 700 · `--fw-black` 800

### 자간 (letter-spacing)

| 토큰          | 값      | 용도                    |
| ------------- | ------- | ----------------------- |
| `--ls-tight`  | -0.02em | 큰 제목                 |
| `--ls-normal` | 0       | 본문                    |
| `--ls-wide`   | 0.04em  | —                       |
| `--ls-caps`   | 0.12em  | 대문자 eyebrow/overline |

## 3. 간격 (Spacing) — **4px 기준**

| 토큰     | 값   |     | 토큰      | 값    |
| -------- | ---- | --- | --------- | ----- |
| `--sp-1` | 4px  |     | `--sp-6`  | 32px  |
| `--sp-2` | 8px  |     | `--sp-7`  | 48px  |
| `--sp-3` | 12px |     | `--sp-8`  | 64px  |
| `--sp-4` | 16px |     | `--sp-9`  | 96px  |
| `--sp-5` | 24px |     | `--sp-10` | 128px |

레이아웃 최대폭: `--container` 1200px · `--container-narrow` 760px

## 4. 모서리 (Border-radius)

| 요소                  | 토큰                                                       | 값              |
| --------------------- | ---------------------------------------------------------- | --------------- |
| 버튼 / 태그 칩 / 배지 | `--r-pill`                                                 | 999px (완전 필) |
| 카드                  | `--r-xl`                                                   | 32px            |
| 인풋 / 셀렉트         | `--r-md`                                                   | 14px            |
| 모달 / 대형 피처 블록 | `--r-lg` 22px ~ `--r-blob` 48px (모달 권장: 32px `--r-xl`) |
| 소형 요소             | `--r-sm`                                                   | 8px             |

테두리 두께: 기본 `--bw` 1.5px · 청키 아웃라인 `--bw-bold` 2.5px

## 5. 그림자 (Shadow)

| 단계                     | 토큰           | CSS 값                            |
| ------------------------ | -------------- | --------------------------------- |
| Small                    | `--shadow-sm`  | `0 1px 2px rgba(36,35,30,0.06)`   |
| Medium (카드 기본)       | `--shadow-md`  | `0 6px 18px rgba(36,35,30,0.08)`  |
| Large                    | `--shadow-lg`  | `0 18px 44px rgba(36,35,30,0.10)` |
| Pop (스티커 하드 오프셋) | `--shadow-pop` | `4px 4px 0 #24231e`               |

모션: `--dur-fast` 120ms · `--dur-med` 220ms · `--dur-slow` 380ms · easing `--ease-out` `cubic-bezier(0.22,1,0.36,1)` · `--ease-bounce` `cubic-bezier(0.34,1.56,0.64,1)`

---

# 컴포넌트 스펙

## 버튼 (Button) — radius 999px, weight 700, line-height 1, letter-spacing -0.01em

### 크기 (모든 변형 공통)

| 크기      | 패딩(상하 좌우) | 폰트 | 높이(계산값) |
| --------- | --------------- | ---- | ------------ |
| sm        | 8px 16px        | 14px | 33px         |
| md (기본) | 12px 22px       | 15px | 44px         |
| lg        | 16px 30px       | 17px | 54px         |

(높이 = 상하패딩×2 + 폰트×1 + 테두리 2.5px×2. 고정 height 대신 패딩 기반.)

### 변형

| 변형      | 배경        | 글자색    | 테두리                | 그림자              |
| --------- | ----------- | --------- | --------------------- | ------------------- |
| primary   | `#86cc5e`   | `#24231e` | 2.5px solid `#24231e` | `4px 4px 0 #24231e` |
| accent    | `#ec6f5b`   | `#24231e` | 2.5px solid `#24231e` | `4px 4px 0 #24231e` |
| secondary | `#ffffff`   | `#24231e` | 2.5px solid `#24231e` | 없음                |
| ghost     | transparent | `#24231e` | 2.5px transparent     | 없음                |

> accent 글자색은 v1의 흰색(`#ffffff`)에서 잉크(`#24231e`)로 변경(코드 반영됨) — 코랄 배경 위 흰 글자는 WCAG AA(4.5:1) 미달(약 2.9:1)이고, 잉크는 약 7.5:1로 통과 + primary와 통일.

### 상태

| 상태                    | 변화                                                                |
| ----------------------- | ------------------------------------------------------------------- |
| 기본                    | 위 표 그대로                                                        |
| hover (primary/accent)  | `translate(-1px,-1px)` + 그림자 `6px 6px 0 #24231e`                 |
| hover (secondary/ghost) | `translate(-1px,-1px)` + 배경 `#efeada` (paper-2)                   |
| press                   | `translate(2px,2px)` + 그림자 `2px 2px 0 #24231e` (pop 있는 변형만) |
| disabled                | opacity 0.5, cursor not-allowed (색상 변화 없음)                    |

## 인풋 (Input)

| 속성               | 값                                                                     |
| ------------------ | ---------------------------------------------------------------------- |
| 높이               | 43px (내부 input 상하패딩 12px + 폰트 16px + 컨테이너 테두리 1.5px×2)  |
| 패딩               | 좌우 14px (내부 텍스트 상하 12px)                                      |
| 배경               | `#ffffff`                                                              |
| radius             | 14px                                                                   |
| 테두리 (기본)      | 1.5px solid `#d9d5c6`                                                  |
| 테두리 (focus)     | 1.5px solid `#24231e` + 포커스 링 `0 0 0 3px` sky 55% (`#5b93ee` 기반) |
| 테두리 (error)     | 1.5px solid `#d8503f`                                                  |
| 라벨               | 14px / weight 600 / `#46443c`, 필드와 6px 간격                         |
| 힌트·에러 텍스트   | 12px, 힌트 `#6d6a5e` / 에러 `#d8503f`                                  |
| placeholder·아이콘 | `#a7a394`                                                              |

## 카드 (Card)

| 속성                  | 값                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 패딩                  | 32px (`--sp-6` 기본)                                                                                                                           |
| 배경                  | `#ffffff` (틴트 톤: green `#dcf0cc` / yellow `#fdf2b6` / coral `#fad6cf` / sky `#d5e3fb` / lilac `#ece2f7` / mint `#d9f3e5` / paper `#efeada`) |
| radius                | 32px                                                                                                                                           |
| 테두리                | 흰색 카드: 1.5px solid `#d9d5c6` · 틴트 카드: 없음                                                                                             |
| 그림자                | `0 6px 18px rgba(36,35,30,0.08)`                                                                                                               |
| outlined(스티커) 변형 | 2.5px solid `#24231e` + `4px 4px 0 #24231e`                                                                                                    |

## 지도 핀 (Map pin) — `assets/logo/pintage-pin.svg` 기준

viewBox 24×30 (비율 0.8:1), 티어드롭 형태 + 가운데 구멍(r=3.6, 투명 펀치).
| 용도 | 크기(w×h) | 색 | Leaflet anchor [x,y] |
|---|---|---|---|
| 기본 핀 (일반 빈티지샵) | 24×30px | fill `#86cc5e`, 구멍 투명 | `[12, 30]` |
| 저장한 샵 핀 | 24×30px | fill `#ec6f5b`, 구멍 투명 | `[12, 30]` |
| 선택(활성) 핀 | 32×40px (1.33배 확대) | 현재 색 유지 + 그림자 `0 6px 18px rgba(36,35,30,0.08)` | `[16, 40]` |
아웃라인 없음(플랫). 구멍은 배경색 매칭이 아니라 실제 투명 펀치 — 어떤 지도 타일 위에서도 동작.
※ anchor = 핀의 뾰족한 끝(하단 중앙)이 지도 좌표에 꽂히는 기준점 (`L.icon`의 `iconAnchor`).

### 클러스터 마커 (핀 밀집 시 숫자 묶음)

| 속성   | 기본 (2–9개)                                        | 대형 (10개+)                  |
| ------ | --------------------------------------------------- | ----------------------------- |
| 크기   | 36×36px 원형                                        | 44×44px 원형                  |
| 배경   | `#86cc5e`                                           | `#86cc5e`                     |
| 테두리 | 2.5px solid `#24231e`                               | 2.5px solid `#24231e`         |
| 그림자 | `4px 4px 0 #24231e`                                 | `4px 4px 0 #24231e`           |
| 숫자   | Pretendard 14px / weight 800 / `#24231e`, 중앙 정렬 | 16px / weight 800 / `#24231e` |

anchor: 원 중심 `[18, 18]` / `[22, 22]`. hover: `translate(-1px,-1px)` + 그림자 `6px 6px 0 #24231e` (버튼과 동일 룰).

### z-index 단계 (`tokens/colors.css`에 토큰 추가됨 · Leaflet 기본 pane: tile 200 / overlay 400 / marker 600 / popup 700)

| 토큰        | 값   | 용도                                                |
| ----------- | ---- | --------------------------------------------------- |
| `--z-map`   | 0    | 지도 컨테이너                                       |
| `--z-pin`   | 600  | 지도 핀·클러스터 (Leaflet markerPane 그대로)        |
| `--z-panel` | 800  | 오버레이 패널 (샵 상세) — Leaflet popup(700)보다 위 |
| `--z-modal` | 1000 | 모달                                                |
| `--z-toast` | 1100 | 토스트                                              |

## 태그 칩 (Tag — 스타일 태그)

| 속성         | 값                                                                             |
| ------------ | ------------------------------------------------------------------------------ |
| 높이         | 29px (상하패딩 6px×2 + 폰트 14px×line-height 1 + 테두리 1.5px×2)               |
| 패딩         | 6px 13px                                                                       |
| line-height  | **1 (명시, 코드에 반영됨)** — v1의 34px 표기는 lh 1.55 기준 계산 불일치로 보정 |
| radius       | 999px (필)                                                                     |
| 기본         | 배경 `#ffffff` / 글자 `#46443c` / 테두리 1.5px `#d9d5c6`                       |
| 선택(active) | 배경 `#86cc5e` / 글자 `#24231e` / 테두리 1.5px `#24231e`                       |
| 폰트         | 14px / weight 600                                                              |
| 제거 버튼(×) | opacity 0.6, weight 700, 텍스트와 7px 간격                                     |

## 배지 (Badge — 참고)

스티커(color-pop) 변형: 해당 색 원색 배경 + 2.5px `#24231e` 아웃라인 + 흰 핀홀 비드(11px, paper `#f6f3e7`) + 자기 색 어두운 톤 오프셋 그림자 `4px 4px 0` (green→`#3f7a24`, yellow→`#c7a51e`, lilac→`#6b4c9a`, coral→`#b23d2c`).
