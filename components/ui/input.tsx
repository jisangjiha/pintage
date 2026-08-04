import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

/**
 * Input — docs/design-tokens.md 「인풋」 스펙.
 * 흰 배경 · radius 14px(rounded-md) · 1.5px 헤어라인 보더 · 좌우 14px 패딩.
 * focus: 잉크 보더 + 3px sky 55% 포커스 링 / error(aria-invalid): danger 보더.
 * placeholder·비활성 텍스트는 ink-300.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-md border-[1.5px] border-input bg-surface px-3.5 text-[16px] text-ink-900 outline-none transition-[border-color,box-shadow]",
        "placeholder:text-ink-300",
        "file:mr-3 file:border-0 file:bg-transparent file:text-[14px] file:font-semibold file:text-ink-700",
        "focus-visible:border-ink-900 focus-visible:ring-3 focus-visible:ring-[var(--focus-ring)]",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-danger aria-invalid:focus-visible:border-danger",
        className
      )}
      {...props}
    />
  )
}

export { Input }
