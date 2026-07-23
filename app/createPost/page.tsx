import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// newReviewPost에서는 별점, 장소, 태그 추가
// 지도에서도 모달로 열리고, 게시판-글쓰기에서도 접근 가능하도록

async function createPost(formData: FormData) {
  "use server";

  const supabase = await createClient();

  // 로그인 안되어 있는 경우 글쓰기 불가
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/?modal=login");

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const content = String(formData.get("content") ?? "").trim();
  if (!content) return;

  const category = String(formData.get("category") ?? "").trim() || null;

  const { error } = await supabase.from("posts").insert({
    user_id: user.id,
    title,
    content,
    category,
  });

  if (error) {
    console.error(error);
    return;
  }

  revalidatePath("/board");
  redirect("/board");
}

export default function CreatePostPage() {
  return (
    <form action={createPost} className="flex flex-col">
      <div className="flex flex-row">
        <button>뒤로 가기</button>
        <div>새 글 쓰기</div>
      </div>
      <div>
        <div>카테고리 선택</div>
        <select name="category" defaultValue="">
          <option value="">선택 안 함</option>
          <option value="질문">질문</option>
          <option value="추천">추천</option>
        </select>
        <div>제목</div>
        <input name="title" placeholder="제목을 입력하세요." required />
        <div>내용</div>
        <input name="content" placeholder="내용을 입력하세요." required />
      </div>
      <div>
        {/** 추후 임시저장 버튼 */}
        <button
          type="submit"
          className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
        >
          등록하기
        </button>
      </div>
    </form>
  );
}
