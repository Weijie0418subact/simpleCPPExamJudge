"""Package Windows (.exe) and macOS (.app + .command) release zip archives into releases/."""

import os
import stat
import zipfile

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RELEASES_DIR = os.path.join(BASE_DIR, "releases")


INFO_PLIST = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleName</key>
    <string>FinalExamJudge</string>
    <key>CFBundleDisplayName</key>
    <string>期末考題庫 Online Judge</string>
    <key>CFBundleIdentifier</key>
    <string>com.weijie.finalexamjudge</string>
    <key>CFBundleVersion</key>
    <string>1.0.0</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0.0</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleExecutable</key>
    <string>FinalExamJudge</string>
    <key>LSMinimumSystemVersion</key>
    <string>11.0</string>
    <key>NSHighResolutionCapable</key>
    <true/>
</dict>
</plist>
"""

MAC_APP_LAUNCHER = """#!/bin/bash
set -e
RES_DIR="$(cd "$(dirname "$0")/../Resources" && pwd)"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

if ! command -v python3 >/dev/null 2>&1; then
  osascript -e 'display alert "找不到 Python 3" message "請先安裝 Python 3 或執行 xcode-select --install 後再開啟。"'
  exit 1
fi

if python3 -c "import webview" >/dev/null 2>&1; then
  exec python3 -X utf8 "$RES_DIR/app_mac.py"
else
  osascript -e "tell application \\"Terminal\\"
    activate
    do script \\"cd '$RES_DIR' && python3 -X utf8 app_mac.py\\"
  end tell"
fi
"""

README_WINDOWS = """期末考題庫 Online Judge — Windows x64 使用說明
===============================================

1. 直接雙擊 FinalExamJudge.exe 即可開啟桌面版評測視窗。
   （無須佔用網路連接埠，不會出現 WinError 10013 權限問題。）
2. 請將 FinalExamJudge.exe 與 static/ 資料夾、problems.json 保持在同一目錄。
3. 系統需有 Microsoft Edge WebView2 Runtime（Windows 10/11 通常已內建）與 .NET 10 Desktop Runtime。
4. 支援的 C++ / Python 編譯環境：
   - g++ (MSYS2 / MinGW-w64)
   - MSVC (Visual Studio cl.exe)
   - Python 3
"""

README_MAC = """期末考題庫 Online Judge — macOS 使用說明
==========================================

【啟動方式】
方式 A（雙擊啟動）：
  雙擊 FinalExamJudge.app 或 start_mac.command。
  ※ 若 macOS 出現「無法驗證開發者」安全性提示：
     請對檔案按右鍵 -> 選擇「打開」(Open)，或在終端機執行：
     xattr -cr FinalExamJudge.app start_mac.command

方式 B（原生視窗模式，選用）：
  若希望像獨立桌面視窗一樣開啟（而非瀏覽器分頁），可先執行一次：
  pip3 install pywebview

【環境需求】
1. macOS 需具備 Python 3 與 C++ 編譯器（clang++ / g++）。
2. 若尚未安裝編譯器，請在終端機執行：
   xcode-select --install
"""


def add_file(zf: zipfile.ZipFile, src_path: str, arcname: str, executable: bool = False) -> None:
    with open(src_path, "rb") as f:
        data = f.read()
    if arcname.endswith((".command", ".sh", ".py")):
        data = data.replace(b"\r\n", b"\n")
    add_bytes(zf, data, arcname, executable=executable)


def add_bytes(zf: zipfile.ZipFile, data: bytes, arcname: str, executable: bool = False) -> None:
    zi = zipfile.ZipInfo(arcname)
    zi.create_system = 3  # UNIX permissions preserved by macOS Archive Utility
    zi.compress_type = zipfile.ZIP_DEFLATED
    mode = 0o755 if executable else 0o644
    zi.external_attr = ((stat.S_IFREG | mode) & 0xFFFF) << 16
    zf.writestr(zi, data)


def add_dir(zf: zipfile.ZipFile, src_dir: str, arc_prefix: str) -> None:
    for root, _, files in os.walk(src_dir):
        for fn in sorted(files):
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, src_dir).replace("\\", "/")
            add_file(zf, full, f"{arc_prefix}/{rel}")


def build_windows_zip() -> str:
    out_zip = os.path.join(RELEASES_DIR, "FinalExamJudge-Windows-x64.zip")
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        add_file(zf, os.path.join(BASE_DIR, "FinalExamJudge.exe"), "FinalExamJudge/FinalExamJudge.exe", executable=True)
        add_file(zf, os.path.join(BASE_DIR, "problems.json"), "FinalExamJudge/problems.json")
        add_file(zf, os.path.join(BASE_DIR, "PROBLEMS.md"), "FinalExamJudge/PROBLEMS.md")
        add_dir(zf, os.path.join(BASE_DIR, "static"), "FinalExamJudge/static")
        add_bytes(zf, README_WINDOWS.encode("utf-8"), "FinalExamJudge/README_WINDOWS.txt")
    return out_zip


def build_mac_zip() -> str:
    out_zip = os.path.join(RELEASES_DIR, "FinalExamJudge-macOS.zip")
    app_root = "FinalExamJudge.app/Contents"
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        add_bytes(zf, INFO_PLIST.encode("utf-8"), f"{app_root}/Info.plist")
        add_bytes(zf, MAC_APP_LAUNCHER.replace("\r\n", "\n").encode("utf-8"), f"{app_root}/MacOS/FinalExamJudge", executable=True)
        add_file(zf, os.path.join(BASE_DIR, "mac", "app_mac.py"), f"{app_root}/Resources/app_mac.py", executable=True)
        add_file(zf, os.path.join(BASE_DIR, "judge.py"), f"{app_root}/Resources/judge.py")
        add_file(zf, os.path.join(BASE_DIR, "server.py"), f"{app_root}/Resources/server.py")
        add_file(zf, os.path.join(BASE_DIR, "problems.json"), f"{app_root}/Resources/problems.json")
        add_file(zf, os.path.join(BASE_DIR, "PROBLEMS.md"), f"{app_root}/Resources/PROBLEMS.md")
        add_dir(zf, os.path.join(BASE_DIR, "static"), f"{app_root}/Resources/static")

        # Also provide standalone start_mac.command + README_MAC.txt at top level
        add_file(zf, os.path.join(BASE_DIR, "mac", "start_mac.command"), "start_mac.command", executable=True)
        add_bytes(zf, README_MAC.encode("utf-8"), "README_MAC.txt")
    return out_zip


def main() -> None:
    os.makedirs(RELEASES_DIR, exist_ok=True)
    win_zip = build_windows_zip()
    mac_zip = build_mac_zip()
    print(f"Built {win_zip} ({os.path.getsize(win_zip)} bytes)")
    print(f"Built {mac_zip} ({os.path.getsize(mac_zip)} bytes)")


if __name__ == "__main__":
    main()
