import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// newReviewPost에서는 별점, 장소, 태그 추가
// 지도에서도 모달로 열리고, 게시판-글쓰기에서도 접근 가능하도록

export default function NewPostPage() {
  return (
    <main className="flex flex-1 flex-col gap-2 p-8">
      <div className="flex flex-row">
        <div>뒤로 가기</div>
        <div>새 글 쓰기</div>
        <div>카테고리 선택</div>
      </div>
      <div>
        <div>제목</div>
        <input placeholder="제목을 입력하세요." />
        <div>내용</div>
        <input placeholder="내용을 입력하세요." />
        <div>이미지</div>
        <input></input>
      </div>
      <div>
        {/** 추후 임시저장 버튼 */}
        <button
          className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
        >
          등록하기
        </button>
      </div>
    </main>
  );
}
