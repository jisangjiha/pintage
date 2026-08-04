"use client";

import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { cardVariants } from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithGoogle } from "@/lib/auth/sign-in";
import { MapPin } from "@/components/map/pin";

export default function LoginModal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const modalType = searchParams.get("modal");

  const closeModal = () => {
    router.back();
  };

  const handleGoogleLogin = async () => {
    try {
      // 성공하면 즉시 구글로 리다이렉트된다(이 아래로 안 돌아옴).
      await signInWithGoogle();
    } catch (e) {
      console.error(e);
      toast.error("로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  if (!modalType) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div
        className={cn("modal-panel", cardVariants({ variant: "outlined" }))}
        onClick={(e) => e.stopPropagation()}
      >
        <MapPin className="self-center" />
        <div className="flex-col">
          <h1 className="text-xl font-bold">빈티지 여행의 시작,</h1>
          <h1 className="text-2xl font-display-en font-semibold">PINTAGE</h1>
        </div>
        <p className="text-xs">전 세계 숨은 빈티지샵을 발견해 보세요!</p>
        <button
          className={cn(buttonVariants({ variant: "secondary2", size: "sm" }))}
          onClick={handleGoogleLogin}
        >
          구글로 시작하기
        </button>
        <button
          className="text-xs underline hover: cursor-pointer"
          onClick={closeModal}
        >
          나중에 할게요
        </button>
      </div>
    </div>
  );
}
