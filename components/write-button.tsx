"use client";

import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { buttonVariants } from "./ui/button";
import { createClient } from "@/lib/supabase/client";

export default function WriteButton() {
  const router = useRouter();

  const goToCreatePost = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("?modal=login");
      return;
    }

    router.push("/createPost");
  };

  return (
    <button
      className={cn(buttonVariants({ variant: "yellow", size: "sm" }))}
      onClick={goToCreatePost}
    >
      글쓰기
    </button>
  );
}
