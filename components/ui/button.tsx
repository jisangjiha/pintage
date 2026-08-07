import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Button — docs/design-tokens.md 「버튼」 스펙.
 * radius 999px(pill) · weight 700 · line-height 1 · letter-spacing -0.01em · 청키 2.5px 잉크 아웃라인.
 * primary/accent 는 스티커 하드 오프셋 그림자(shadow-pop) + hover 시 살짝 떠오르고 press 시 눌린다.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border-[2.5px] font-bold leading-none tracking-[-0.01em] whitespace-nowrap select-none outline-none transition-[transform,box-shadow,background-color] duration-[var(--dur-fast)] ease-[var(--ease-out)] focus-visible:ring-3 focus-visible:ring-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.1em]",
  {
    variants: {
      variant: {
        // 배경 그린 + 잉크 텍스트/아웃라인 + 하드 오프셋 그림자
        primary:
          "border-ink-900 bg-primary text-ink-900 shadow-pop hover:-translate-x-px hover:-translate-y-px hover:shadow-pop-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm",
        // 배경 코랄 + 잉크 텍스트 (WCAG AA: 흰색 대신 잉크)
        accent:
          "border-ink-900 bg-coral text-ink-900 shadow-pop hover:-translate-x-px hover:-translate-y-px hover:shadow-pop-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm",
        // 흰 배경 + 잉크 아웃라인 (그림자 없음, hover 시 paper-2)
        secondary:
          "border-ink-900 bg-surface text-ink-900 hover:-translate-x-px hover:-translate-y-px hover:bg-paper-2",
        // 흰 배경 + 하드 오프셋 그림자
        secondary2:
          "border-ink-900 bg-surface text-ink-900 shadow-pop hover:-translate-x-px hover:-translate-y-px hover:shadow-pop-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm",
        // 노란 배경 + 하드 오프셋 그림자
        yellow:
          "border-ink-900 bg-yellow text-ink-900 shadow-pop hover:-translate-x-px hover:-translate-y-px hover:shadow-pop-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm",
        // 투명 (hover 시 paper-2)
        ghost:
          "border-transparent bg-transparent text-ink-900 hover:-translate-x-px hover:-translate-y-px hover:bg-paper-2",
        // 위험 액션 (danger 배경 + 잉크 아웃라인 + 하드 오프셋)
        danger:
          "border-ink-900 bg-danger text-white shadow-pop hover:-translate-x-px hover:-translate-y-px hover:shadow-pop-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm",
        // 인라인 링크형
        link: "border-transparent bg-transparent text-primary-ink underline-offset-4 hover:underline",
      },
      size: {
        // 8px 16px / 14px  → 높이 ≈33px
        sm: "px-4 py-2 text-[14px]",
        // 12px 22px / 15px → 높이 ≈44px
        md: "px-[22px] py-3 text-[15px]",
        // 16px 30px / 17px → 높이 ≈54px
        lg: "px-[30px] py-4 text-[17px]",
        // 정사각 아이콘 버튼 (md 높이 기준)
        icon: "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
