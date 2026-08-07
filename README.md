# Pintage

전 세계 빈티지샵을 **지도에서 발견하고, 저장하고, 후기를 남기는** 커뮤니티 서비스.

> 상태: **구글 로그인 · 자유게시판(목록/작성/상세) 동작**. 지도 핀 · 샵 등록 · 후기 작성은 미구현.
> (기획: [`docs/prd.md`](./docs/prd.md), DB: [`docs/schema.md`](./docs/schema.md), 시안: `pintage.pen`)

## 기술 스택

| 영역 | 사용 |
|------|------|
| 프론트 | TypeScript + Next.js (App Router, v16) |
| 스타일 | Tailwind CSS v4 + shadcn/ui |
| 지도 | react-leaflet + Leaflet, 타일: OpenStreetMap |
| 백엔드/DB/인증/이미지 | Supabase |
| 폼 | react-hook-form |
| 주소 자동완성 | Google Places API |
| 배포 | Vercel (아직 배포 안 함) |

## 시작하기

### 1) 의존성 설치
```bash
npm install
```

### 2) 환경변수 설정
```bash
cp .env.example .env.local
```
그런 다음 `.env.local` 의 placeholder 값을 실제 키로 교체한다.
각 값의 발급처는 `.env.example` 주석 참고. (아래 "직접 해야 하는 일" 체크리스트도 참고)

### 3) 개발 서버 실행
```bash
npm run dev
```
→ http://localhost:3000

> 참고: Supabase / Google 키가 placeholder 인 상태에서도 앱은 뜨고 지도(OSM 타일)는 보인다.
> 로그인·데이터 연동 기능은 키를 채운 뒤 구현 단계에서 동작한다.

## 데이터베이스 마이그레이션

`supabase/migrations/` 를 파일명 순서대로 실행한다. 현재 7개:

| 파일 | 내용 |
|---|---|
| `20260714000000_init.sql` | 테이블 8개 + FK/제약 + 인덱스 + 스타일 태그 시드 |
| `20260722000001_rls.sql` | Row Level Security 정책 |
| `20260722000002_storage.sql` | Storage 버킷 `review-photos` · `avatars` |
| `20260722000003_grants.sql` | anon/authenticated 역할 GRANT |
| `20260807000001_reviews_title_not_null.sql` | `reviews.title` 백필 후 NOT NULL |
| `20260807000002_post_photos.sql` | `post_photos` 테이블 + `post-photos` 버킷 |
| `20260807000003_content_model_cleanup.sql` | 후기 게시판 폐지 — `reviews.title` · `posts.category` · `shops.price_range`/`hours` 제거, `shops.updated_at` 추가 |

실행 방법 (둘 중 하나):
- **간단**: Supabase 대시보드 → **SQL Editor** → 파일 내용 붙여넣기 → **Run**
- **CLI**: `supabase db push` (또는 `supabase migration up`)

스키마를 바꾼 뒤에는 타입을 다시 뽑는다:
```bash
npm run db:types    # supabase gen types typescript --linked > lib/database.types.ts
```

## 폴더 구조 (요약)

```
app/
  layout.tsx             루트 레이아웃 (Toaster 포함)
  page.tsx               메인 = 지도
  design/page.tsx        디자인 토큰·컴포넌트 미리보기 (/design)
  auth/                  OAuth 콜백 라우트 + 서버 액션
  modal/login-modal.tsx  로그인 모달
  shops/new/page.tsx     샵 등록 (시안은 지도 위 모달 — 아래 미구현 참고)
  shops/[id]/page.tsx    샵 상세
  board/page.tsx         자유게시판 목록
  createPost/page.tsx    새 글 쓰기 (페이지 이동, 모달 아님)
  post/[id]/page.tsx     게시글 상세
  mypage/page.tsx        마이페이지
  fonts.ts, fonts/       번들 폰트 (Pretendard · Barrio · BM기랑해랑)
components/
  map/                   Leaflet 지도 (클라이언트 전용)
  ui/                    shadcn/ui 컴포넌트
  site-header.tsx        전역 내비게이션 헤더
  board-card.tsx         게시판 목록 카드
  write-button.tsx       글쓰기 버튼 (비로그인 시 로그인 모달)
lib/
  supabase/              브라우저/서버 클라이언트 · 세션 미들웨어
  auth/sign-in.ts        로그인 헬퍼
  database.types.ts      Supabase 생성 타입
  utils.ts               cn() 등 유틸
docs/
  prd.md schema.md       기획 · DB 설계
  design-tokens.md       디자인 토큰 원본
  references/            디자인 참고 이미지
  pencil/                Pencil 시안 작업 문서
supabase/migrations/     DB 마이그레이션 SQL
scripts/pen-save.sh      .pen 을 디스크에 저장하는 스크립트
proxy.ts                 세션 프록시 (Next.js 16 미들웨어)
pintage.pen              Pencil 디자인 시안 (컴포넌트 237개 + 데스크톱 화면 11장)
```

## 현재 미구현(다음 단계)

- 지도 핀 렌더링 / 영역 조회
- **샵 등록을 지도 위 모달로 전환** — 지금은 `/shops/new` 독립 페이지다.
  시안(Screen 5)과 `docs/prd.md` §6 기준으로는 모달이어야 한다.
  로그인 모달의 `?modal=login` 패턴을 그대로 쓰면 된다
- 샵 등록 Places 자동완성 · 스타일 태그 선택
- 후기 작성(별점·사진) — 샵 상세 위 모달
- 저장(북마크) · 마이페이지
- 자유게시판 사진 첨부 — `post_photos` 와 `post-photos` 버킷은 준비됨, UI 미연결
- 자유게시판 페이지네이션
- 시안 모바일 11장 (`device: mobile` 테마 축은 등록돼 있음)
