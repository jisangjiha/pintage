"use client";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { buttonVariants } from "./ui/button";

export default function WriteButton() {
  const router = useRouter();

  const openNewPost = () => {
    router.push("/newPost");
  };

  return (
    <button
      className={cn(buttonVariants({ variant: "yellow", size: "sm" }))}
      onClick={openNewPost}
    >
      글쓰기
    </button>
  );
}
