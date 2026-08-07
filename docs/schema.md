# Pintage — DB Schema

**서비스**: Pintage (빈티지샵 여행 커뮤니티)
**상태**: MVP (Phase 1) 스키마 확정본
**대상 DB**: 관계형 DB(PostgreSQL 기준으로 작성, MySQL 등 호환)
**연동 문서**: prd.md
**주요 결정**: 별점(rating) MVP 포함 · 사진은 모두 별도 테이블로 분리 · 단일 카테고리 → 스타일 태그(다대다) · 게시판은 자유게시판 하나(후기 게시판 없음)

---

## 1. 설계 원칙

- **관계는 컬럼이 아니라 테이블로** — "저장한 샵", "내가 쓴 글"처럼 개수가 늘어나는 관계는 별도 테이블(또는 연결 테이블)로 표현한다. 마이페이지는 테이블이 아니라 여러 테이블에서 조립되는 화면이다.
- **UGC 우선** — 샵/후기/태그 연결은 모두 사용자가 생성. 위치는 Google Places 자동완성으로 입력받아 좌표(lat/lng)로 저장한다.
- **글은 도착지로 나눈다** — 작성 흐름 3가지가 각각 다른 곳에서만 보인다. 게시판을 후기/자유로 나누지 않는다.

  | 작성 | 저장 | 어디서 보이나 |
  |---|---|---|
  | 새 빈티지샵 등록 | `shops` | 지도 |
  | 후기 작성 | `reviews` + `review_photos` | 해당 샵의 상세 화면 |
  | 새 글 쓰기 | `posts` + `post_photos` | 자유게시판 |

  후기는 목록에 나열되지 않으므로 **제목이 없다**. 자유게시판 글만 제목을 가진다.
- **스타일 태그는 샵에 붙는다** — 후기가 아니라 `shop_tags`. 태그의 1차 용도가 지도 필터인데, 후기에 붙이면 후기 0개인 새 샵이 필터에서 사라진다.
- **PK 기본값**: UUID. (단순하게 가려면 `BIGINT` auto-increment로 대체 가능.)
- **시간 컬럼**: `created_at`은 모든 테이블에 기본 포함, 수정 가능한 엔티티는 `updated_at`도 권장.

---

## 2. 테이블 목록 (MVP)

| # | 테이블 | 역할 |
|---|--------|------|
| 1 | `users` | 구글 OAuth 사용자, 프로필 |
| 2 | `shops` | 빈티지샵(위치·메타) |
| 3 | `tags` | 스타일 태그 사전(큐레이션 목록) |
| 4 | `shop_tags` | 샵 ↔ 태그 연결(다대다) |
| 5 | `reviews` | 샵 후기(별점·본문). 해당 샵 상세에서만 노출 |
| 6 | `review_photos` | 후기 사진(후기 1 : 사진 N) |
| 7 | `saves` | 저장/북마크(유저 ↔ 샵) |
| 8 | `posts` | 자유 게시판 글 |
| 9 | `post_photos` | 자유 게시판 글 사진(글 1 : 사진 N) |

---

## 3. 테이블 상세

### 3.1 `users`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| google_id | VARCHAR | UNIQUE, NOT NULL | 구글 OAuth 고유 식별자(sub). 동일인 판별 기준 |
| email | VARCHAR | | |
| nickname | VARCHAR | UNIQUE, NOT NULL | 별명. 중복·길이 검증 |
| profile_image_url | VARCHAR | NULL | 프로필 이미지 |
| created_at | TIMESTAMP | DEFAULT now() | |
| updated_at | TIMESTAMP | NULL | |

### 3.2 `shops`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| name | VARCHAR | NOT NULL | 샵 이름 |
| google_place_id | VARCHAR | UNIQUE, NULL | Places 식별자. 중복 등록 감지에 사용 |
| latitude | DOUBLE | NOT NULL | 지도 핀 좌표 |
| longitude | DOUBLE | NOT NULL | 지도 핀 좌표 |
| address | VARCHAR | NULL | 주소 (Places 자동완성에서 따라옴) |
| description | TEXT | NULL | 한 줄 소개/설명 |
| created_by | UUID | FK → users.id | 등록한 사용자 |
| created_at | TIMESTAMP | DEFAULT now() | |
| updated_at | TIMESTAMP | NULL | |

> 카테고리 컬럼은 두지 않는다. 샵의 성격은 `shop_tags`(스타일 태그)로 표현한다.

> `price_range`(가격대) · `hours`(영업시간)는 **제거했다**(`20260807000003`). UGC로 채우기 어렵고 금방 낡는다. `google_place_id`는 남긴다 — 없으면 같은 샵의 중복 등록을 감지할 수 없다.

> 샵 사진 테이블은 두지 않는다. 샵의 사진은 그 샵에 달린 후기 사진(`review_photos`)으로 대신한다.

### 3.3 `tags`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| name | VARCHAR | UNIQUE, NOT NULL | 표시 이름 (예: `아메카지`) |
| slug | VARCHAR | UNIQUE, NULL | URL/필터용 식별자 (예: `amekaji`) |
| created_at | TIMESTAMP | DEFAULT now() | |

> 태그는 운영자가 관리하는 **큐레이션 목록**이다. 사용자가 자유 입력하지 않고 이 목록에서 선택한다(표기 흔들림 방지 → 필터 신뢰성 확보). 시드 데이터는 §5 참고.

### 3.4 `shop_tags` (연결 테이블)
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| shop_id | UUID | FK → shops.id | |
| tag_id | UUID | FK → tags.id | |

> **복합 PK** = (shop_id, tag_id). 한 샵에 같은 태그가 중복으로 붙는 것을 막는다. 다대다(샵 여러 태그, 태그 여러 샵)를 이 테이블 한 줄 = 한 쌍으로 표현한다.

### 3.5 `reviews`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| shop_id | UUID | FK → shops.id | 어느 샵에 대한 후기인지 |
| user_id | UUID | FK → users.id | 작성자 |
| content | TEXT | NOT NULL | 후기 본문 |
| rating | SMALLINT | NOT NULL, 1–5 | 별점 (MVP 포함) |
| created_at | TIMESTAMP | DEFAULT now() | |
| updated_at | TIMESTAMP | NULL | |

> 샵 평균 별점은 저장하지 않고 `reviews`에서 집계(AVG)해서 표시한다.

> **`title` 컬럼은 없다.** 한때 후기 게시판 목록용으로 두었고 NOT NULL까지 올렸다가(`20260807000001`), 후기 게시판을 없애면서 컬럼째 제거했다(`20260807000003`). 후기는 샵 상세 안에서만 보이므로 제목이 필요 없다. 마이페이지의 "내가 쓴 글"에서는 **샵 이름 + 별점**으로 표시한다.

### 3.6 `review_photos`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| review_id | UUID | FK → reviews.id | 어느 후기의 사진인지 |
| image_url | VARCHAR | NOT NULL | 이미지 URL |
| sort_order | SMALLINT | DEFAULT 0 | 갤러리 표시 순서 |

> 후기 1개에 사진 여러 장 → 사진 한 장 = 한 줄. 후기 삭제 시 연결 사진도 삭제(ON DELETE CASCADE 권장).

### 3.7 `saves`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| user_id | UUID | FK → users.id | |
| shop_id | UUID | FK → shops.id | |
| created_at | TIMESTAMP | DEFAULT now() | |

> **UNIQUE (user_id, shop_id)** — 같은 샵을 두 번 저장하는 것을 막는다. 저장/해제는 이 줄의 생성/삭제로 처리(토글).

### 3.8 `posts`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| user_id | UUID | FK → users.id | 작성자 |
| title | VARCHAR | NOT NULL | 제목 |
| content | TEXT | NOT NULL | 본문 |
| created_at | TIMESTAMP | DEFAULT now() | |
| updated_at | TIMESTAMP | NULL | |

> `category`(말머리)는 **제거했다**(`20260807000003`). 자유게시판이 하나뿐이라 말머리가 과했고, 값 제약이 없어 표기가 흩어질 위험도 있었다.

### 3.9 `post_photos`
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | UUID | PK | |
| post_id | UUID | FK → posts.id | 어느 글의 사진인지 |
| image_url | VARCHAR | NOT NULL | 이미지 URL |
| sort_order | SMALLINT | DEFAULT 0 | 갤러리 표시 순서 |

> `review_photos`와 같은 구조다. 글 1개에 사진 여러 장 → 사진 한 장 = 한 줄. 글 삭제 시 연결 사진도 삭제(ON DELETE CASCADE).

> `posts`와 `reviews`를 합치지 않는 이유: 보이는 곳이 다르고(자유게시판 vs 샵 상세), 필수 컬럼이 다르다. `posts`는 `title`이 필수고, `reviews`는 `shop_id` + `rating`이 필수다. 합치면 이 제약을 전부 nullable + `check`로 흉내내야 한다.

---

## 4. 관계 요약

```
users 1 ──< shops        (created_by : 등록)
users 1 ──< reviews      (user_id : 작성)
users 1 ──< posts        (user_id : 작성)
users 1 ──< saves        (user_id : 저장)
shops 1 ──< reviews      (shop_id : 후기 귀속)
shops 1 ──< saves        (shop_id : 저장 대상)
shops 1 ──< shop_tags >── 1 tags   (다대다 : 스타일 태그)
reviews 1 ──< review_photos        (사진)
posts 1 ──< post_photos            (사진)
```

- `<` 표시가 "여러 개(N)" 쪽.
- 마이페이지 = users(프로필) + saves(저장 샵) + reviews·posts(내 글) 조립.

---

## 5. 시드 데이터 — 스타일 태그(초안)

초기 `tags` 목록 예시. 서비스 성격에 맞게 가감:

`아메카지`, `워크웨어`, `밀리터리`, `페미닌`, `로맨틱`, `하이엔드/디자이너`, `스트릿`, `Y2K`, `스포티`, `미니멀`, `아방가르드`, `레트로(70·80s)`, `그런지`, `프레피`, `보헤미안`

> 운영자가 관리. 신규 태그 추가는 운영 기능/수동으로 처리(1차).

---

## 6. Phase 2 확장 (지금은 만들지 않음, 자리만 기록)

| 테이블 | 개요 |
|--------|------|
| `comments` | 댓글. user_id FK + (review_id FK NULL / post_id FK NULL) — 둘 중 하나에 귀속 |
| `likes` | 좋아요. user_id + (review_id / post_id), UNIQUE로 중복 방지 |
| `reports` | 신고. reporter_id, target_type, target_id, reason, status |

> 모두 기존 테이블에 FK로 붙는 구조라, MVP 스키마를 건드리지 않고 나중에 추가 가능.

---

## 7. 인덱스 / 성능 메모

- `shops(latitude, longitude)` — 지도 영역(경계 박스)으로 샵 조회 시 인덱스 필요. 확장 시 PostGIS 공간 인덱스 고려.
- `reviews(shop_id)` — 샵 상세에서 후기 목록 조회.
- `shop_tags(tag_id)` — 태그 필터로 샵 조회.
- `saves(user_id, shop_id)` — UNIQUE 겸 조회 인덱스.
- `post_photos(post_id)` — 글 상세에서 사진 조회. FK는 인덱스를 만들어 주지 않는다.
- **아직 없음**: `review_photos(review_id)` — 위와 같은 이유로 필요하지만 초기 마이그레이션에 빠져 있다.
- **아직 없음**: `posts(created_at desc)` — 자유게시판 목록이 최신순 정렬이라 글이 쌓이면 필요해진다. 후기는 항상 `shop_id`로 좁혀 조회하므로 `reviews(shop_id)`로 충분하다.

---

## 8. 미결정 / 확인 필요

- 샵 중복 등록 처리 규칙(`google_place_id` 일치 시 병합/안내) — PRD Open Questions와 연동.
- ~~이미지 저장소~~ **확정**: Supabase Storage. 버킷 3개(`review-photos` · `post-photos` · `avatars`), 모두 공개 읽기. 경로는 `{버킷}/{uid}/{글 또는 후기 id}/{파일}` 이고 `image_url`에는 public URL을 넣는다.
- `posts.title` · `content`가 NOT NULL이지만 빈 문자열(`''`)은 막지 않는다. 앱에서 `trim()` 후 검증 중인데, DB 차원에서도 막으려면 `check (btrim(title) <> '')`가 필요하다.
- `updated_at`을 자동으로 갱신하는 트리거는 없다. 앱이 직접 넣어야 한다(`users` · `reviews` · `posts` · `shops` 모두 동일).
- 스타일 태그 사전에 **스타일**(아메카지 · 걸리쉬)과 **품목**(데님)이 섞이면 필터가 이상해진다. 축을 나눌지는 태그 필터(P1) 붙일 때 정한다.
