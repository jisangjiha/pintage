import { cn } from "@/lib/utils";
import { cardVariants } from "./ui/card";

export default function BoardCard({
  title,
  content,
  category,
  created_at,
}: {
  title: string;
  content: string;
  category: string | null;
  created_at: string;
}) {
  return (
    <div className={cn(cardVariants({ variant: "default", tone: "none" }))}>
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
    </div>
  );
}
