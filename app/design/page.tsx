"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapCluster, MapPin } from "@/components/map/pin";
import { TagChip } from "@/components/tag-chip";

/* ── 참고 데이터 (팔레트 문서용 — HEX 는 라벨 표기 목적) ───────────────────── */
const BRAND = [
  { name: "primary", token: "--green", cls: "bg-primary", hex: "#86cc5e", ink: false },
  { name: "primary-ink", token: "--green-ink", cls: "bg-primary-ink", hex: "#3f7a24", ink: true },
  { name: "primary-tint", token: "--green-tint", cls: "bg-primary-tint", hex: "#dcf0cc", ink: false },
];
const INK = [
  { name: "ink-900", cls: "bg-ink-900", hex: "#24231e", ink: true },
  { name: "ink-700", cls: "bg-ink-700", hex: "#46443c", ink: true },
  { name: "ink-500", cls: "bg-ink-500", hex: "#6d6a5e", ink: true },
  { name: "ink-300", cls: "bg-ink-300", hex: "#a7a394", ink: false },
  { name: "ink-100", cls: "bg-ink-100", hex: "#d9d5c6", ink: false },
];
const ACCENT = [
  { name: "coral", cls: "bg-coral", hex: "#ec6f5b" },
  { name: "coral-tint", cls: "bg-coral-tint", hex: "#fad6cf" },
  { name: "yellow", cls: "bg-yellow", hex: "#ffdd4e" },
  { name: "yellow-tint", cls: "bg-yellow-tint", hex: "#fdf2b6" },
  { name: "sky", cls: "bg-sky", hex: "#5b93ee" },
  { name: "sky-tint", cls: "bg-sky-tint", hex: "#d5e3fb" },
  { name: "lilac", cls: "bg-lilac", hex: "#d8c4ee" },
  { name: "lilac-tint", cls: "bg-lilac-tint", hex: "#ece2f7" },
  { name: "mint", cls: "bg-mint", hex: "#97e0b6" },
  { name: "mint-tint", cls: "bg-mint-tint", hex: "#d9f3e5" },
  { name: "peach", cls: "bg-peach", hex: "#f4c8a3" },
  { name: "pink", cls: "bg-pink", hex: "#f2c4d6" },
];
const SURFACE = [
  { name: "paper (bg)", cls: "bg-paper", hex: "#f6f3e7", ink: true },
  { name: "paper-2", cls: "bg-paper-2", hex: "#efeada", ink: true },
  { name: "surface (card)", cls: "bg-surface", hex: "#ffffff", ink: true },
];
const STATE = [
  { name: "success", cls: "bg-success", hex: "#4faa4d" },
  { name: "danger", cls: "bg-danger", hex: "#d8503f" },
  { name: "warning", cls: "bg-warning", hex: "#e8a63a" },
  { name: "info", cls: "bg-info", hex: "#5b93ee" },
];

const TAGS = [
  "아메카지", "워크웨어", "밀리터리", "페미닌", "Y2K",
  "미니멀", "그런지", "레트로(70·80s)", "스트릿", "보헤미안",
];

/* ── 레이아웃 헬퍼 ─────────────────────────────────────────────────────────── */
function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 border-b-[1.5px] border-ink-100 pb-2">
        <h2 className="text-h3 text-ink-900">{title}</h2>
        {note ? <p className="text-body-sm text-ink-500">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Swatch({
  name,
  cls,
  hex,
  ink,
}: {
  name: string;
  cls: string;
  hex: string;
  ink?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className={`h-16 rounded-lg border-[1.5px] border-ink-100 ${cls}`} />
      <div className="flex flex-col">
        <span className={`text-body-sm font-semibold ${ink ? "text-ink-900" : "text-ink-900"}`}>{name}</span>
        <span className="font-mono text-caption text-ink-500">{hex}</span>
      </div>
    </div>
  );
}

/* ── 페이지 ────────────────────────────────────────────────────────────────── */
export default function DesignPage() {
  const [selected, setSelected] = React.useState<Set<string>>(new Set(["아메카지", "Y2K"]));
  const [removable, setRemovable] = React.useState<string[]>(["워크웨어", "밀리터리", "미니멀"]);

  const toggle = (t: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });

  return (
    <main className="mx-auto flex w-full max-w-[var(--container-narrow)] flex-col gap-14 px-6 py-14 md:max-w-[1100px]">
      {/* 헤더 */}
      <header className="flex flex-col gap-3">
        <p className="text-caption tracking-[var(--tracking-caps)] text-ink-500 uppercase">
          Pintage · Design System
        </p>
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <span className="font-display-en text-display text-ink-900">Pintage</span>
          <span className="font-display-ko text-h1 text-primary-ink">빈티지샵 여행</span>
        </div>
        <p className="max-w-[52ch] text-body-lg text-ink-700">
          design-tokens.md 를 이식한 토큰·타이포·컴포넌트 미리보기. 라이트 전용.
          모든 색은 의미 기반 유틸(<code className="font-mono text-body-sm">bg-primary</code>,
          {" "}
          <code className="font-mono text-body-sm">text-ink-700</code>)로만 사용합니다.
        </p>
      </header>

      {/* 1. 색상 */}
      <Section title="Colors" note="HEX 리터럴은 globals.css :root 한 곳에만. 컴포넌트는 시맨틱 유틸만 사용.">
        <div className="flex flex-col gap-6">
          <div>
            <h3 className="mb-3 text-h4 text-ink-900">Brand · Ink</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
              {BRAND.map((c) => <Swatch key={c.name} {...c} />)}
              {INK.map((c) => <Swatch key={c.name} {...c} />)}
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-h4 text-ink-900">Accent + Tint</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {ACCENT.map((c) => <Swatch key={c.name} {...c} />)}
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-3 text-h4 text-ink-900">Surface</h3>
              <div className="grid grid-cols-3 gap-4">
                {SURFACE.map((c) => <Swatch key={c.name} {...c} />)}
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-h4 text-ink-900">Semantic</h3>
              <div className="grid grid-cols-4 gap-4">
                {STATE.map((c) => <Swatch key={c.name} {...c} />)}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* 2. 타이포그래피 */}
      <Section title="Typography" note="본문 Pretendard · 디스플레이 Barrio(EN) / 기랑해랑(KO). ≥768px 기준값.">
        <div className="flex flex-col gap-4 rounded-xl border-[1.5px] border-ink-100 bg-surface p-8">
          <p className="text-display font-display-en text-ink-900">Display 76</p>
          <p className="text-h1 text-ink-900">H1 · 빈티지샵을 지도에서 52</p>
          <p className="text-h2 text-ink-900">H2 · 발견하고 저장하고 38</p>
          <p className="text-h3 text-ink-900">H3 · 후기를 남기다 28</p>
          <p className="text-h4 text-ink-900">H4 · 스타일 태그 22</p>
          <hr className="border-ink-100" />
          <p className="text-body-lg text-ink-700">Body Large 19 — 여행지에서 빈티지샵을 일일이 검색하는 번거로움을 커뮤니티의 힘으로.</p>
          <p className="text-body text-ink-700">Body 16 — 흩어져 있는 빈티지샵 정보를 사용자가 직접 지도에 등록하고 후기로 살을 붙인다.</p>
          <p className="text-body-sm text-ink-500">Small 14 — 보조 텍스트 · 메타 정보</p>
          <p className="text-caption tracking-[var(--tracking-caps)] text-ink-500 uppercase">Caption 12 · Overline</p>
        </div>
      </Section>

      {/* 3. 버튼 */}
      <Section title="Button" note="pill · weight 700 · 2.5px 잉크 아웃라인 · primary/accent 는 스티커 그림자 + hover/press 모션.">
        <div className="flex flex-col gap-6 rounded-xl border-[1.5px] border-ink-100 bg-surface p-8">
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary">Primary</Button>
            <Button variant="accent">Accent</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="link">Link</Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
          </div>
          <p className="text-body-sm text-ink-500">↑ hover 시 살짝 떠오르고(6px 오프셋), press 시 눌립니다(2px).</p>
        </div>
      </Section>

      {/* 4. 인풋 */}
      <Section title="Input" note="흰 배경 · radius 14px · 1.5px 헤어라인 · focus 잉크 보더 + sky 포커스 링 · error danger 보더.">
        <div className="grid gap-6 rounded-xl border-[1.5px] border-ink-100 bg-surface p-8 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="d-name">샵 이름</Label>
            <Input id="d-name" placeholder="예: 서울 세컨핸드" />
            <p className="text-caption text-ink-500">구글 Places 자동완성으로 입력</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="d-focus">기본</Label>
            <Input id="d-focus" defaultValue="포커스해 보세요" />
            <p className="text-caption text-ink-500">클릭 시 sky 포커스 링</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="d-err" className="text-danger">별명</Label>
            <Input id="d-err" aria-invalid defaultValue="이미 사용 중" />
            <p className="text-caption text-danger">이미 사용 중인 별명입니다</p>
          </div>
        </div>
      </Section>

      {/* 5. 카드 */}
      <Section title="Card" note="padding 32 · radius 32 · shadow-md. default(흰+헤어라인) / tint 톤 / outlined(스티커).">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>서울 빈티지 아카이브</CardTitle>
              <CardDescription>성수동 · ★ 4.6 · 후기 128</CardDescription>
            </CardHeader>
            <CardContent className="text-ink-700">
              워크웨어와 밀리터리 셀렉션이 강한 편집샵. 가격대는 중가.
            </CardContent>
            <CardFooter>
              <Button size="sm">저장</Button>
              <Button size="sm" variant="secondary">후기 보기</Button>
            </CardFooter>
          </Card>

          <Card tone="green">
            <CardHeader>
              <CardTitle>Tint · green</CardTitle>
              <CardDescription>틴트 톤 카드 (보더 없음)</CardDescription>
            </CardHeader>
            <CardContent className="text-ink-700">
              tone=&quot;green | yellow | coral | sky | lilac | mint | paper&quot;.
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardHeader>
              <CardTitle>Outlined · 스티커</CardTitle>
              <CardDescription>2.5px 잉크 + 하드 오프셋</CardDescription>
            </CardHeader>
            <CardContent className="text-ink-700">
              variant=&quot;outlined&quot; — 청키 아웃라인 + shadow-pop.
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {(["yellow", "coral", "sky", "lilac", "mint", "paper"] as const).map((t) => (
            <Card key={t} tone={t} className="gap-2 p-5">
              <CardTitle className="text-[15px]">{t}</CardTitle>
            </Card>
          ))}
        </div>
      </Section>

      {/* 6. 태그 칩 */}
      <Section title="Tag Chip" note="pill · 14px/600. 기본(흰) / active(그린). 토글 · 제거(×) 지원.">
        <div className="flex flex-col gap-6 rounded-xl border-[1.5px] border-ink-100 bg-surface p-8">
          <div>
            <p className="mb-3 text-body-sm text-ink-500">선택 (클릭해서 토글)</p>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => (
                <TagChip key={t} active={selected.has(t)} onClick={() => toggle(t)}>
                  {t}
                </TagChip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-3 text-body-sm text-ink-500">제거 가능 (선택된 태그)</p>
            <div className="flex flex-wrap gap-2">
              {removable.length === 0 ? (
                <span className="text-body-sm text-ink-300">모두 제거됨</span>
              ) : (
                removable.map((t) => (
                  <TagChip
                    key={t}
                    active
                    onRemove={() => setRemovable((prev) => prev.filter((x) => x !== t))}
                  >
                    {t}
                  </TagChip>
                ))
              )}
            </div>
          </div>
        </div>
      </Section>

      {/* 7. 지도 핀 */}
      <Section title="Map Pin · Cluster" note="티어드롭(24×30, 투명 펀치 구멍) · 저장=코랄 · 활성=1.33배+그림자. 클러스터 원형.">
        <div className="flex flex-wrap items-end gap-10 rounded-xl border-[1.5px] border-ink-100 bg-paper-2 p-8">
          <div className="flex flex-col items-center gap-2">
            <MapPin />
            <span className="text-caption text-ink-500">기본</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <MapPin saved />
            <span className="text-caption text-ink-500">저장</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <MapPin active />
            <span className="text-caption text-ink-500">활성</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <MapPin saved active />
            <span className="text-caption text-ink-500">저장+활성</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <MapCluster count={7} />
            <span className="text-caption text-ink-500">클러스터 2–9</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <MapCluster count={24} />
            <span className="text-caption text-ink-500">클러스터 10+</span>
          </div>
        </div>
      </Section>

      <footer className="border-t-[1.5px] border-ink-100 pt-6 text-body-sm text-ink-500">
        Pintage Design Tokens v2 · 소스: design-tokens.md · 라이트 전용
      </footer>
    </main>
  );
}
