# Pintage Pencil 디자인 시스템 구축 가이드

> **읽는 대상:** Pen.app 안에서 `pintage.pen` 을 작업하는 에이전트.
> 각 태스크의 코드·수치는 검증된 값이니 그대로 쓴다. 순서대로 진행할 것.
> 지시 순서와 프롬프트는 [`02-agent-prompts.md`](02-agent-prompts.md) 참고.

## 진행 상태

| 태스크 | 상태 |
|---|---|
| Task 1 — 변수 등록 | ✅ **완료** — 이후 188개로 확장됨 |
| Task 2~13 | ✅ **사실상 완료** — 아래 참고 |
| 모바일 화면 | ⬜ **미착수** |

> **주의: 아래 Task 2~13은 이미 지나간 작업 지시서다.** 실제 구축은 이 가이드의 태스크 순서를 그대로 따르지 않고 진행됐고, 결과물이 더 크다. 지금 `.pen` 에 들어 있는 것:
>
> - 변수 188개 + `device`(desktop/mobile) 테마 축
> - 재사용 컴포넌트 **237개** (icon 144 · btn 12 · checkbox 9 · textfield 8 · badge 5 · nav/card/modal/bottomsheet/menu/empty 등), `Design System` 프레임 한 장에 정리
> - 데스크톱 화면 **11장** — 목록은 [`00-spec.md` §5.6](00-spec.md) 참고
>
> 앞으로 시안을 **수정**할 때는 이 가이드가 아니라 `00-spec.md` §5.6(화면 목록)과 `docs/prd.md`·`docs/schema.md`(현재 데이터 모델)를 소스로 삼아라. 아래 Task 본문은 당시의 수치·코드 근거를 찾을 때만 참고한다.
>
> 또한 이 문서가 참조하는 `Pintage Wireframes.pdf` 는 **삭제됐다**(6곳). 와이어프레임이 필요하면 `.pen` 의 화면 프레임을 직접 보면 된다.

**Task 1에서 확정된 사실 (다시 조사하지 말 것):**
- Pencil의 `letterSpacing` 단위는 **px**다. em 배수가 아니다. 자간을 변수 하나로 공유할 수 없으므로, 자간이 필요한 텍스트는 `fontSize × -0.02` 를 계산해 직접 넣는다 (예: 52px 제목 → `letterSpacing: -1.04`).
- `.pen` 편집은 Pen.app 메모리에만 남는다. 디스크 반영은 아래 Global Constraints 참고.

---

**Goal:** Pintage의 확정된 디자인 토큰·와이어프레임·구현 컴포넌트를 `pintage.pen` 하나로 이식해, 프론트를 직접 구현할 때 참조하는 컴포넌트 라이브러리 + 데스크톱/모바일 화면 시안 세트를 만든다.

**Architecture:** 토큰을 Pencil 변수로 등록하고 `device` 테마 축으로 반응형 타이포를 처리한다. 컴포넌트를 L1(원자) → L2(분자) → L3(유기체) 순으로 `reusable` 노드로 만들고, 화면은 `ref` 인스턴스 조립으로만 구성한다. L1 완성 직후 지도 메인 1장을 먼저 조립해 방향을 검증한 뒤 나머지를 진행한다.

**Tech Stack:** Pencil MCP (`mcp__pencil__*`), `.pen` schema v2.14, `batch_design` JavaScript API

---

## Global Constraints

이 계획의 **모든 태스크**에 아래가 항상 적용된다.

- **파일 경로**: `/Users/jisang/Documents/sesac-claudecode-master/homework/pintage/pintage.pen` — 모든 Pencil MCP 호출의 `filePath`
- **⚠️ 커밋 직전에 반드시 `./scripts/pen-save.sh pintage.pen` 을 실행한다.** Pencil MCP 편집은 Pen.app 메모리에만 남고 디스크에 자동 반영되지 않는다(Pen.app에 자동 저장 옵션 없음). 이 스크립트를 건너뛰면 **커밋이 편집 전 빈 파일을 담는다** — Task 1에서 실제로 발생한 사고다. 스크립트는 저장 전후 바이트 크기를 출력하니, 크기가 늘지 않았으면 저장이 안 된 것으로 보고 커밋하지 말고 보고한다
- **`.pen` 파일은 Read/Grep 금지.** 암호화 형식이므로 오직 `mcp__pencil__*` 도구로만 접근
- **하드코딩 금지**: 색·크기·간격·반경은 반드시 변수 참조(`"$green"`, `"$sp-4"`)로 쓴다. 예외는 Task 3의 Foundations 시트에서 스와치 라벨로 표기하는 HEX **문자열 텍스트**뿐이다
- **L2/L3은 L1을 `ref`로 참조한다.** 복사해 붙여넣지 않는다
- **작업 중 프레임은 `placeholder: true`**, 해당 태스크 종료 시 반드시 해제
- **화면 프레임은 `clip: true`**
- **루트에는 프레임만.** 텍스트·아이콘·도형을 `document` 바로 아래 두지 않는다
- **배치는 `FindEmptySpace`로.** 좌표를 임의로 찍지 않는다. 연속 화면은 이전 노드 ID를 `nodeId` 앵커로 넘긴다
- **컴포넌트/노드에 반드시 `name`을 준다** (한국어 가능)
- **`batch_design`에 주석을 넣지 않는다** (입력 크기 최소화)
- **`id`를 직접 지정하지 않는다.** Pencil이 생성한 ID를 반환값으로 받아 쓴다
- **`batch_design` 스코프는 호출마다 초기화된다.** 다음 호출에서 쓸 값은 `const`/`let` 없이 `myNode = Insert(...)` 로 선언
- **다크모드 없음.** 라이트 전용
- **소스 오브 트루스 우선순위**: `components/**/*.tsx` 코드 > `app/globals.css` > `docs/design-tokens.md`. 문서와 코드가 다르면 **코드를 따르고**, 차이를 `docs/pencil-handoff.md`에 기록한다

**참조 소스 파일 (읽기 전용)**
- `app/globals.css` — 원시 토큰 `:root` 블록 (1–140행)
- `docs/design-tokens.md` — 토큰 설명 및 컴포넌트 스펙
- `components/ui/button.tsx` — 버튼 변형 8종 · 크기 4종
- `components/ui/input.tsx`, `components/ui/label.tsx`, `components/ui/card.tsx`
- `components/tag-chip.tsx`, `components/map/pin.tsx`
- `app/design/page.tsx` — 렌더된 결과 (`localhost:3000/design`)
- `Pintage Wireframes.pdf` — 화면 레이아웃 (1920×3699, 1페이지)
- `docs/prd.md` — 화면·기능 요구사항

---

## File Structure

| 경로 | 책임 | 생성/수정 |
|---|---|---|
| `pintage.pen` | 디자인 소스 — 변수, 컴포넌트, 화면 전체 | 수정 (Task 1~) |
| `docs/pencil-component-inventory.md` | 컴포넌트 인벤토리 — Task 5 이후의 작업 지시서 | 생성 (Task 4) |
| `docs/pencil-handoff.md` | 핸드오프 — 변수 대조표, 코드↔문서 차이, 구현 체크리스트 | 생성 (Task 2), 갱신 (Task 5~) |
| `.gitignore` | `.pen` 부산물 제외 | 수정 (Task 1) |

`pintage.pen` 내부 구조 (캔버스 3개 밴드):

```
상단  →  Foundations 시트 · L1/L2/L3 컴포넌트 (reusable: true)
중간  →  Desktop 화면 (1440px 폭, 가로 나열)
하단  →  Mobile 화면 (375px 폭, 가로 나열)
```

---

## 검증 방식에 대하여

이 작업에는 단위 테스트가 없다. 대신 **각 태스크는 아래 3종 도구 중 하나로 검증하고 넘어간다.**

| 도구 | 용도 | 언제 |
|---|---|---|
| `mcp__pencil__batch_get` | 노드 속성이 의도대로 들어갔는지 (값 확인) | 변수·구조 검증 |
| `mcp__pencil__snapshot_layout` | 크기·위치가 계산대로 나왔는지 (숫자 확인) | 버튼 높이 등 치수 검증 |
| `mcp__pencil__get_screenshot` | 실제로 어떻게 보이는지 (육안 확인) | 섹션 완성 시 |

**스크린샷은 비싸다.** 섹션이 완성된 시점에만, 문서 전체가 아니라 해당 프레임 ID를 지정해 찍는다.

---

## Task 1: 문서 초기화 + 변수 등록 ✅ 완료

> **이미 끝났다. 다시 실행하지 마라.** 변수 68개와 `device` 테마 축이 `pintage.pen` 에 등록돼 있고 커밋됐다.
> 아래는 무엇이 등록됐는지 확인할 때 보는 참고 자료다. 현재 값은 `mcp__pencil__get_variables` 로 직접 읽어라.

**Files:**
- Modify: `pintage.pen` (변수 정의, 기본 프레임 삭제)
- Modify: `.gitignore`

**Interfaces:**
- Produces: 변수 68개 (컬러 27 · 폰트크기 9 · 행간 7 · 굵기 5 · 간격 10 · 반경 6 · 보더 2 · 컨테이너 2). 이후 모든 태스크가 `"$변수명"` 으로 참조한다. 이름은 `globals.css`의 CSS 커스텀 프로퍼티에서 `--` 를 뗀 것과 **정확히 일치**한다.

---

- [ ] **Step 1: 현재 문서 상태 확인**

```
mcp__pencil__get_editor_state(include_schema: false)
```

기대: 최상위 노드에 `bi8Au` (frame, 800×600, 흰 배경) 하나만 존재. 다른 노드가 있으면 사용자가 직접 만든 것일 수 있으므로 **삭제하지 말고 사용자에게 확인**한다.

- [ ] **Step 2: 변수 등록 + 기본 프레임 삭제**

`mcp__pencil__batch_design` 을 아래 `input` 으로 호출한다.

```js
SetVariables({
  "green":{type:"color",value:"#86cc5e"},
  "green-ink":{type:"color",value:"#3f7a24"},
  "green-tint":{type:"color",value:"#dcf0cc"},
  "ink-900":{type:"color",value:"#24231e"},
  "ink-700":{type:"color",value:"#46443c"},
  "ink-500":{type:"color",value:"#6d6a5e"},
  "ink-300":{type:"color",value:"#a7a394"},
  "ink-100":{type:"color",value:"#d9d5c6"},
  "yellow":{type:"color",value:"#ffdd4e"},
  "yellow-tint":{type:"color",value:"#fdf2b6"},
  "coral":{type:"color",value:"#ec6f5b"},
  "coral-tint":{type:"color",value:"#fad6cf"},
  "sky":{type:"color",value:"#5b93ee"},
  "sky-tint":{type:"color",value:"#d5e3fb"},
  "lilac":{type:"color",value:"#d8c4ee"},
  "lilac-tint":{type:"color",value:"#ece2f7"},
  "mint":{type:"color",value:"#97e0b6"},
  "mint-tint":{type:"color",value:"#d9f3e5"},
  "peach":{type:"color",value:"#f4c8a3"},
  "pink":{type:"color",value:"#f2c4d6"},
  "paper":{type:"color",value:"#f6f3e7"},
  "paper-2":{type:"color",value:"#efeada"},
  "surface-card":{type:"color",value:"#ffffff"},
  "success":{type:"color",value:"#4faa4d"},
  "danger":{type:"color",value:"#d8503f"},
  "warning":{type:"color",value:"#e8a63a"},
  "info":{type:"color",value:"#5b93ee"},
  "fs-display":{type:"number",value:[{value:76,theme:{device:"desktop"}},{value:48,theme:{device:"mobile"}}]},
  "fs-h1":{type:"number",value:[{value:52,theme:{device:"desktop"}},{value:36,theme:{device:"mobile"}}]},
  "fs-h2":{type:"number",value:[{value:38,theme:{device:"desktop"}},{value:28,theme:{device:"mobile"}}]},
  "fs-h3":{type:"number",value:[{value:28,theme:{device:"desktop"}},{value:22,theme:{device:"mobile"}}]},
  "fs-h4":{type:"number",value:22},
  "fs-lg":{type:"number",value:19},
  "fs-body":{type:"number",value:16},
  "fs-sm":{type:"number",value:14},
  "fs-xs":{type:"number",value:12},
  "lh-display":{type:"number",value:1.04},
  "lh-h1":{type:"number",value:[{value:1.04,theme:{device:"desktop"}},{value:1.08,theme:{device:"mobile"}}]},
  "lh-h3":{type:"number",value:[{value:1.2,theme:{device:"desktop"}},{value:1.25,theme:{device:"mobile"}}]},
  "lh-snug":{type:"number",value:1.2},
  "lh-normal":{type:"number",value:1.55},
  "lh-caption":{type:"number",value:1.4},
  "lh-none":{type:"number",value:1},
  "fw-regular":{type:"string",value:"400"},
  "fw-medium":{type:"string",value:"500"},
  "fw-semibold":{type:"string",value:"600"},
  "fw-bold":{type:"string",value:"700"},
  "fw-black":{type:"string",value:"800"},
  "sp-1":{type:"number",value:4},
  "sp-2":{type:"number",value:8},
  "sp-3":{type:"number",value:12},
  "sp-4":{type:"number",value:16},
  "sp-5":{type:"number",value:24},
  "sp-6":{type:"number",value:32},
  "sp-7":{type:"number",value:48},
  "sp-8":{type:"number",value:64},
  "sp-9":{type:"number",value:96},
  "sp-10":{type:"number",value:128},
  "r-sm":{type:"number",value:8},
  "r-md":{type:"number",value:14},
  "r-lg":{type:"number",value:22},
  "r-xl":{type:"number",value:32},
  "r-blob":{type:"number",value:48},
  "r-pill":{type:"number",value:999},
  "bw":{type:"number",value:1.5},
  "bw-bold":{type:"number",value:2.5},
  "container":{type:"number",value:1200},
  "container-narrow":{type:"number",value:760}
})
Delete("bi8Au")
```

**주의**: 폰트 변수(`font-body`, `font-display-en`, `font-display-ko`)는 **여기서 등록하지 않는다.** Task 2에서 실측 후 확정한다.

- [ ] **Step 3: 변수 등록 검증**

```
mcp__pencil__get_variables(filePath: "<위 경로>")
```

기대 결과:
- 변수 **68개**가 존재한다 — 컬러 27 · 폰트크기 9 · 행간 7 · 굵기 5 · 간격 10 · 반경 6 · 보더 2 · 컨테이너 2
- `themes` 에 `device` 축이 자동 등록되고 값으로 `desktop`, `mobile` 두 개가 있다
- `fs-h1` 이 배열 형태로 desktop=52, mobile=36 을 갖는다

`device` 축이 없으면 테마 배열 문법이 잘못된 것이다. 다음 스텝으로 넘어가지 말고 수정한다.

- [ ] **Step 4: `letterSpacing` 단위 실측**

`.pen` 스키마는 `letterSpacing?: NumberOrVariable` 로만 정의돼 있고 단위가 명시돼 있지 않다. `lineHeight` 는 "fontSize 배수"라고 명시돼 있지만 `letterSpacing` 은 그런 설명이 없다. **px인지 em 배수인지 실측해야** 이후 모든 제목 텍스트의 자간이 맞는다.

```js
probe=Insert(document,{type:"frame",name:"__probe",x:-2000,y:-2000,layout:"vertical",gap:8,placeholder:true})
Insert(probe,{type:"text",name:"자간0",content:"자간테스트ABCD",fontSize:52,letterSpacing:0,fill:"#24231e"})
Insert(probe,{type:"text",name:"자간-1",content:"자간테스트ABCD",fontSize:52,letterSpacing:-1.04,fill:"#24231e"})
Insert(probe,{type:"text",name:"자간-0.02",content:"자간테스트ABCD",fontSize:52,letterSpacing:-0.02,fill:"#24231e"})
```

- [ ] **Step 5: 실측 결과 판정**

```
mcp__pencil__snapshot_layout(filePath: "<위 경로>", nodeId: "<probe의 ID>")
```

판정 규칙 (텍스트 12글자 기준, `-0.02em` = 52px에서 글자당 -1.04px → 총 약 -12.5px):
- **`자간-1` 의 width가 `자간0` 보다 약 12px 좁다** → 단위는 **px**. 자간은 `fontSize × -0.02` 를 계산해 직접 넣어야 하며, 변수 하나로 공유할 수 없다
- **`자간-0.02` 의 width가 `자간0` 보다 약 12px 좁다** → 단위는 **em 배수**. `ls-tight` 변수(-0.02)를 등록해 공유할 수 있다

판정 결과를 다음 스텝에서 기록한다.

- [ ] **Step 6: 프로브 삭제 + (em인 경우에만) 자간 변수 등록**

em 배수로 판정된 경우:

```js
SetVariables({
  "ls-tight":{type:"number",value:-0.02},
  "ls-normal":{type:"number",value:0},
  "ls-caps":{type:"number",value:0.12},
  "ls-btn":{type:"number",value:-0.01}
})
Delete("<probe의 ID>")
```

px로 판정된 경우 (변수 없이 프로브만 삭제):

```js
Delete("<probe의 ID>")
```

- [ ] **Step 7: `.gitignore` 확인**

`.gitignore` 를 읽고 `*.pen` 또는 `pintage.pen` 을 제외하는 규칙이 있는지 확인한다. 있으면 제거한다 — `.pen` 은 디자인 소스이므로 버전 관리 대상이다.

Pencil이 만드는 부산물(잠금·자동저장 파일 등)이 작업 디렉터리에 생겼는지 `git status --short` 로 확인하고, 있으면 `.gitignore` 에 추가한다.

- [ ] **Step 8: 커밋**

```bash
git add pintage.pen .gitignore
git commit -m "design: Pencil 변수 등록 (토큰 이식 + device 테마 축)"
```

`pintage.pen` 크기가 10MB를 넘으면 커밋하지 말고 사용자에게 보고한 뒤 판단을 받는다.

---

## Task 2: 폰트 실측 + 폰트 변수 확정

**Files:**
- Modify: `pintage.pen` (폰트 변수 3개 추가)
- Create: `docs/pencil-handoff.md`

**Interfaces:**
- Consumes: Task 1의 컬러 변수
- Produces: 변수 `font-body`, `font-display-en`, `font-display-ko` (모두 `type: "string"`). 이후 모든 텍스트 노드가 `fontFamily: "$font-body"` 등으로 참조한다.
- Produces: `docs/pencil-handoff.md` — 이후 태스크가 코드↔시안 차이를 계속 append 하는 파일

**배경:** `docs/design-tokens.md` 는 본문 폰트로 Pretendard Variable을 지정하지만 Pretendard는 Google Fonts에 없다. Pencil은 "All Google fonts are available" 이라고만 안내하므로 실제 사용 가능 여부를 확인해야 한다.

---

- [ ] **Step 1: 폰트 프로브 생성**

```js
fontProbe=Insert(document,{type:"frame",name:"__fontprobe",x:-2000,y:-2000,layout:"vertical",gap:16,padding:24,fill:"$surface-card",placeholder:true})
const samples=[
  ["Pretendard Variable","Pretendard Variable"],
  ["Pretendard","Pretendard"],
  ["Barrio","Barrio"],
  ["Kirang Haerang","Kirang Haerang"],
  ["IBM Plex Sans KR","IBM Plex Sans KR"],
  ["Noto Sans KR","Noto Sans KR"]
]
for (const [label,family] of samples) {
  row=Insert(fontProbe,{type:"frame",name:label,layout:"vertical",gap:2})
  Insert(row,{type:"text",name:label+" 라벨",content:label,fontSize:12,fill:"$ink-500"})
  Insert(row,{type:"text",name:label+" 샘플",content:"빈티지샵 Pintage 0123",fontFamily:family,fontSize:28,fill:"$ink-900"})
}
```

- [ ] **Step 2: 육안 확인**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<fontProbe의 ID>")
```

판정:
- 각 샘플이 **서로 다른 글자 모양**으로 보이면 그 폰트는 사용 가능하다
- 어떤 샘플이 다른 샘플과 **똑같이** 보이면 그 폰트는 없어서 기본 폰트로 대체된 것이다
- 한글이 네모(두부)로 보이면 그 폰트에 한글 글리프가 없다 — Barrio가 여기 해당할 것으로 예상되며 **정상**이다 (Barrio는 영문 전용)

- [ ] **Step 3: 폰트 변수 등록**

Step 2 결과에 따라 `font-body` 값을 정한다.

Pretendard가 **사용 가능한 경우**:

```js
SetVariables({
  "font-body":{type:"string",value:"Pretendard Variable"},
  "font-display-en":{type:"string",value:"Barrio"},
  "font-display-ko":{type:"string",value:"Kirang Haerang"}
})
Delete("<fontProbe의 ID>")
```

Pretendard가 **사용 불가한 경우** (대체 폰트는 Step 2에서 한글이 정상 렌더된 것 중 선택, 우선순위 `IBM Plex Sans KR` → `Noto Sans KR`):

```js
SetVariables({
  "font-body":{type:"string",value:"IBM Plex Sans KR"},
  "font-display-en":{type:"string",value:"Barrio"},
  "font-display-ko":{type:"string",value:"Kirang Haerang"}
})
Delete("<fontProbe의 ID>")
```

- [ ] **Step 4: 핸드오프 문서 생성**

`docs/pencil-handoff.md` 를 아래 내용으로 만든다. `<...>` 부분은 실제 판정 결과로 채운다.

```markdown
# Pintage — Pencil 시안 ↔ 코드 핸드오프

`pintage.pen` 시안과 실제 구현 코드 사이의 차이, 그리고 구현 시 참고할 대조표.

## 1. 폰트

| 역할 | 코드(구현) | Pencil 시안 | 비고 |
|---|---|---|---|
| 본문·UI | Pretendard Variable | `<실제 사용 폰트>` | `<차이가 있으면 그 이유>` |
| 영문 디스플레이 | Barrio | Barrio | 동일 |
| 한글 디스플레이 | BM Kirang Haerang | Kirang Haerang | Google Fonts판. 배민 배포판과 미세한 차이 가능 |

> 자간·크기·굵기 스펙은 `docs/design-tokens.md` 가 소스 오브 트루스다. 시안의 폰트 대체는 구현에 영향을 주지 않는다.

## 2. 자간(letterSpacing) 단위

Pencil의 `letterSpacing` 단위 실측 결과: **`<px | em 배수>`**

`<px인 경우>` 시안의 자간은 `fontSize × -0.02` 로 계산된 px 값이다. 구현 시에는 CSS `letter-spacing: -0.02em` 을 쓰면 된다.

## 3. 변수 대조표

`pintage.pen` 변수명 = `app/globals.css` 의 CSS 커스텀 프로퍼티에서 `--` 를 뗀 것. 1:1 대응한다.

| Pencil 변수 | CSS 변수 | 값 |
|---|---|---|
| (Task 6에서 채움) | | |

## 4. 코드 ↔ 문서 차이

작업 중 발견한 `docs/design-tokens.md` 와 실제 코드의 불일치.

| 항목 | `docs/design-tokens.md` | 코드 | 시안이 따른 것 |
|---|---|---|---|
| (각 태스크에서 append) | | | |

## 5. Pencil로 표현하지 못한 것

| 항목 | 이유 | 구현 시 |
|---|---|---|
| (각 태스크에서 append) | | |
```

- [ ] **Step 5: 커밋**

```bash
git add pintage.pen docs/pencil-handoff.md
git commit -m "design: 폰트 변수 확정 + 핸드오프 문서 생성"
```

---

## Task 3: Foundations 시트

**Files:**
- Modify: `pintage.pen` (`Foundations` 프레임 생성)

**Interfaces:**
- Consumes: Task 1·2의 전체 변수
- Produces: 노드 `Foundations` — 이후 태스크의 시각적 기준. 컴포넌트를 만들 때 색·타이포를 여기서 대조한다.

**목적:** `localhost:3000/design` 의 Colors·Typography 섹션을 Pencil로 재현해, **변수가 제대로 걸렸는지 한눈에 확인**하는 시트를 만든다. 이후 모든 작업의 육안 기준점이 된다.

---

- [ ] **Step 1: Foundations 프레임 + 컬러 스와치**

```js
const pos=FindEmptySpace({width:1200,height:1400,padding:80})
foundations=Insert(document,{type:"frame",name:"Foundations",x:pos.x,y:pos.y,layout:"vertical",width:1200,padding:"$sp-8",gap:"$sp-7",fill:"$paper",clip:true,placeholder:true})

head=Insert(foundations,{type:"frame",name:"헤더",layout:"vertical",gap:"$sp-2",width:"fill_container"})
Insert(head,{type:"text",name:"오버라인",content:"PINTAGE · DESIGN SYSTEM",fontFamily:"$font-body",fontSize:"$fs-xs",fontWeight:"$fw-semibold",fill:"$ink-500"})
Insert(head,{type:"text",name:"타이틀",content:"Foundations",fontFamily:"$font-display-en",fontSize:"$fs-h1",fontWeight:"$fw-regular",lineHeight:"$lh-h1",fill:"$ink-900"})

colorGroups=[
  ["Brand · Ink",["green","green-ink","green-tint","ink-900","ink-700","ink-500","ink-300","ink-100"]],
  ["Accent + Tint",["yellow","yellow-tint","coral","coral-tint","sky","sky-tint","lilac","lilac-tint","mint","mint-tint","peach","pink"]],
  ["Surface",["paper","paper-2","surface-card"]],
  ["Semantic",["success","danger","warning","info"]]
]
hexOf={green:"#86cc5e","green-ink":"#3f7a24","green-tint":"#dcf0cc","ink-900":"#24231e","ink-700":"#46443c","ink-500":"#6d6a5e","ink-300":"#a7a394","ink-100":"#d9d5c6",yellow:"#ffdd4e","yellow-tint":"#fdf2b6",coral:"#ec6f5b","coral-tint":"#fad6cf",sky:"#5b93ee","sky-tint":"#d5e3fb",lilac:"#d8c4ee","lilac-tint":"#ece2f7",mint:"#97e0b6","mint-tint":"#d9f3e5",peach:"#f4c8a3",pink:"#f2c4d6",paper:"#f6f3e7","paper-2":"#efeada","surface-card":"#ffffff",success:"#4faa4d",danger:"#d8503f",warning:"#e8a63a",info:"#5b93ee"}
```

- [ ] **Step 2: 스와치 그리드 렌더**

Pencil의 flexbox는 **줄바꿈(wrap)이 없다.** 그리드는 행 프레임을 직접 나눠 만들어야 한다. 한 행에 6개씩 배치한다.

```js
for (const [groupName,names] of colorGroups) {
  section=Insert(foundations,{type:"frame",name:groupName,layout:"vertical",gap:"$sp-4",width:"fill_container"})
  Insert(section,{type:"text",name:groupName+" 제목",content:groupName,fontFamily:"$font-body",fontSize:"$fs-h4",fontWeight:"$fw-bold",lineHeight:"$lh-snug",fill:"$ink-900"})
  for (let i=0;i<names.length;i+=6) {
    row=Insert(section,{type:"frame",name:groupName+" 행"+(i/6+1),layout:"horizontal",gap:"$sp-4",width:"fill_container"})
    for (const n of names.slice(i,i+6)) {
      cell=Insert(row,{type:"frame",name:n,layout:"vertical",gap:"$sp-1",width:"fill_container"})
      Insert(cell,{type:"rectangle",name:n+" 칩",width:"fill_container",height:64,fill:"$"+n,cornerRadius:"$r-sm",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner"})
      Insert(cell,{type:"text",name:n+" 이름",content:n,fontFamily:"$font-body",fontSize:"$fs-sm",fontWeight:"$fw-semibold",fill:"$ink-900"})
      Insert(cell,{type:"text",name:n+" 헥스",content:hexOf[n],fontFamily:"$font-body",fontSize:"$fs-xs",fill:"$ink-500"})
    }
    const pad=(6-Math.min(6,names.length-i))
    for (let k=0;k<pad;k++) Insert(row,{type:"frame",name:"여백"+k,width:"fill_container",height:1})
  }
}
```

마지막 행을 채우는 빈 프레임은 **행마다 칩 폭을 균일하게 유지**하기 위한 것이다. 없으면 3개짜리 행의 칩이 6개짜리 행보다 2배 넓어진다.

- [ ] **Step 3: 타입 스케일 시트**

```js
typo=Insert(foundations,{type:"frame",name:"Typography",layout:"vertical",gap:"$sp-4",width:"fill_container",padding:"$sp-6",fill:"$surface-card",cornerRadius:"$r-xl",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner"})
Insert(typo,{type:"text",name:"타이포 제목",content:"Typography",fontFamily:"$font-body",fontSize:"$fs-h4",fontWeight:"$fw-bold",lineHeight:"$lh-snug",fill:"$ink-900"})
const scale=[
  ["Display 76","$fs-display","$font-display-en","$fw-regular","$lh-display","$ink-900"],
  ["H1 · 빈티지샵을 지도에서 52","$fs-h1","$font-body","$fw-black","$lh-h1","$ink-900"],
  ["H2 · 발견하고 저장하고 38","$fs-h2","$font-body","$fw-black","$lh-snug","$ink-900"],
  ["H3 · 후기를 남기다 28","$fs-h3","$font-body","$fw-bold","$lh-h3","$ink-900"],
  ["H4 · 스타일 태그 22","$fs-h4","$font-body","$fw-bold","$lh-snug","$ink-900"],
  ["Body Large 19 — 여행지에서 빈티지샵을 검색하는 번거로움을","$fs-lg","$font-body","$fw-regular","$lh-normal","$ink-700"],
  ["Body 16 — 흩어져 있는 정보를 사용자가 직접 지도에 등록한다","$fs-body","$font-body","$fw-regular","$lh-normal","$ink-700"],
  ["Small 14 — 보조 텍스트 · 메타 정보","$fs-sm","$font-body","$fw-medium","$lh-normal","$ink-500"],
  ["CAPTION 12 · OVERLINE","$fs-xs","$font-body","$fw-semibold","$lh-caption","$ink-500"]
]
for (const [content,size,family,weight,lh,color] of scale) {
  Insert(typo,{type:"text",name:content.slice(0,12),content,fontFamily:family,fontSize:size,fontWeight:weight,lineHeight:lh,fill:color,textGrowth:"fixed-width",width:"fill_container"})
}
Update(foundations,{placeholder:false})
```

- [ ] **Step 4: 육안 검증**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<foundations의 ID>")
```

체크리스트 — 하나라도 어긋나면 `Update` 로 고친다 (**삭제 후 재생성 금지**):
- 스와치 27개가 모두 보이고, 색이 `/design` 페이지의 Colors 섹션과 일치한다
- 각 행의 칩 폭이 균일하다 (마지막 행이 늘어나 있지 않다)
- `surface-card`(흰색) 칩이 배경(`paper`)과 구분된다 — 헤어라인 보더가 보여야 한다
- 타입 스케일 9단계가 위에서 아래로 크기가 줄어드는 순서로 보인다
- Display 행이 Barrio 서체(장식적 영문)로 보인다
- 텍스트가 프레임 밖으로 잘리지 않았다
- `placeholder` 회색 처리가 남아 있지 않다

- [ ] **Step 5: `device` 테마 축 동작 검증**

Foundations를 복제해 모바일 테마를 걸고, 타이포가 실제로 줄어드는지 확인한다.

```js
const pos=FindEmptySpace({width:1200,height:1400,direction:"right",padding:80,nodeId:"<foundations의 ID>"})
mobileProbe=Copy("<foundations의 ID>",document,{name:"__themeprobe",x:pos.x,y:pos.y,theme:{device:"mobile"}})
```

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<mobileProbe의 ID>")
```

기대: Display/H1/H2/H3 네 줄만 작아지고 H4 이하는 원본과 같은 크기다. 그렇지 않으면 Task 1 Step 2의 테마 배열을 고친다.

- [ ] **Step 6: 프로브 삭제 + 커밋**

```js
Delete("<mobileProbe의 ID>")
```

```bash
git add pintage.pen
git commit -m "design: Foundations 시트 (컬러 스와치 + 타입 스케일)"
```

---

## Task 4: 컴포넌트 인벤토리 도출

**Files:**
- Create: `docs/pencil-component-inventory.md`
- Read: `Pintage Wireframes.pdf`, `components/**/*.tsx`, `docs/prd.md`

**Interfaces:**
- Produces: `docs/pencil-component-inventory.md` — **Task 5 이후 모든 컴포넌트 태스크의 작업 지시서.** 각 항목은 이름·층(L1/L2/L3)·변형·상태·크기·의존 컴포넌트·출처 화면을 갖는다.

**이 태스크는 캔버스를 건드리지 않는다.** 순수 문서 작업이다. 컴포넌트를 만들기 전에 목록과 의존 순서를 확정해야 재작업이 없다.

---

- [ ] **Step 1: 와이어프레임을 이미지로 변환**

```bash
pdftoppm -png -r 110 "Pintage Wireframes.pdf" /tmp/pintage-wf
```

`-r 110` 은 1920pt 폭 기준 약 2933px로, 각 화면의 버튼 라벨까지 읽을 수 있는 해상도다. 파일이 크면 `-r 80` 으로 낮춘다.

- [ ] **Step 2: 화면 목록 확정**

변환된 이미지를 Read로 열어, 보드에 있는 화면을 위에서 아래로 전부 세고 각각에 이름을 붙인다. 스펙 초안(12장)과 개수가 다르면 **실제 이미지를 따른다.**

각 화면에 대해 기록할 것: 화면 이름 / 대응하는 PRD 유저 스토리 번호 / 이미 코드로 구현됐는지 여부.

- [ ] **Step 3: UI 요소 전수 추출**

각 화면을 하나씩 보며 등장하는 UI 요소를 전부 나열한다. 이 단계에서는 중복을 제거하지 않는다 — **어느 화면에서 나왔는지가 나중에 커버리지 검증의 근거**가 되기 때문이다.

- [ ] **Step 4: 코드에 이미 있는 컴포넌트와 대조**

아래 파일을 읽어 이미 구현된 컴포넌트의 정확한 변형·상태·크기를 확보한다. 시안은 **코드를 따른다.**

- `components/ui/button.tsx` — 변형 8종(`primary` `accent` `secondary` `secondary2` `yellow` `ghost` `danger` `link`) · 크기 4종(`sm` `md` `lg` `icon`)
- `components/ui/input.tsx`, `components/ui/label.tsx`, `components/ui/card.tsx`
- `components/tag-chip.tsx`, `components/map/pin.tsx`
- `components/site-header.tsx`, `components/board-card.tsx`, `components/write-button.tsx`, `components/login-button.tsx`

`docs/design-tokens.md` 는 버튼 변형을 4종으로만 적고 있다. **코드의 8종이 맞다.** 이 차이를 `docs/pencil-handoff.md` 의 "코드 ↔ 문서 차이" 표에 기록한다.

- [ ] **Step 5: 인벤토리 문서 작성**

`docs/pencil-component-inventory.md` 를 아래 구조로 만든다.

```markdown
# Pintage — Pencil 컴포넌트 인벤토리

`Pintage Wireframes.pdf` 전 화면 + `components/**/*.tsx` 에서 도출. Task 5~10의 작업 지시서.

## 화면 목록

| # | 화면 | PRD 스토리 | 코드 구현 | 데스크톱 | 모바일 |
|---|---|---|---|---|---|
| 1 | 지도 메인 | P0-2 | ✗ | ✓ | ✓ |
| … | | | | | |

## 컴포넌트

| 컴포넌트 | 층 | 변형 | 상태 | 크기 | 의존 | 등장 화면 | 코드 출처 |
|---|---|---|---|---|---|---|---|
| Button | L1 | primary/accent/secondary/secondary2/yellow/ghost/danger/link | default/hover/press/disabled | sm/md/lg/icon | — | 전 화면 | `components/ui/button.tsx` |
| … | | | | | | | |

## 의존 순서

L1 → L2 → L3. 같은 층 안에서도 의존이 있으면 순서를 명시한다.

## 커버리지 검증

Step 3에서 추출한 UI 요소가 전부 위 표의 어느 컴포넌트엔가 매핑됨을 확인한 기록.

| 화면 | 미매핑 요소 | 처리 |
|---|---|---|
| … | 없음 | — |
```

**상태(state) 표기 규칙**: Pencil은 정적 시안이므로 hover/press를 인터랙션으로 표현할 수 없다. 상태는 **컴포넌트 옆에 상태별 정적 예시를 나란히 배치**하는 방식으로만 문서화한다. 이 방침을 인벤토리 문서 상단에 명시한다.

- [ ] **Step 6: 커버리지 검증**

인벤토리의 "커버리지 검증" 표를 채운다. **모든 화면에서 미매핑 요소가 0이어야** 다음 태스크로 넘어간다. 미매핑 요소가 있으면 컴포넌트를 추가하거나, "이 화면 전용 1회성 요소"로 명시적으로 분류한다.

- [ ] **Step 7: 커밋**

```bash
git add docs/pencil-component-inventory.md docs/pencil-handoff.md
git commit -m "docs: Pencil 컴포넌트 인벤토리 (와이어프레임 전 화면 도출)"
```

---

## Task 5: L1 컴포넌트 — Button

**Files:**
- Modify: `pintage.pen`
- Read: `components/ui/button.tsx`
- Modify: `docs/pencil-handoff.md`

**Interfaces:**
- Consumes: Task 1·2 변수, Task 4 인벤토리
- Produces: reusable 노드 `Button` (ID를 이후 태스크가 `ref` 로 참조). 내부 텍스트 노드 이름은 `라벨` — 인스턴스에서 `descendants` 로 `content` 를 덮어쓸 때 이 이름을 쓴다.

**스펙 출처:** `components/ui/button.tsx` + `docs/design-tokens.md` 「버튼」

| 크기 | 패딩(상하, 좌우) | 폰트 | 기대 높이 |
|---|---|---|---|
| sm | 8, 16 | 14 | 35 |
| md | 12, 22 | 15 | 44 |
| lg | 16, 30 | 17 | 54 |
| icon | — | — | 44×44 정사각 |

> **문서 오류 주의:** `docs/design-tokens.md` 는 sm 높이를 33px로 적었지만, 같은 문서가 명시한 계산식(`상하패딩×2 + 폰트 + 테두리 2.5×2`)에 넣으면 `8×2 + 14 + 2.5×2 = 35` 다. 33은 테두리를 1.5px로 잘못 넣은 값이다. **35를 따르고** 이 차이를 핸드오프 문서에 기록한다.

변형별 색 (전 변형 공통: `cornerRadius: "$r-pill"`, `fontWeight: "$fw-bold"`, `lineHeight: "$lh-none"`):

| 변형 | 배경 | 글자 | 테두리 | 스티커 그림자 |
|---|---|---|---|---|
| primary | `$green` | `$ink-900` | `$ink-900` 2.5 | 있음 |
| accent | `$coral` | `$ink-900` | `$ink-900` 2.5 | 있음 |
| secondary | `$surface-card` | `$ink-900` | `$ink-900` 2.5 | 없음 |
| secondary2 | `$surface-card` | `$ink-900` | `$ink-900` 2.5 | 있음 |
| yellow | `$yellow` | `$ink-900` | `$ink-900` 2.5 | 있음 |
| ghost | 없음 | `$ink-900` | 없음 | 없음 |
| danger | `$danger` | `#ffffff` | `$ink-900` 2.5 | 있음 |
| link | 없음 | `$green-ink` | 없음 | 없음 |

스티커 그림자 = `{type:"shadow", shadowType:"outer", offset:{x:4,y:4}, blur:0, spread:0, color:"$ink-900"}`

---

- [ ] **Step 1: 기본 Button 컴포넌트 생성 (primary · md)**

```js
const pos=FindEmptySpace({width:1200,height:600,direction:"bottom",padding:80,nodeId:"<foundations의 ID>"})
btn=Insert(document,{type:"frame",name:"Button",x:pos.x,y:pos.y,reusable:true,layout:"horizontal",gap:"$sp-2",padding:[12,22],alignItems:"center",justifyContent:"center",fill:"$green",cornerRadius:"$r-pill",stroke:"$ink-900",strokeWidth:"$bw-bold",strokeAlignment:"outer",effect:[{type:"shadow",shadowType:"outer",offset:{x:4,y:4},blur:0,spread:0,color:"$ink-900"}],placeholder:true})
btnLabel=Insert(btn,{type:"text",name:"라벨",content:"Primary",fontFamily:"$font-body",fontSize:15,fontWeight:"$fw-bold",lineHeight:"$lh-none",fill:"$ink-900"})
Update(btn,{placeholder:false})
```

`fontSize` 를 변수가 아닌 리터럴 15로 둔 이유: 버튼 폰트 크기(14/15/17)는 타이포 스케일(`fs-sm` 14 / `fs-body` 16)과 값이 다른 독립 스케일이다. 변수를 만들지 않고 크기 변형마다 직접 지정한다.

- [ ] **Step 2: 치수 검증**

```
mcp__pencil__snapshot_layout(filePath: "<위 경로>", nodeId: "<btn의 ID>")
```

기대: height ≈ **44**.

- 39이 나오면 `strokeAlignment` 가 레이아웃에 포함되지 않은 것이다 → 프레임에 `layoutIncludeStroke: true` 를 추가하고 다시 측정한다
- 그래도 39면 Pencil이 stroke를 레이아웃에서 제외하는 것이다. 이 경우 **44를 강제하지 말고** 39를 그대로 두되, 핸드오프 문서 5절("Pencil로 표현하지 못한 것")에 "버튼 높이는 테두리 제외값. 구현 시 border-box 기준 44px" 로 기록한다

- [ ] **Step 3: 변형·크기 쇼케이스 프레임**

컴포넌트 자체는 primary·md 하나만 두고, **변형과 크기는 인스턴스에 오버라이드**로 표현한다. 쇼케이스는 `/design` 페이지의 Button 섹션에 대응한다.

```js
const pos=FindEmptySpace({width:1200,height:400,direction:"right",padding:60,nodeId:"<btn의 ID>"})
show=Insert(document,{type:"frame",name:"Button 쇼케이스",x:pos.x,y:pos.y,layout:"vertical",gap:"$sp-5",padding:"$sp-6",fill:"$surface-card",cornerRadius:"$r-xl",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner",placeholder:true})

pop=[{type:"shadow",shadowType:"outer",offset:{x:4,y:4},blur:0,spread:0,color:"$ink-900"}]
variants=[
  ["primary","$green","$ink-900","$ink-900",true],
  ["accent","$coral","$ink-900","$ink-900",true],
  ["secondary","$surface-card","$ink-900","$ink-900",false],
  ["secondary2","$surface-card","$ink-900","$ink-900",true],
  ["yellow","$yellow","$ink-900","$ink-900",true],
  ["ghost",null,"$ink-900",null,false],
  ["danger","$danger","#ffffff","$ink-900",true],
  ["link",null,"$green-ink",null,false]
]
vrow=Insert(show,{type:"frame",name:"변형",layout:"horizontal",gap:"$sp-4",alignItems:"center"})
for (const [name,bg,fg,bd,hasPop] of variants) {
  Insert(vrow,{type:"ref",ref:btn,name:name,fill:bg===null?[]:bg,stroke:bd===null?[]:bd,effect:hasPop?pop:[],descendants:{"라벨":{content:name,fill:fg}}})
}
```

- [ ] **Step 4: 크기 변형 행**

```js
sizes=[["sm",[8,16],14],["md",[12,22],15],["lg",[16,30],17]]
srow=Insert(show,{type:"frame",name:"크기",layout:"horizontal",gap:"$sp-4",alignItems:"center"})
for (const [name,pad,fs] of sizes) {
  Insert(srow,{type:"ref",ref:btn,name:name,padding:pad,descendants:{"라벨":{content:name,fontSize:fs}}})
}
Insert(srow,{type:"ref",ref:btn,name:"icon",padding:0,width:44,height:44,descendants:{"라벨":{content:"＋",fontSize:18}}})
Insert(srow,{type:"ref",ref:btn,name:"disabled",opacity:0.5,descendants:{"라벨":{content:"disabled"}}})
Update(show,{placeholder:false})
```

- [ ] **Step 5: 육안 검증**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<show의 ID>")
```

체크리스트:
- 변형 8개가 모두 보이고 `/design` 페이지의 Button 섹션과 색이 일치한다
- `ghost` 와 `link` 에 테두리와 그림자가 없다
- `danger` 의 글자가 흰색이다 (다른 변형은 잉크색)
- 스티커 그림자가 있는 변형(primary/accent/secondary2/yellow/danger)에서 오른쪽·아래로 4px 오프셋의 **번짐 없는** 검은 그림자가 보인다
- 크기 3종의 높이가 눈에 띄게 다르다 (sm < md < lg)
- `icon` 이 정사각형이다

`fill: []` 로 배경을 지운 변형에서 배경이 여전히 그린으로 보이면, 빈 배열 대신 `fill: "#00000000"` (완전 투명)을 시도한다.

- [ ] **Step 6: 핸드오프 문서에 차이 기록**

`docs/pencil-handoff.md` 의 "코드 ↔ 문서 차이" 표에 아래 두 행을 추가한다.

| 항목 | `docs/design-tokens.md` | 코드 | 시안이 따른 것 |
|---|---|---|---|
| 버튼 변형 수 | 4종 (primary/accent/secondary/ghost) | 8종 (+secondary2/yellow/danger/link) | 코드 (8종) |
| 버튼 sm 높이 | 33px | 계산식대로면 35px | 35px |

- [ ] **Step 7: 커밋**

```bash
git add pintage.pen docs/pencil-handoff.md
git commit -m "design: L1 Button 컴포넌트 (변형 8종 · 크기 4종)"
```

---

## Task 6: L1 컴포넌트 — Input · Label · TagChip

**Files:**
- Modify: `pintage.pen`
- Read: `components/ui/input.tsx`, `components/ui/label.tsx`, `components/tag-chip.tsx`
- Modify: `docs/pencil-handoff.md` (변수 대조표 채우기)

**Interfaces:**
- Consumes: Task 1·2 변수
- Produces: reusable 노드 `Input`(내부 텍스트 이름 `값`), `Label`(내부 텍스트 이름 `라벨텍스트`), `TagChip`(내부 텍스트 이름 `태그명`)

**스펙 출처:** `docs/design-tokens.md` 「인풋」, 「태그 칩」 + 해당 코드 파일

Input: 높이 43 (상하패딩 12 + 폰트 16 + 테두리 1.5×2) · 좌우패딩 14 · 배경 `$surface-card` · `cornerRadius: "$r-md"` · 테두리 `$ink-100` 1.5 · placeholder `$ink-300`
- focus 상태: 테두리 `$ink-900` + 바깥 링 3px `$sky` 55% 투명 → Pencil에는 `outline` 개념이 없으므로 **바깥 링은 별도 사각형을 뒤에 깔아** 표현한다
- error 상태: 테두리 `$danger`

Label: 14px / `$fw-semibold` / `$ink-700` / 필드와 6px 간격

TagChip: 높이 29 (상하패딩 6 + 폰트 14×lh1 + 테두리 1.5×2) · 좌우패딩 13 · `cornerRadius: "$r-pill"` · 14px `$fw-semibold`
- 기본: 배경 `$surface-card` / 글자 `$ink-700` / 테두리 `$ink-100` 1.5
- active: 배경 `$green` / 글자 `$ink-900` / 테두리 `$ink-900` 1.5
- 제거(×) 버튼: opacity 0.6 / `$fw-bold` / 텍스트와 7px 간격

---

- [ ] **Step 1: Label 컴포넌트**

```js
const pos=FindEmptySpace({width:900,height:500,direction:"bottom",padding:80,nodeId:"<Button 쇼케이스의 ID>"})
label=Insert(document,{type:"frame",name:"Label",x:pos.x,y:pos.y,reusable:true,layout:"horizontal",placeholder:true})
Insert(label,{type:"text",name:"라벨텍스트",content:"샵 이름",fontFamily:"$font-body",fontSize:"$fs-sm",fontWeight:"$fw-semibold",fill:"$ink-700"})
Update(label,{placeholder:false})
```

- [ ] **Step 2: Input 컴포넌트**

```js
const pos=FindEmptySpace({width:320,height:60,direction:"right",padding:60,nodeId:"<label의 ID>"})
input=Insert(document,{type:"frame",name:"Input",x:pos.x,y:pos.y,reusable:true,layout:"horizontal",alignItems:"center",padding:[12,14],width:320,fill:"$surface-card",cornerRadius:"$r-md",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner",placeholder:true})
inputValue=Insert(input,{type:"text",name:"값",content:"예: 서울 세컨핸드",fontFamily:"$font-body",fontSize:"$fs-body",fill:"$ink-300",textGrowth:"fixed-width",width:"fill_container"})
Update(input,{placeholder:false})
```

- [ ] **Step 3: 치수 검증**

```
mcp__pencil__snapshot_layout(filePath: "<위 경로>", nodeId: "<input의 ID>")
```

기대: height ≈ **43** (`strokeAlignment: "inner"` 이므로 12+12+16 = 40 에 테두리가 안쪽으로 들어가 40~43). 40이 나오면 정상으로 간주하고 핸드오프 문서에 "구현 시 border-box 43px" 로 기록한다.

- [ ] **Step 4: TagChip 컴포넌트**

```js
const pos=FindEmptySpace({width:200,height:40,direction:"right",padding:60,nodeId:"<input의 ID>"})
chip=Insert(document,{type:"frame",name:"TagChip",x:pos.x,y:pos.y,reusable:true,layout:"horizontal",gap:7,alignItems:"center",padding:[6,13],fill:"$surface-card",cornerRadius:"$r-pill",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner",placeholder:true})
chipText=Insert(chip,{type:"text",name:"태그명",content:"아메카지",fontFamily:"$font-body",fontSize:"$fs-sm",fontWeight:"$fw-semibold",lineHeight:"$lh-none",fill:"$ink-700"})
chipX=Insert(chip,{type:"text",name:"제거버튼",content:"×",fontFamily:"$font-body",fontSize:"$fs-sm",fontWeight:"$fw-bold",lineHeight:"$lh-none",fill:"$ink-700",opacity:0.6,enabled:false})
Update(chip,{placeholder:false})
```

제거 버튼은 `enabled: false` 로 기본 숨김이다. 필요한 인스턴스에서 `descendants:{"제거버튼":{enabled:true}}` 로 켠다.

- [ ] **Step 5: 쇼케이스 프레임**

```js
const pos=FindEmptySpace({width:1000,height:400,direction:"bottom",padding:60,nodeId:"<label의 ID>"})
formShow=Insert(document,{type:"frame",name:"Input · TagChip 쇼케이스",x:pos.x,y:pos.y,layout:"vertical",gap:"$sp-5",padding:"$sp-6",fill:"$surface-card",cornerRadius:"$r-xl",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner",placeholder:true})

fieldRow=Insert(formShow,{type:"frame",name:"인풋 상태",layout:"horizontal",gap:"$sp-5",alignItems:"start"})
const fields=[
  ["기본","예: 서울 세컨핸드","$ink-300","$ink-100","구글 Places 자동완성으로 입력","$ink-500"],
  ["포커스","포커스 상태","$ink-900","$ink-900","클릭 시 sky 포커스 링","$ink-500"],
  ["에러","이미 사용 중","$ink-900","$danger","이미 사용 중인 별명입니다","$danger"]
]
for (const [state,value,valueColor,borderColor,hint,hintColor] of fields) {
  col=Insert(fieldRow,{type:"frame",name:state,layout:"vertical",gap:6})
  Insert(col,{type:"ref",ref:label,name:state+" 라벨",descendants:{"라벨텍스트":{content:state,fill:state==="에러"?"$danger":"$ink-700"}}})
  Insert(col,{type:"ref",ref:input,name:state+" 필드",stroke:borderColor,descendants:{"값":{content:value,fill:valueColor}}})
  Insert(col,{type:"text",name:state+" 힌트",content:hint,fontFamily:"$font-body",fontSize:"$fs-xs",fill:hintColor})
}

chipRow=Insert(formShow,{type:"frame",name:"태그칩",layout:"horizontal",gap:"$sp-2",alignItems:"center"})
const tags=[["아메카지",true,false],["워크웨어",false,false],["밀리터리",false,false],["Y2K",true,false],["미니멀",true,true]]
for (const [t,active,removable] of tags) {
  Insert(chipRow,{type:"ref",ref:chip,name:t,fill:active?"$green":"$surface-card",stroke:active?"$ink-900":"$ink-100",descendants:{"태그명":{content:t,fill:active?"$ink-900":"$ink-700"},"제거버튼":{enabled:removable,fill:active?"$ink-900":"$ink-700"}}})
}
Update(formShow,{placeholder:false})
```

- [ ] **Step 6: 육안 검증**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<formShow의 ID>")
```

체크리스트:
- 인풋 3종의 테두리 색이 각각 회색·검정·빨강으로 다르다
- 에러 필드의 라벨·힌트가 빨간색이다
- placeholder(기본 필드)의 글자가 값이 든 필드보다 흐리다
- 태그칩 active(그린 배경 + 잉크 테두리)와 기본(흰 배경 + 회색 테두리)이 구분된다
- 마지막 칩에만 × 가 보인다
- 칩 높이가 29px 내외로 균일하다

> **포커스 링 미구현**: 위 "포커스" 필드는 테두리 색만 잉크로 바꿨고 3px sky 링은 표현하지 않았다. 필요하면 `Input` 인스턴스 뒤에 `$sky` 색 + 낮은 opacity 사각형을 깔아 흉내낼 수 있으나, 정적 시안에서 값이 낮으므로 **생략하고 핸드오프 문서에 기록**한다.

- [ ] **Step 7: 핸드오프 문서 — 변수 대조표 채우기**

```
mcp__pencil__get_variables(filePath: "<위 경로>")
```

출력의 변수 이름·값을 `app/globals.css` 의 `:root` 블록(1–140행)과 대조해 `docs/pencil-handoff.md` 3절 표를 채운다. 불일치가 있으면 **Pencil 쪽을 고친다** (globals.css가 소스 오브 트루스).

`--focus-ring`(color-mix 파생)과 `--shadow-*`(offset/blur)는 Pencil 변수로 등록하지 않았으므로 표에 "미등록 — 이유" 로 적는다.

- [ ] **Step 8: 커밋**

```bash
git add pintage.pen docs/pencil-handoff.md
git commit -m "design: L1 Input · Label · TagChip + 변수 대조표"
```

---

## Task 7: L1 컴포넌트 — MapPin · MapCluster · 나머지 원자

**Files:**
- Modify: `pintage.pen`
- Read: `components/map/pin.tsx`, `docs/pencil-component-inventory.md`

**Interfaces:**
- Consumes: Task 1·2 변수, Task 4 인벤토리
- Produces: reusable 노드 `MapPin`, `MapCluster`, `RatingStars`, `Avatar`, `Badge` 및 인벤토리가 요구하는 나머지 L1

**MapPin 정확한 지오메트리** (`components/map/pin.tsx` 에서 그대로 가져옴):

- viewBox: `[0, 0, 24, 30]`
- 기본 크기 24×30, 활성 32×40
- `fillRule: "evenodd"` — 두 서브패스가 결합돼 가운데 구멍이 실제로 뚫린다
- geometry (티어드롭 + 구멍을 이어붙인 하나의 path):

```
M12 0C5.373 0 0 5.373 0 12c0 9 12 18 12 18s12-9 12-18C24 5.373 18.627 0 12 0Z M15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 0 0 7.2 0Z
```

- 기본 fill `$green` / 저장됨 `$coral` / 활성은 크기만 1.33배 + 그림자 `0 6px 18px rgba(36,35,30,0.08)`

**MapCluster**: 원형. 2–9개 → 36×36 / 14px, 10개+ → 44×44 / 16px. 배경 `$green` · 테두리 `$ink-900` 2.5 · 스티커 그림자 4px · 숫자 `$fw-black` `$ink-900` 중앙 정렬

---

- [ ] **Step 1: MapPin 컴포넌트**

```js
const pos=FindEmptySpace({width:600,height:200,direction:"bottom",padding:80,nodeId:"<Input 쇼케이스의 ID>"})
pin=Insert(document,{type:"frame",name:"MapPin",x:pos.x,y:pos.y,reusable:true,layout:"none",width:24,height:30,placeholder:true})
pinPath=Insert(pin,{type:"path",name:"핀모양",x:0,y:0,width:24,height:30,viewBox:[0,0,24,30],fillRule:"evenodd",geometry:"M12 0C5.373 0 0 5.373 0 12c0 9 12 18 12 18s12-9 12-18C24 5.373 18.627 0 12 0Z M15.6 12a3.6 3.6 0 1 0-7.2 0 3.6 3.6 0 0 0 7.2 0Z",fill:"$green"})
Update(pin,{placeholder:false})
```

- [ ] **Step 2: 구멍이 뚫렸는지 검증**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<pin의 ID>")
```

기대: 물방울 모양 안쪽에 **투명한 원형 구멍**이 뚫려 있다 (배경 캔버스 색이 비쳐 보임).

구멍이 안 뚫리고 초록으로 꽉 차 있으면 `fillRule` 이 적용되지 않은 것이다. `fillRule: "evenodd"` 철자를 확인하고, 그래도 안 되면 구멍 자리에 캔버스 배경색 원을 덮는 방식으로 대체한 뒤 핸드오프 문서에 "구멍은 투명 펀치가 아니라 색 덮기 — 구현은 evenodd path" 로 기록한다.

- [ ] **Step 3: MapCluster 컴포넌트**

```js
const pos=FindEmptySpace({width:200,height:100,direction:"right",padding:60,nodeId:"<pin의 ID>"})
cluster=Insert(document,{type:"frame",name:"MapCluster",x:pos.x,y:pos.y,reusable:true,layout:"horizontal",alignItems:"center",justifyContent:"center",width:36,height:36,fill:"$green",cornerRadius:"$r-pill",stroke:"$ink-900",strokeWidth:"$bw-bold",strokeAlignment:"inner",effect:[{type:"shadow",shadowType:"outer",offset:{x:4,y:4},blur:0,spread:0,color:"$ink-900"}],placeholder:true})
Insert(cluster,{type:"text",name:"개수",content:"7",fontFamily:"$font-body",fontSize:"$fs-sm",fontWeight:"$fw-black",lineHeight:"$lh-none",fill:"$ink-900"})
Update(cluster,{placeholder:false})
```

- [ ] **Step 4: 핀·클러스터 쇼케이스**

`/design` 페이지의 "Map Pin · Cluster" 섹션과 같은 6종을 배치한다. 배경은 `$paper-2` 로 해서 투명 구멍이 보이게 한다.

```js
const pos=FindEmptySpace({width:800,height:220,direction:"bottom",padding:60,nodeId:"<pin의 ID>"})
pinShow=Insert(document,{type:"frame",name:"MapPin 쇼케이스",x:pos.x,y:pos.y,layout:"horizontal",gap:"$sp-7",padding:"$sp-6",alignItems:"end",fill:"$paper-2",cornerRadius:"$r-xl",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner",placeholder:true})
const pins=[["기본","$green",24,30,false],["저장","$coral",24,30,false],["활성","$green",32,40,true],["저장+활성","$coral",32,40,true]]
for (const [name,color,w,h,hasShadow] of pins) {
  col=Insert(pinShow,{type:"frame",name:name,layout:"vertical",gap:"$sp-2",alignItems:"center"})
  Insert(col,{type:"ref",ref:pin,name:name+" 핀",width:w,height:h,x:0,y:0,effect:hasShadow?[{type:"shadow",shadowType:"outer",offset:{x:0,y:6},blur:18,spread:0,color:"#24231e14"}]:[],descendants:{"핀모양":{fill:color,width:w,height:h}}})
  Insert(col,{type:"text",name:name+" 라벨",content:name,fontFamily:"$font-body",fontSize:"$fs-xs",fill:"$ink-500"})
}
for (const [name,count,size,fs] of [["클러스터 2–9","7",36,14],["클러스터 10+","24",44,16]]) {
  col=Insert(pinShow,{type:"frame",name:name,layout:"vertical",gap:"$sp-2",alignItems:"center"})
  Insert(col,{type:"ref",ref:cluster,name:name+" 마커",width:size,height:size,descendants:{"개수":{content:count,fontSize:fs}}})
  Insert(col,{type:"text",name:name+" 라벨",content:name,fontFamily:"$font-body",fontSize:"$fs-xs",fill:"$ink-500"})
}
Update(pinShow,{placeholder:false})
```

`#24231e14` 는 `rgba(36,35,30,0.08)` 의 8비트 알파 표기다 (0.08 × 255 ≈ 20 = 0x14).

- [ ] **Step 5: 나머지 L1 컴포넌트**

`docs/pencil-component-inventory.md` 의 L1 목록에서 아직 안 만든 것을 만든다. 최소 아래 3개는 인벤토리에 반드시 포함돼 있어야 한다 (없으면 Task 4로 돌아가 추가한다).

- **RatingStars** — 후기 별점 1~5. `icon` 노드 (`library: "lucide"`, `icon: "star"`) 5개를 가로 배치. 채워진 별 `$yellow`, 빈 별 `$ink-100`. 컴포넌트는 5개 모두 채운 상태로 만들고, 인스턴스에서 `descendants` 로 뒤쪽 별의 `fill` 을 `$ink-100` 으로 덮어 3.5점 등을 표현한다
- **Avatar** — 원형. 크기 32/40/48. 배경 `$paper-2`, 테두리 `$ink-100` 1.5. 이미지가 들어갈 자리는 `mcp__pencil__batch_design` 의 `Generate(nodeId, "stock", "portrait person")` 으로 채운다
- **Badge** — `docs/design-tokens.md` 「배지」 스펙: 해당 색 원색 배경 + `$ink-900` 2.5 아웃라인 + 흰 핀홀 비드(11px, `$paper`) + 자기 색 어두운 톤 오프셋 그림자 4px (green→`#3f7a24`, yellow→`#c7a51e`, lilac→`#6b4c9a`, coral→`#b23d2c`)

각 컴포넌트를 만든 뒤 반드시 `Update(<id>, {placeholder:false})` 로 해제한다.

- [ ] **Step 6: 육안 검증**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<pinShow의 ID>")
```

체크리스트:
- 핀 4종이 보이고, 활성 2종이 기본 2종보다 눈에 띄게 크다
- 저장 핀이 코랄색이다
- 모든 핀 가운데에 구멍이 뚫려 배경(`paper-2`)이 비친다
- 클러스터 2종이 원형이고, 10+ 가 더 크다
- 클러스터에 스티커 그림자가 있다

- [ ] **Step 7: 커밋**

```bash
git add pintage.pen
git commit -m "design: L1 MapPin · MapCluster · RatingStars · Avatar · Badge"
```

---

## Task 8: 검증 슬라이스 — 지도 메인 (데스크톱) ⛔ 사용자 확인 게이트

**Files:**
- Modify: `pintage.pen`
- Read: `docs/pencil-component-inventory.md`, 와이어프레임 이미지

**Interfaces:**
- Consumes: Task 5·6·7의 L1 컴포넌트 전부
- Produces: 화면 프레임 `D · 지도 메인`. **이 화면의 승인이 Task 9 이후의 전제조건이다.**

**⛔ 이 태스크는 사용자 확인 없이 다음으로 넘어가지 않는다.** 스펙에서 정한 검증 게이트다.

지도 메인은 사이드바 + 지도 + 핀 + 상세 패널이 겹치는 가장 어려운 화면이다. 여기서 L1 컴포넌트가 실제 화면에서 성립하는지 확인하고, 안 되면 **Task 9로 가기 전에 L1을 고친다.**

---

- [ ] **Step 1: 와이어프레임에서 지도 메인 레이아웃 확인**

Task 4 Step 1에서 만든 이미지를 다시 열어 지도 메인 화면의 구조를 확인한다. 최소한 아래를 파악한다: 사이드바 폭 / 헤더 높이 / 검색 필드 위치 / 리스트 아이템 구조 / 지도 위 컨트롤 위치 / 하단 CTA 위치.

- [ ] **Step 2: 화면 프레임 + 헤더**

```js
const pos=FindEmptySpace({width:1440,height:1024,direction:"bottom",padding:200,nodeId:"<MapPin 쇼케이스의 ID>"})
mapScreen=Insert(document,{type:"frame",name:"D · 지도 메인",x:pos.x,y:pos.y,layout:"vertical",width:1440,height:1024,fill:"$paper",clip:true,theme:{device:"desktop"},placeholder:true})
```

헤더는 아직 L3 `SiteHeader` 가 없으므로 **이 화면 안에 직접 만든다.** Task 10에서 이 구조를 컴포넌트로 승격한다.

- [ ] **Step 3: 본문 — 사이드바 + 지도**

지도 타일은 이미지로 대체한다.

```js
Generate("<지도 영역 노드의 ID>", "stock", "city map aerial")
```

핀은 `MapPin` 인스턴스를 지도 위에 절대 위치로 얹는다. 지도 영역 프레임은 `layout: "none"` 으로 두고 각 핀에 `x`/`y` 를 준다 (**둘 다 반드시 지정**).

- [ ] **Step 4: `placeholder` 해제 + 육안 검증**

```js
Update("<mapScreen의 ID>",{placeholder:false})
```

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<mapScreen의 ID>")
```

체크리스트 (Global Constraints + 스펙 7절):
- 레이아웃이 붕괴하지 않았고 1440×1024 안에 다 들어간다
- 사이드바와 지도의 폭 비율이 와이어프레임과 비슷하다
- 핀이 지도 위에 얹혀 있고 잘리지 않았다
- 버튼·칩·인풋이 **`ref` 인스턴스**다 (직접 그린 도형이 아님)
- 하드코딩 헥스가 없다 (`batch_get` 으로 몇 개 노드의 `fill` 을 확인)
- 텍스트 대비가 충분하다

- [ ] **Step 5: ⛔ 사용자에게 스크린샷을 보여주고 확인 요청**

사용자에게 아래를 묻는다:

1. 이 방향으로 나머지 화면을 진행해도 되는가
2. L1 컴포넌트 중 고쳐야 할 것이 있는가
3. 와이어프레임과 다르게 가고 싶은 부분이 있는가

**승인 전까지 Task 9로 넘어가지 않는다.** 수정 요청이 있으면 컴포넌트를 고치고(삭제 후 재생성이 아니라 `Update`) 이 스텝을 반복한다.

- [ ] **Step 6: 커밋**

```bash
git add pintage.pen
git commit -m "design: 검증 슬라이스 — 지도 메인 데스크톱"
```

---

## Task 9: L2 컴포넌트 (분자)

**Files:**
- Modify: `pintage.pen`
- Read: `docs/pencil-component-inventory.md`

**Interfaces:**
- Consumes: Task 5·6·7의 L1 컴포넌트, Task 4 인벤토리, Task 8에서 확정된 방향
- Produces: 인벤토리의 L2 목록에 있는 모든 reusable 노드. 각각의 ID와 내부 노드 이름을 기록해 Task 10·11이 `descendants` 로 참조할 수 있게 한다

**전제:** Task 8의 사용자 승인이 끝났다.

인벤토리 초안 기준 L2 목록 (Task 4의 실제 인벤토리가 우선한다):
`Card`(흰색/틴트 7종/스티커) · `ShopListItem` · `ReviewCard` · `BoardRow` · `SearchField` · `FilterBar` · `PhotoUploadSlot` · `ZoomControl`

**Card 스펙** (`docs/design-tokens.md` 「카드」): 패딩 32 · `cornerRadius: "$r-xl"` · 흰 카드는 테두리 `$ink-100` 1.5 + 그림자 `0 6px 18px rgba(36,35,30,0.08)` → `{type:"shadow",shadowType:"outer",offset:{x:0,y:6},blur:18,color:"#24231e14"}` · 틴트 카드는 테두리 없음 · outlined 변형은 `$ink-900` 2.5 + 스티커 그림자 4px

---

- [ ] **Step 1: Card 컴포넌트 — 나머지 L2의 본보기**

Card는 스펙이 완전히 확정돼 있으므로 먼저 만든다. **이 코드가 나머지 L2 컴포넌트를 만드는 패턴의 본보기**다.

```js
const pos=FindEmptySpace({width:1200,height:500,direction:"bottom",padding:80,nodeId:"<MapPin 쇼케이스의 ID>"})
card=Insert(document,{type:"frame",name:"Card",x:pos.x,y:pos.y,reusable:true,layout:"vertical",gap:"$sp-4",padding:"$sp-6",width:360,fill:"$surface-card",cornerRadius:"$r-xl",stroke:"$ink-100",strokeWidth:"$bw",strokeAlignment:"inner",effect:[{type:"shadow",shadowType:"outer",offset:{x:0,y:6},blur:18,spread:0,color:"#24231e14"}],placeholder:true})
cardHead=Insert(card,{type:"frame",name:"헤더",layout:"vertical",gap:"$sp-1",width:"fill_container"})
Insert(cardHead,{type:"text",name:"제목",content:"서울 빈티지 아카이브",fontFamily:"$font-body",fontSize:"$fs-h4",fontWeight:"$fw-bold",lineHeight:"$lh-snug",fill:"$ink-900",textGrowth:"fixed-width",width:"fill_container"})
Insert(cardHead,{type:"text",name:"부제",content:"성수동 · ★ 4.6 · 후기 128",fontFamily:"$font-body",fontSize:"$fs-sm",fontWeight:"$fw-medium",lineHeight:"$lh-normal",fill:"$ink-500",textGrowth:"fixed-width",width:"fill_container"})
Insert(card,{type:"text",name:"본문",content:"워크웨어와 밀리터리 셀렉션이 강한 편집샵. 가격대는 중가.",fontFamily:"$font-body",fontSize:"$fs-body",lineHeight:"$lh-normal",fill:"$ink-700",textGrowth:"fixed-width",width:"fill_container"})
cardFoot=Insert(card,{type:"frame",name:"푸터",layout:"horizontal",gap:"$sp-2",alignItems:"center"})
Insert(cardFoot,{type:"ref",ref:"<Button의 ID>",name:"저장 버튼",padding:[8,16],descendants:{"라벨":{content:"저장",fontSize:14}}})
Insert(cardFoot,{type:"ref",ref:"<Button의 ID>",name:"후기 버튼",padding:[8,16],fill:"$surface-card",effect:[],descendants:{"라벨":{content:"후기 보기",fontSize:14}}})
Update(card,{placeholder:false})
```

주목할 점 — 나머지 L2에도 그대로 적용한다:
- 버튼을 `type:"ref"` 로 넣고 `descendants` 로 라벨을 덮어썼다 (복사하지 않음)
- 크기 변형(sm)은 컴포넌트를 새로 만들지 않고 `padding` + `descendants.라벨.fontSize` 오버라이드로 처리했다
- 텍스트 노드에 `제목`/`부제`/`본문` 같은 **고유하고 의미 있는 이름**을 줬다 — Task 11이 이 이름으로 내용을 바꾼다
- 카드 폭만 `360` 으로 고정하고 내부는 전부 `fill_container` 다

틴트 변형(green/yellow/coral/sky/lilac/mint/paper) 7종과 outlined 변형은 **컴포넌트를 늘리지 않고 인스턴스 오버라이드**로 표현한다. 틴트는 `fill` 을 해당 틴트 변수로 바꾸고 `stroke: []`, outlined는 `stroke:"$ink-900"`, `strokeWidth:"$bw-bold"`, 그림자를 스티커(`offset {x:4,y:4}, blur:0`)로 바꾼다.

- [ ] **Step 2: 나머지 L2 컴포넌트를 하나씩 만든다**

인벤토리의 L2 순서대로 진행한다. **각 컴포넌트마다 별도의 `batch_design` 호출**을 쓴다 — 그래야 생성된 노드 ID를 받아 다음 컴포넌트에서 참조할 수 있다.

각 컴포넌트에 공통으로 적용할 것:
- `reusable: true`
- 생성 중 `placeholder: true`, 완료 시 해제
- 내부 L1은 반드시 `{type:"ref", ref:<L1의 ID>}` 로 넣는다 (복사 금지)
- 인스턴스에서 덮어쓸 텍스트 노드에 **의미 있는 고유 이름**을 준다 (`샵이름`, `평점`, `주소` 등) — Task 11에서 `descendants` 키로 쓴다
- `FindEmptySpace` 로 컴포넌트 밴드(캔버스 상단) 안에 배치한다. 앵커는 직전에 만든 컴포넌트의 ID

- [ ] **Step 3: 각 컴포넌트 직후 구조 검증**

```
mcp__pencil__batch_get(filePath: "<위 경로>", nodeIds: ["<방금 만든 컴포넌트 ID>"], readDepth: 3)
```

확인:
- L1이 `type: "ref"` 로 들어가 있다 (`type: "frame"` 이면 복사한 것 → 고친다)
- `fill`/`stroke`/`cornerRadius` 값이 `$` 로 시작하는 변수 참조다
- `reusable: true` 다

- [ ] **Step 4: L2 전체 쇼케이스 + 육안 검증**

L2 컴포넌트를 한 프레임에 모아 배치하고 스크린샷 한 장으로 확인한다. Card는 기본·틴트 7종·outlined를 나란히 놓아 `/design` 페이지의 Card 섹션과 대조한다.

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<L2 쇼케이스의 ID>")
```

체크리스트: 레이아웃 붕괴 없음 · 내용 잘림 없음 · 대비 충분 · 정렬·간격 균일 · `placeholder` 잔여 없음 · 틴트 카드에 테두리가 없음 · outlined 카드에 스티커 그림자가 있음

- [ ] **Step 5: 커밋**

```bash
git add pintage.pen
git commit -m "design: L2 분자 컴포넌트"
```

---

## Task 10: L3 컴포넌트 (유기체)

**Files:**
- Modify: `pintage.pen`
- Read: `docs/pencil-component-inventory.md`, `components/site-header.tsx`

**Interfaces:**
- Consumes: L1·L2 컴포넌트
- Produces: 인벤토리의 L3 목록 — 초안 기준 `SiteHeader` · `ShopDetailPanel` · `LoginModal` · `ReviewForm`

---

- [ ] **Step 1: Task 8에서 직접 만든 헤더를 `SiteHeader` 컴포넌트로 승격**

Task 8 Step 2에서 지도 메인 안에 직접 만든 헤더 구조를 재사용한다. 새로 그리지 말고 `Copy` 로 컴포넌트 밴드에 복제한 뒤 `reusable: true` 를 준다.

```js
const pos=FindEmptySpace({width:1440,height:120,direction:"bottom",padding:80,nodeId:"<L2 쇼케이스의 ID>"})
siteHeader=Copy("<지도 메인 안 헤더 노드의 ID>",document,{name:"SiteHeader",x:pos.x,y:pos.y,reusable:true,placeholder:true})
Update(siteHeader,{placeholder:false})
```

그다음 지도 메인의 원본 헤더를 이 컴포넌트의 인스턴스로 교체한다.

```js
Replace("<지도 메인 안 헤더 노드의 ID>",{type:"ref",ref:siteHeader,name:"헤더",width:"fill_container"})
```

- [ ] **Step 2: 나머지 L3 컴포넌트 생성**

인벤토리의 L3 목록을 Task 9 Step 1과 같은 방식으로 만든다. L2를 `ref` 로 품는다.

- [ ] **Step 3: 지도 메인이 깨지지 않았는지 확인**

Step 1에서 헤더를 교체했으므로 지도 메인을 다시 확인한다.

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<지도 메인의 ID>")
```

기대: Task 8 Step 4의 스크린샷과 시각적으로 동일하다. 다르면 `Replace` 의 `width` 오버라이드를 조정한다.

- [ ] **Step 4: 커밋**

```bash
git add pintage.pen
git commit -m "design: L3 유기체 컴포넌트 + 지도 메인 헤더 인스턴스화"
```

---

## Task 11: 데스크톱 화면 조립

**Files:**
- Modify: `pintage.pen`
- Read: `docs/pencil-component-inventory.md`, 와이어프레임 이미지

**Interfaces:**
- Consumes: L1·L2·L3 컴포넌트 전부, 인벤토리의 화면 목록
- Produces: 인벤토리 화면 목록의 데스크톱 화면 전부. 이름은 `D · <화면명>`

**조립 순서** — 미구현 화면 우선 (스펙 5.6절):
지도 메인(완료) → 샵 상세 패널 열림 → 필터 적용 → 샵 상세 모달 → 샵 등록 폼 → 후기 작성 → 로그인 → 랜딩 → 게시판 목록 → 게시글 상세 → 글쓰기 → 마이페이지

---

- [ ] **Step 1: 화면을 한 번에 하나씩 만든다**

**동시에 여러 화면을 진행하지 않는다** (Pencil 가이드라인). 하나를 끝내고 `placeholder` 를 해제한 뒤 다음으로 넘어간다.

각 화면 공통:
- `width: 1440`, `clip: true`, `theme: {device:"desktop"}`, 배경 `$paper`
- `FindEmptySpace` 의 `nodeId` 앵커에 **직전 화면의 ID**를 넘겨 가로로 이어 붙인다 (`direction: "right"`)
- 높이는 내용에 맞춰 정한다. 스크롤이 없으므로 **내용이 전부 보이는 높이**여야 한다
- 컴포넌트는 `ref` 인스턴스로만 넣는다. 화면 전용 1회성 요소(인벤토리 Step 6에서 그렇게 분류된 것)만 직접 그린다

- [ ] **Step 2: 화면마다 검증**

각 화면을 끝낼 때:

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<화면 ID>")
```

체크리스트:
- 와이어프레임의 해당 화면과 구조가 대응한다 (요소 위치·순서)
- 내용이 프레임 밖으로 잘리지 않았다
- 텍스트 대비 충분 — 특히 `$coral` 배경 위 텍스트는 반드시 `$ink-900` (흰색은 WCAG AA 미달 2.9:1)
- `placeholder` 해제됨

- [ ] **Step 3: 화면 3장마다 커밋**

```bash
git add pintage.pen
git commit -m "design: 데스크톱 화면 — <화면명들>"
```

한 커밋에 화면 3장씩 묶는다. 12장이면 4번 커밋된다.

- [ ] **Step 4: 전체 커버리지 확인**

인벤토리의 화면 목록 표에서 "데스크톱 ✓" 인 화면이 전부 만들어졌는지 대조한다. 빠진 화면이 있으면 만든다.

```
mcp__pencil__get_editor_state(include_schema: false)
```

최상위 노드에 `D · ` 로 시작하는 프레임 개수가 인벤토리의 데스크톱 화면 수와 일치해야 한다.

---

## Task 12: 모바일 화면 조립

**Files:**
- Modify: `pintage.pen`

**Interfaces:**
- Consumes: Task 11의 데스크톱 화면, 전체 컴포넌트
- Produces: 인벤토리 화면 목록의 모바일 화면 전부. 이름은 `M · <화면명>`

**핵심:** 컴포넌트를 다시 만들지 않는다. `theme: {device:"mobile"}` 로 타이포를 자동 전환하고 **레이아웃만 재구성**한다.

---

- [ ] **Step 1: 데스크톱 화면을 복제해 모바일로 재구성**

화면 하나씩. 데스크톱 화면을 `Copy` 한 뒤 폭을 375로 줄이고 레이아웃을 세로로 재배치한다.

```js
const pos=FindEmptySpace({width:375,height:812,direction:"right",padding:80,nodeId:"<직전 모바일 화면의 ID>"})
mScreen=Copy("<대응 데스크톱 화면의 ID>",document,{name:"M · <화면명>",x:pos.x,y:pos.y,width:375,theme:{device:"mobile"},placeholder:true})
```

복제 후 손봐야 할 것:
- 가로 2단 구조(사이드바+본문)를 세로 1단으로 바꾼다
- 지도 화면은 사이드바를 하단 시트나 카드 캐러셀로 바꾼다 (와이어프레임에 해당 변형이 있으면 그것을 따른다)
- `fill_container` 인 요소는 자동으로 줄어든다. 고정 px 폭인 요소만 손본다

> **`Copy` 주의**: 복제하면 자손 노드의 ID가 전부 새로 생긴다. 원본 ID로 `Update` 를 호출하면 실패한다. 자손을 고쳐야 하면 `Copy` 호출 자체의 `descendants` 로 하거나, 복제 후 `batch_get` 으로 **새 ID를 다시 읽어서** 쓴다.

- [ ] **Step 2: 화면마다 검증**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "<모바일 화면 ID>")
```

체크리스트:
- 375px 안에 가로로 넘치는 요소가 없다
- 제목(Display/H1/H2/H3)이 데스크톱보다 작다 → 테마 축이 동작한 증거
- H4 이하 본문 크기는 데스크톱과 같다
- 버튼·칩이 여전히 `ref` 인스턴스다

- [ ] **Step 3: 화면 3장마다 커밋**

```bash
git add pintage.pen
git commit -m "design: 모바일 화면 — <화면명들>"
```

---

## Task 13: 핸드오프 마무리

**Files:**
- Modify: `docs/pencil-handoff.md`
- Modify: `pintage.pen` (정리만)

**Interfaces:**
- Consumes: 전체 문서
- Produces: 구현 착수 가능한 상태의 `docs/pencil-handoff.md`

---

- [ ] **Step 1: 문서 전체 정리**

```
mcp__pencil__get_editor_state(include_schema: false)
```

확인 후 처리:
- `__` 로 시작하는 프로브 노드가 남아 있으면 삭제
- `placeholder: true` 가 남은 프레임이 있으면 해제
- 최상위 노드가 [Foundations · 컴포넌트들 · `D · ` 화면들 · `M · ` 화면들] 로만 구성돼 있다

- [ ] **Step 2: 변수 최종 대조**

```
mcp__pencil__get_variables(filePath: "<위 경로>")
```

`app/globals.css` `:root` 블록의 원시 토큰과 값이 전부 일치하는지 확인하고 `docs/pencil-handoff.md` 3절 표를 최종본으로 갱신한다.

불일치가 있으면 **Pencil 쪽을 고친다.** `--focus-ring` 과 `--shadow-*` 의 offset/blur는 대조 대상이 아니다 (스펙 6절 각주).

- [ ] **Step 3: CSS 변수 추출본 첨부**

```
mcp__pencil__get_variables(filePath: "<위 경로>")
```

출력을 CSS 커스텀 프로퍼티 형태로 변환해 `docs/pencil-handoff.md` 에 코드블록으로 붙인다. 구현 시 `globals.css` 와 diff 를 뜰 수 있게 하기 위함이다.

- [ ] **Step 4: 구현 체크리스트 작성**

`docs/pencil-handoff.md` 끝에 아래를 추가한다.

```markdown
## 6. 구현 체크리스트

PRD P0 기준. 각 화면의 시안 노드 이름을 함께 적어 Pencil에서 바로 찾을 수 있게 한다.

| # | 화면 | 시안 노드 | 필요한 컴포넌트 | 코드 상태 |
|---|---|---|---|---|
| 1 | 지도 메인 | `D · 지도 메인` / `M · 지도 메인` | SiteHeader, SearchField, ShopListItem, MapPin, MapCluster, ZoomControl | 미구현 |
| … | | | | |

## 7. Pencil ↔ 코드 컴포넌트 매핑

| Pencil 컴포넌트 | 코드 파일 | 상태 |
|---|---|---|
| Button | `components/ui/button.tsx` | 구현됨 |
| ShopListItem | — | 미구현 |
| … | | |
```

- [ ] **Step 5: 최종 스크린샷**

```
mcp__pencil__get_screenshot(filePath: "<위 경로>", nodeId: "document")
```

전체 문서를 한 장으로 확인한다. 이 스텝에서만 `document` 를 대상으로 찍는다.

확인: 3개 밴드(컴포넌트 / 데스크톱 / 모바일)가 구분되게 배치돼 있고, 겹치거나 멀리 떨어진 노드가 없다.

- [ ] **Step 6: 커밋**

```bash
git add pintage.pen docs/pencil-handoff.md
git commit -m "docs: Pencil 핸드오프 문서 완성 (변수 대조 + 구현 체크리스트)"
```

---

## 계획 자체 점검 결과

**스펙 커버리지** — 스펙의 각 요구가 어느 태스크에 대응하는지:

| 스펙 항목 | 태스크 |
|---|---|
| 5.1 캔버스 구조 (3개 밴드) | Global Constraints + Task 3·5·11·12의 `FindEmptySpace` 앵커 |
| 5.2 `device` 테마 축 | Task 1 Step 2 (등록) · Task 3 Step 5 (검증) · Task 12 (활용) |
| 5.3 변수 목록 | Task 1 Step 2 · Task 2 Step 3 (폰트) |
| 5.4 폰트 리스크 | Task 2 전체 |
| 5.5 컴포넌트 3층 | Task 5·6·7 (L1) · Task 9 (L2) · Task 10 (L3) |
| 5.6 화면 목록 | Task 4 (확정) · Task 11 (데스크톱) · Task 12 (모바일) |
| 6절 단계별 산출물 | Task 1~13 전체 |
| 7절 검증 기준 | 각 태스크의 체크리스트 스텝 |
| 8절 열린 질문 — Pretendard | Task 2 Step 2 |
| 8절 열린 질문 — 화면 개수 | Task 4 Step 2 |
| 8절 열린 질문 — `.pen` git 커밋 | Task 1 Step 7·8 |
| 8절 열린 질문 — 구현된 화면을 현재 코드대로 vs 개선안 | **미해결 — 아래 참조** |

**미해결 항목:** 스펙 8절의 "이미 구현된 게시판 계열 화면을 현재 코드 그대로 옮길지, 개선안으로 그릴지"는 Task 11 진입 전에 사용자에게 물어야 한다. Task 11 Step 1의 조립 순서에서 게시판 계열(9~11번째)에 도달했을 때 결정한다. 기본값은 **현재 코드 그대로** — 시안과 코드가 어긋나는 상태를 만들지 않기 위함이다.
