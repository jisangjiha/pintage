import Link from "next/link";

import { cn } from "@/lib/utils";
import { cardVariants } from "./ui/card";

export default function BoardCard({
  id,
  title,
  content,
  category,
  created_at,
}: {
  id: string;
  title: string;
  content: string;
  category: string | null;
  created_at: string;
}) {
  return (
    <Link
      href={`/post/${id}`}
      className={cn(cardVariants({ variant: "default", tone: "none" }))}
    >
      <div>
        <div>{category}</div>
        <div>{title}</div>
        <div>{content}</div>
        <div>{created_at}</div>
      </div>
      <div className="flex flex-row">
        <div>댓글</div>
        <div>좋아요</div>
      </div>
    </Link>
  );
}
