#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

if ! command -v python3 >/dev/null 2>&1; then
  echo "找不到 python3，請先安裝 Python 3 或 Xcode Command Line Tools。"
  exit 1
fi

if ! command -v clang++ >/dev/null 2>&1 && ! command -v g++ >/dev/null 2>&1; then
  echo "提示：未偵測到 C++ 編譯器 (clang++ / g++)。"
  echo "請在終端機執行：xcode-select --install"
fi

if [ -f "$SCRIPT_DIR/app_mac.py" ]; then
  exec python3 -X utf8 "$SCRIPT_DIR/app_mac.py"
elif [ -f "$SCRIPT_DIR/FinalExamJudge.app/Contents/Resources/app_mac.py" ]; then
  exec python3 -X utf8 "$SCRIPT_DIR/FinalExamJudge.app/Contents/Resources/app_mac.py"
else
  echo "找不到 app_mac.py"
  exit 1
fi
