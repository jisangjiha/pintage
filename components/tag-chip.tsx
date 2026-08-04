"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * 태그 칩 (스타일 태그) — docs/design-tokens.md 「태그 칩」 스펙.
 * 높이 29px(패딩 6/13 + lh 1) · radius 999px(pill) · 14px / weight 600.
 * - 기본        : 흰 배경 · ink-700 글자 · 1.5px 헤어라인
 * - active      : 그린 배경 · 잉크 글자 · 1.5px 잉크 보더
 * - onRemove 있으면 제거 버튼(×) 노출. 없으면 칩 자체가 토글 버튼.
 */

const chipBase =
  "inline-flex items-center gap-[7px] rounded-full border-[1.5px] px-[13px] py-1.5 text-[14px] font-semibold leading-none transition-colors"

function toneClass(active: boolean) {
  return active
    ? "border-ink-900 bg-primary text-ink-900"
    : "border-ink-100 bg-surface text-ink-700 hover:bg-paper-2"
}

export type TagChipProps = {
  active?: boolean
  /** 제공 시 제거(×) 버튼 노출. 콜백은 × 클릭 시 호출. */
  onRemove?: () => void
  className?: string
  children: React.ReactNode
} & Omit<React.ComponentProps<"button">, "onClick"> &
  Pick<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">

export function TagChip({
  active = false,
  onRemove,
  className,
  children,
  onClick,
  ...props
}: TagChipProps) {
  // 제거 버튼이 있으면 중첩 button 을 피하려 컨테이너를 span 으로 (× 만 button).
  if (onRemove) {
    return (
      <span className={cn(chipBase, toneClass(active), className)}>
        {children}
        <button
          type="button"
          aria-label="태그 제거"
          onClick={onRemove}
          className="-mr-1 inline-flex items-center font-bold opacity-60 transition-opacity hover:opacity-100"
        >
          <XIcon className="size-3.5" />
        </button>
      </span>
    )
  }

  // 토글/선택형 칩
  return (
    <button
      type="button"
      data-active={active}
      onClick={onClick}
      className={cn(chipBase, toneClass(active), className)}
      {...props}
    >
      {children}
    </button>
  )
}
