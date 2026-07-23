import BoardCard from "@/components/board-card";
import WriteButton from "@/components/write-button";
import { createClient } from "@/lib/supabase/server";

export default async function BoardPage() {
  const supabase = await createClient();

  const { data: posts, error } = await supabase
    .from("posts")
    .select("id, title, content, category, created_at")
    .order("created_at", { ascending: false });

  if (error) console.error(error);

  return (
    <main className="flex flex-1 flex-col gap-2 p-8">
      <div className="flex h-20 w-full flex-row items-center justify-between">
        <div className="flex flex-row items-center justify-between gap-4">
          <div>자유 게시판</div>
        </div>
        <div className="flex flex-row items-center justify-between gap-4">
          <div>머리말 필터</div>
          <WriteButton />
        </div>
      </div>
      <div>
        {/** 카드 최대 5개 놓고, 페이지네이션 진행 */}
        {posts?.map((post) => (
          <BoardCard
            key={post.id}
            id={post.id}
            title={post.title}
            content={post.content}
            category={post.category}
            created_at={post.created_at}
          />
        ))}
      </div>
    </main>
  );
}
