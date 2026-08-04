import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Card — docs/design-tokens.md 「카드」 스펙.
 * padding 32px · radius 32px(rounded-xl) · shadow-md.
 * - variant="default" : 흰 배경 + 1.5px 헤어라인 보더
 * - variant="outlined": 스티커 — 2.5px 잉크 아웃라인 + 하드 오프셋 그림자(shadow-pop)
 * - tone=<색>         : 틴트 톤 배경(보더 없음). outlined 와 조합 시 잉크 아웃라인 유지.
 */
const cardVariants = cva(
  "group/card flex flex-col gap-6 rounded-xl p-8 text-card-foreground",
  {
    variants: {
      variant: {
        default: "border-[1.5px] border-ink-100 shadow-md",
        outlined: "border-[2.5px] border-ink-900 shadow-pop",
      },
      tone: {
        none: "bg-card",
        green: "bg-primary-tint",
        yellow: "bg-yellow-tint",
        coral: "bg-coral-tint",
        sky: "bg-sky-tint",
        lilac: "bg-lilac-tint",
        mint: "bg-mint-tint",
        paper: "bg-paper-2",
      },
    },
    compoundVariants: [
      // 틴트 톤 + default: 보더 제거 (스펙: 틴트 카드는 테두리 없음)
      { variant: "default", tone: "green", class: "border-transparent" },
      { variant: "default", tone: "yellow", class: "border-transparent" },
      { variant: "default", tone: "coral", class: "border-transparent" },
      { variant: "default", tone: "sky", class: "border-transparent" },
      { variant: "default", tone: "lilac", class: "border-transparent" },
      { variant: "default", tone: "mint", class: "border-transparent" },
      { variant: "default", tone: "paper", class: "border-transparent" },
    ],
    defaultVariants: { variant: "default", tone: "none" },
  }
)

function Card({
  className,
  variant,
  tone,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return (
    <div
      data-slot="card"
      className={cn(cardVariants({ variant, tone }), className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "flex flex-col gap-1.5 has-data-[slot=card-action]:grid has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-action]:items-start",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-[19px] leading-snug font-bold text-ink-900",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-body-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-content" className={cn("text-body-sm", className)} {...props} />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center gap-3", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  cardVariants,
}
