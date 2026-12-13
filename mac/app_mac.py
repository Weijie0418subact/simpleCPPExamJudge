#!/usr/bin/env python3
"""macOS entry point for Final Exam Online Judge (WKWebView if pywebview installed, else default browser)."""

import os
import sys
import threading
import time
import webbrowser
from http.server import ThreadingHTTPServer


def resolve_root() -> str:
    here = os.path.dirname(os.path.abspath(__file__))
    candidates = [here, os.path.dirname(here)]
    for cand in candidates:
        if os.path.isfile(os.path.join(cand, "problems.json")) and os.path.isdir(
            os.path.join(cand, "static")
        ):
            return cand
    return here


ROOT_DIR = resolve_root()
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

import server  # noqa: E402


def main() -> None:
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.JudgeHandler)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    srv_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    srv_thread.start()
    print(f"Final Exam Judge (macOS) running at {url}", flush=True)

    try:
        import webview  # type: ignore

        window = webview.create_window(
            "期末考題庫 Online Judge",
            url,
            width=1360,
            height=860,
            min_size=(980, 640),
            background_color="#080a0f",
        )
        try:
            webview.start()
        finally:
            _ = window
            httpd.shutdown()
            httpd.server_close()
        return
    except ImportError:
        pass
    except Exception as exc:
        print(f"pywebview failed ({exc}); falling back to default browser.", flush=True)

    webbrowser.open(url)
    print("已於瀏覽器開啟介面。保持此視窗開啟即可持續評測；按 Ctrl+C 結束程式。", flush=True)
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n正在關閉評測伺服器...", flush=True)
        httpd.shutdown()
        httpd.server_close()


if __name__ == "__main__":
    main()
