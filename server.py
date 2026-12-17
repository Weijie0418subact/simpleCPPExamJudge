import argparse
import json
import mimetypes
import os
import sys
import threading
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, List
from urllib.parse import unquote, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROBLEMS_PATH = os.path.join(BASE_DIR, "problems.json")
STATIC_DIR = os.path.join(BASE_DIR, "static")

sys.path.insert(0, BASE_DIR)
import judge


def load_problems() -> List[Dict[str, Any]]:
    with open(PROBLEMS_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


PROBLEMS_LIST = load_problems()
PROBLEMS_MAP = {p["id"]: p for p in PROBLEMS_LIST}


def public_problem_summary(p: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": p["id"],
        "unit": p.get("unit", "CPC17.5-CCEB-1111"),
        "source_file": p["source_file"],
        "title": p["title"],
        "difficulty": p["difficulty"],
        "tags": p["tags"],
        "time_limit_sec": p["time_limit_sec"],
        "testcase_count": len(p.get("testcases", [])),
    }


def public_problem_detail(p: Dict[str, Any]) -> Dict[str, Any]:
    is_macos = judge.get_platform_name() == "macos"
    samples = []
    testcases = p.get("testcases", [])
    for idx, s in enumerate(p.get("samples", [])):
        out = s.get("output", "")
        if is_macos and idx < len(testcases) and testcases[idx].get("output_macos") is not None:
            out = testcases[idx]["output_macos"]
        samples.append({"input": s.get("input", ""), "output": out})

    return {
        "id": p["id"],
        "unit": p.get("unit", "CPC17.5-CCEB-1111"),
        "source_file": p["source_file"],
        "title": p["title"],
        "difficulty": p["difficulty"],
        "tags": p["tags"],
        "time_limit_sec": p["time_limit_sec"],
        "statement": p["statement"],
        "input_spec": p["input_spec"],
        "output_spec": p["output_spec"],
        "note": p.get("note", ""),
        "samples": samples,
        "testcase_count": len(testcases),
        "reference_code": p.get("reference_code", ""),
    }


class JudgeHandler(BaseHTTPRequestHandler):
    server_version = "FinalExamJudge/1.0"

    def log_message(self, format: str, *args: Any) -> None:
        sys.stdout.write(f"[{self.log_date_time_string()}] {format % args}\n")
        sys.stdout.flush()

    def _send_json(self, status: int, payload: Any) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 2 * 1024 * 1024:
            raise ValueError("Invalid request body length.")
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def _serve_static(self, rel_path: str) -> None:
        rel_path = unquote(rel_path).lstrip("/")
        if not rel_path:
            rel_path = "index.html"
        safe_path = os.path.abspath(os.path.join(STATIC_DIR, rel_path))
        static_root = os.path.abspath(STATIC_DIR)
        if not safe_path.startswith(static_root) or not os.path.isfile(safe_path):
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})
            return

        mime, _ = mimetypes.guess_type(safe_path)
        if not mime:
            mime = "application/octet-stream"
        if mime.startswith("text/") or mime in ("application/javascript", "application/json"):
            mime = f"{mime}; charset=utf-8"

        with open(safe_path, "rb") as f:
            data = f.read()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            info = judge.get_toolchain_info()
            info["problem_count"] = len(PROBLEMS_LIST)
            self._send_json(HTTPStatus.OK, info)
            return

        if path == "/api/problems":
            self._send_json(
                HTTPStatus.OK,
                {"problems": [public_problem_summary(p) for p in PROBLEMS_LIST]},
            )
            return

        if path.startswith("/api/problems/"):
            pid = unquote(path[len("/api/problems/") :]).strip()
            prob = PROBLEMS_MAP.get(pid)
            if not prob:
                self._send_json(HTTPStatus.NOT_FOUND, {"error": f"找不到題目 {pid}"})
                return
            self._send_json(HTTPStatus.OK, public_problem_detail(prob))
            return

        if path.startswith("/api/"):
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown API endpoint"})
            return

        self._serve_static(path)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        try:
            data = self._read_json_body()
        except Exception as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": f"JSON 解析失敗: {exc}"})
            return

        if path == "/api/submit":
            pid = str(data.get("problem_id", "")).strip()
            language = str(data.get("language", "cpp"))
            code = str(data.get("code", ""))
            prob = PROBLEMS_MAP.get(pid)
            if not prob:
                self._send_json(HTTPStatus.NOT_FOUND, {"error": f"找不到題目 {pid}"})
                return
            result = judge.judge_submission(prob, language, code)
            self._send_json(HTTPStatus.OK, result)
            return

        if path == "/api/run":
            language = str(data.get("language", "cpp"))
            code = str(data.get("code", ""))
            stdin_text = str(data.get("stdin", ""))
            result = judge.run_custom(language, code, stdin_text)
            self._send_json(HTTPStatus.OK, result)
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown API endpoint"})


def _bind_server(host: str, preferred_port: int) -> ThreadingHTTPServer:
    candidates = [preferred_port, 18765, 28765, 38765, 0]
    seen = set()
    last_err: Exception = OSError("No ports available")
    for port in candidates:
        if port in seen:
            continue
        seen.add(port)
        try:
            return ThreadingHTTPServer((host, port), JudgeHandler)
        except OSError as exc:
            last_err = exc
            if port != 0:
                print(f"Port {port} unavailable ({exc}); trying fallback...", file=sys.stderr)
    raise last_err


def main() -> None:
    parser = argparse.ArgumentParser(description="Final Exam Local Online Judge Server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    server = _bind_server(args.host, args.port)
    actual_port = server.server_address[1]
    url = f"http://{args.host}:{actual_port}"
    print(f"Final Exam Judge running at {url}", flush=True)
    print("Press Ctrl+C to stop.", flush=True)

    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down...")
        server.server_close()


if __name__ == "__main__":
    main()
