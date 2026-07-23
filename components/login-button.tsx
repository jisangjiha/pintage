"use client";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { buttonVariants } from "./ui/button";

export default function LoginButton() {
  const router = useRouter();

  const openLoginModal = () => {
    router.push("?modal=login");
  };
  return (
    <button
      className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
      onClick={openLoginModal}
    >
      로그인
    </button>
  );
}
