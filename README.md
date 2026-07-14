# Pintage

전 세계 빈티지샵을 **지도에서 발견하고, 저장하고, 후기를 남기는** 커뮤니티 서비스.

> 상태: **초기 scaffolding** — 돌아가는 뼈대만 있음. 로그인 / 지도 핀 / 샵 등록 등
> 실제 기능 로직은 아직 미구현. (기획: [`prd.md`](./prd.md), DB: [`schema.md`](./schema.md))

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

스키마 SQL: [`supabase/migrations/20260714000000_init.sql`](./supabase/migrations/20260714000000_init.sql)
(8개 테이블 + FK/제약 + 인덱스 + 스타일 태그 시드)

실행 방법 (둘 중 하나):
- **간단**: Supabase 대시보드 → **SQL Editor** → 파일 내용 붙여넣기 → **Run**
- **CLI**: `supabase db push` (또는 `supabase migration up`)

## 폴더 구조 (요약)

```
app/
  layout.tsx          루트 레이아웃 (Toaster 포함)
  page.tsx            메인 = 지도 (스텁)
  login/page.tsx      로그인 (구글 OAuth 예정)
  shops/new/page.tsx  샵 등록
  shops/[id]/page.tsx 샵 상세
  board/page.tsx      게시판 (후기/자유)
  mypage/page.tsx     마이페이지
components/
  map/                Leaflet 지도 (클라이언트 전용)
  ui/                 shadcn/ui 컴포넌트
lib/
  supabase/client.ts  브라우저용 Supabase 클라이언트
  supabase/server.ts  서버용 Supabase 클라이언트
  utils.ts            cn() 등 유틸
supabase/migrations/  DB 마이그레이션 SQL
```

## 현재 미구현(다음 단계)

- 구글 OAuth 로그인 (Supabase Auth) + 세션 미들웨어
- 지도 핀 렌더링 / 영역 조회 / 샵 등록(Places 자동완성)
- 샵 상세 · 후기 작성(별점·사진) · 저장(북마크)
- 게시판(후기/자유) · 마이페이지
- RLS 정책 (마이그레이션 SQL 하단 TODO 참고)
