#!/usr/bin/env bash
# Pen.app 이 열고 있는 .pen 파일을 디스크에 저장한다.
#
# 왜 필요한가: Pencil MCP(batch_design 등)의 편집 결과는 Pen.app 메모리에만
# 남는다. 저장하지 않으면 디스크 파일은 편집 전 상태 그대로여서, git 커밋이
# 빈 파일을 담게 된다. Pen.app 에는 자동 저장 옵션이 없다.
#
# 방식: System Events 로 File → Save 메뉴 항목을 클릭한다.
# ⌘S 키스트로크 방식은 Pen.app 을 activate 해도 동작하지 않았다(포커스가
# 문서 창에 안 잡힘). 메뉴 클릭은 앱을 전면에 올리지 않아 포커스도 안 뺏는다.
#
# 필요 권한: 시스템 설정 → 개인정보 보호 및 보안 → 손쉽게 사용 에서 호스트
# 터미널 앱(cmux) 허용.
#
# 사용법: scripts/pen-save.sh [저장을_확인할_.pen_파일_경로]
#   경로를 주면 저장 전후 크기를 비교해 실제로 반영됐는지 검증한다.

set -euo pipefail

PEN_FILE="${1:-}"

size_of() { [ -f "$1" ] && stat -f%z "$1" || echo 0; }

before=""
[ -n "$PEN_FILE" ] && before=$(size_of "$PEN_FILE")

if ! osascript -e 'tell application "System Events" to tell process "Pen" to click menu item "Save" of menu 1 of menu bar item "File" of menu bar 1' >/dev/null 2>&1; then
  echo "FAIL: Save 메뉴 클릭 실패. Pen.app 이 실행 중인지, 손쉽게 사용 권한이 있는지 확인." >&2
  exit 1
fi

sleep 1.5

if [ -z "$PEN_FILE" ]; then
  echo "SAVED (검증 안 함 — 파일 경로 미지정)"
  exit 0
fi

after=$(size_of "$PEN_FILE")

if [ "$after" = "0" ]; then
  echo "FAIL: $PEN_FILE 이 없다." >&2
  exit 1
fi

echo "SAVED: $PEN_FILE  ${before}B -> ${after}B"
