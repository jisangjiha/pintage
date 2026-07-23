import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

// 추후 좋아요, 댓글 생성

export default async function Post({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: post, error } = await supabase
    .from("posts")
    .select("id, title, content, category, created_at, users(nickname)")
    .eq("id", id)
    .maybeSingle();

  if (error) console.error(error);
  if (!post) notFound(); // 존재하지 않는 글이면 404

  return (
    <main>
      <button>뒤로 가기</button>
      <div>
        <div>{post.category}</div>
        <div>{post.title}</div>
        <div>{post.users?.nickname}</div>
        <div>{post.content}</div>
        <div>{post.created_at}</div>
      </div>
      <div className="flex flex-row">
        <button>좋아요 버튼</button>
        <form>댓글</form>
      </div>
    </main>
  );
}
