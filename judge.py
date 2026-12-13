import glob
import os
import platform as py_platform
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from typing import Any, Dict, List, Optional


COMMON_GPP_PATHS = [
    r"C:\msys64\ucrt64\bin\g++.exe",
    r"C:\msys64\mingw64\bin\g++.exe",
    r"C:\MinGW\bin\g++.exe",
    r"C:\mingw64\bin\g++.exe",
    r"C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\g++.exe",
    r"C:\Program Files (x86)\Dev-Cpp\TDM-GCC-64\bin\g++.exe",
    r"C:\Program Files (x86)\CodeBlocks\MinGW\bin\g++.exe",
    r"C:\TDM-GCC-64\bin\g++.exe",
    "/opt/homebrew/bin/g++",
    "/usr/local/bin/g++",
    "/usr/bin/g++",
]

COMMON_CLANGPP_PATHS = [
    "/usr/bin/clang++",
    "/opt/homebrew/opt/llvm/bin/clang++",
    "/opt/homebrew/bin/clang++",
    "/usr/local/bin/clang++",
    r"C:\Program Files\LLVM\bin\clang++.exe",
]

VSWHERE_PATH = r"C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe"

_MSVC_LOCK = threading.Lock()
_MSVC_CACHE: Optional[Dict[str, Any]] = None


def get_platform_name() -> str:
    sys_name = py_platform.system().lower()
    if sys_name == "windows":
        return "windows"
    if sys_name == "darwin":
        return "macos"
    return "linux"


def find_gpp() -> Optional[str]:
    """Locate g++ in PATH or common toolchain locations."""
    found = shutil.which("g++")
    if found and os.path.isfile(found):
        return found
    for candidate in COMMON_GPP_PATHS:
        if os.path.isfile(candidate):
            return candidate
    return None


def find_clangpp() -> Optional[str]:
    """Locate clang++ in PATH or common macOS/LLVM locations."""
    found = shutil.which("clang++")
    if found and os.path.isfile(found):
        return found
    for candidate in COMMON_CLANGPP_PATHS:
        if os.path.isfile(candidate):
            return candidate
    return None


def find_vcvars64() -> Optional[str]:
    """Locate Visual Studio's vcvars64.bat on Windows."""
    if os.name != "nt":
        return None
    if os.path.isfile(VSWHERE_PATH):
        try:
            proc = subprocess.run(
                [
                    VSWHERE_PATH,
                    "-latest",
                    "-products",
                    "*",
                    "-requires",
                    "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
                    "-property",
                    "installationPath",
                ],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=8,
            )
            if proc.returncode == 0:
                for line in proc.stdout.splitlines():
                    inst = line.strip()
                    if inst:
                        vc = os.path.join(inst, "VC", "Auxiliary", "Build", "vcvars64.bat")
                        if os.path.isfile(vc):
                            return vc
        except Exception:
            pass

    for pattern in (
        r"C:\Program Files\Microsoft Visual Studio\*\*\VC\Auxiliary\Build\vcvars64.bat",
        r"C:\Program Files (x86)\Microsoft Visual Studio\*\*\VC\Auxiliary\Build\vcvars64.bat",
    ):
        matches = sorted(glob.glob(pattern), reverse=True)
        for m in matches:
            if os.path.isfile(m):
                return m
    return None


def get_msvc_env() -> Dict[str, Any]:
    """Lazily capture and cache the vcvars64.bat environment and cl.exe version (Windows only)."""
    global _MSVC_CACHE
    if os.name != "nt":
        return {"available": False, "vcvars": None, "cl_path": None, "version": None, "env": None}

    with _MSVC_LOCK:
        if _MSVC_CACHE is not None:
            return _MSVC_CACHE

        direct_cl = shutil.which("cl")
        vcvars = find_vcvars64()
        env: Optional[Dict[str, str]] = None

        if vcvars:
            try:
                cmd = f'call "{vcvars}" >nul && set'
                proc = subprocess.run(
                    cmd,
                    shell=True,
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=20,
                )
                if proc.returncode == 0 and proc.stdout:
                    parsed: Dict[str, str] = {}
                    for line in proc.stdout.splitlines():
                        if "=" in line:
                            k, v = line.split("=", 1)
                            if k:
                                parsed[k] = v
                    if parsed:
                        parsed.setdefault("PYTHONIOENCODING", "utf-8")
                        env = parsed
            except Exception:
                env = None
        elif direct_cl:
            env = os.environ.copy()
            env.setdefault("PYTHONIOENCODING", "utf-8")

        if not env:
            _MSVC_CACHE = {"available": False, "vcvars": vcvars, "cl_path": None, "version": None, "env": None}
            return _MSVC_CACHE

        cl_path = shutil.which("cl", path=env.get("PATH") or env.get("Path", ""))
        version = None
        if cl_path:
            try:
                ver_proc = subprocess.run(
                    [cl_path],
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=5,
                    env=env,
                )
                combined = (ver_proc.stderr or ver_proc.stdout or "").strip()
                if combined:
                    version = combined.splitlines()[0].strip()
            except Exception:
                version = None

        _MSVC_CACHE = {
            "available": bool(cl_path),
            "vcvars": vcvars,
            "cl_path": cl_path,
            "version": version,
            "env": env,
        }
        return _MSVC_CACHE


def _build_env(compiler_path: Optional[str] = None) -> Dict[str, str]:
    """Return environment dict with compiler bin directory prepended to PATH."""
    env = os.environ.copy()
    if compiler_path:
        bin_dir = os.path.dirname(os.path.abspath(compiler_path))
        current_path = env.get("PATH", "")
        env["PATH"] = f"{bin_dir}{os.pathsep}{current_path}" if current_path else bin_dir
    env.setdefault("PYTHONIOENCODING", "utf-8")
    return env


def _probe_version(cmd_path: Optional[str]) -> Optional[str]:
    if not cmd_path:
        return None
    try:
        proc = subprocess.run(
            [cmd_path, "--version"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=5,
            env=_build_env(cmd_path),
        )
        if proc.returncode == 0 and proc.stdout:
            return proc.stdout.splitlines()[0].strip()
    except Exception:
        return None
    return None


def get_toolchain_info() -> Dict[str, Any]:
    """Return detected C++ (g++, MSVC, Clang++) and Python toolchain information."""
    plat = get_platform_name()
    gpp = find_gpp()
    gpp_version = _probe_version(gpp)
    clangpp = find_clangpp()
    clang_version = _probe_version(clangpp)
    msvc = get_msvc_env()
    py_version = f"Python {sys.version.split()[0]}"

    return {
        "platform": plat,
        "cpp_available": bool(gpp) or bool(clangpp) or bool(msvc.get("available")),
        "gpp_available": bool(gpp),
        "gpp_path": gpp,
        "gpp_version": gpp_version,
        "clang_available": bool(clangpp),
        "clang_path": clangpp,
        "clang_version": clang_version,
        "msvc_available": bool(msvc.get("available")),
        "msvc_vcvars": msvc.get("vcvars"),
        "msvc_cl_path": msvc.get("cl_path"),
        "msvc_version": msvc.get("version"),
        "python_available": True,
        "python_path": sys.executable,
        "python_version": py_version,
    }


def normalize_output(text: str) -> str:
    """Normalize line endings and strip trailing whitespace per line and trailing newlines."""
    if text is None:
        return ""
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    lines = [line.rstrip(" \t") for line in text.split("\n")]
    return "\n".join(lines).rstrip("\n")


def _prepare_program(language: str, code: str, workdir: str) -> Dict[str, Any]:
    """Compile (if C++ g++/Clang++/MSVC) or stage (if Python) the submitted source code inside workdir."""
    lang = (language or "").strip().lower()
    supported = (
        "cpp", "c++", "cpp_gpp", "g++",
        "cpp_clang", "clang", "clang++",
        "cpp_msvc", "msvc", "cl",
        "python", "python3", "py",
    )
    if lang not in supported:
        return {
            "ok": False,
            "status": "CE",
            "compile_error": f"不支援的語言: {language}",
            "cmd": None,
            "env": _build_env(),
        }

    if lang in ("python", "python3", "py"):
        src_path = os.path.join(workdir, "main.py")
        with open(src_path, "w", encoding="utf-8", newline="\n") as f:
            f.write(code)
        return {
            "ok": True,
            "status": "OK",
            "compile_error": "",
            "cmd": [sys.executable, "-X", "utf8", src_path],
            "env": _build_env(),
        }

    src_path = os.path.join(workdir, "main.cpp")
    exe_name = "main.exe" if os.name == "nt" else "main"
    exe_path = os.path.join(workdir, exe_name)
    with open(src_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(code)

    if lang in ("cpp_msvc", "msvc", "cl"):
        msvc = get_msvc_env()
        if not msvc.get("available") or not msvc.get("cl_path"):
            return {
                "ok": False,
                "status": "CE",
                "compile_error": "找不到 Visual Studio MSVC (cl.exe) 編譯器，請確認環境或切換至 g++ / Clang++。",
                "cmd": None,
                "env": _build_env(),
            }
        env = dict(msvc["env"])
        try:
            comp = subprocess.run(
                [
                    msvc["cl_path"],
                    "/nologo",
                    "/EHsc",
                    "/O2",
                    "/std:c++17",
                    "/utf-8",
                    f"/Fe:{exe_path}",
                    src_path,
                ],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=20,
                env=env,
                cwd=workdir,
            )
        except subprocess.TimeoutExpired:
            return {
                "ok": False,
                "status": "CE",
                "compile_error": "MSVC 編譯逾時（超過 20 秒）。",
                "cmd": None,
                "env": env,
            }

        if comp.returncode != 0:
            err_msg = "\n".join(x for x in (comp.stdout, comp.stderr) if x and x.strip()).strip()
            return {
                "ok": False,
                "status": "CE",
                "compile_error": err_msg or "MSVC 編譯失敗",
                "cmd": None,
                "env": env,
            }

        return {
            "ok": True,
            "status": "OK",
            "compile_error": "",
            "cmd": [exe_path],
            "env": env,
        }

    if lang in ("cpp_clang", "clang", "clang++"):
        clangpp = find_clangpp()
        if not clangpp:
            return {
                "ok": False,
                "status": "CE",
                "compile_error": "找不到 Clang++ 編譯器（macOS 請先執行 xcode-select --install）。",
                "cmd": None,
                "env": _build_env(),
            }
        env = _build_env(clangpp)
        compile_cmd = [clangpp, "-std=c++17", "-O2", src_path, "-o", exe_path]
        try:
            comp = subprocess.run(
                compile_cmd,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=15,
                env=env,
            )
        except subprocess.TimeoutExpired:
            return {
                "ok": False,
                "status": "CE",
                "compile_error": "編譯逾時（超過 15 秒）。",
                "cmd": None,
                "env": env,
            }
        if comp.returncode != 0:
            err_msg = (comp.stderr or comp.stdout or "編譯失敗").strip()
            return {
                "ok": False,
                "status": "CE",
                "compile_error": err_msg,
                "cmd": None,
                "env": env,
            }
        return {
            "ok": True,
            "status": "OK",
            "compile_error": "",
            "cmd": [exe_path],
            "env": env,
        }

    # g++ (or macOS g++ alias)
    gpp = find_gpp()
    if not gpp:
        return {
            "ok": False,
            "status": "CE",
            "compile_error": "找不到 g++ 編譯器，請安裝 MinGW / MSYS2 g++（macOS 請執行 xcode-select --install）。",
            "cmd": None,
            "env": _build_env(),
        }

    env = _build_env(gpp)
    gpp_ver = _probe_version(gpp) or ""
    is_clang_alias = "clang" in gpp_ver.lower() or get_platform_name() == "macos"
    compile_cmd = (
        [gpp, "-std=c++17", "-O2", src_path, "-o", exe_path]
        if is_clang_alias
        else [
            gpp,
            "-std=c++17",
            "-O2",
            "-finput-charset=UTF-8",
            "-fexec-charset=UTF-8",
            src_path,
            "-o",
            exe_path,
        ]
    )

    try:
        comp = subprocess.run(
            compile_cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=15,
            env=env,
        )
    except subprocess.TimeoutExpired:
        return {
            "ok": False,
            "status": "CE",
            "compile_error": "編譯逾時（超過 15 秒）。",
            "cmd": None,
            "env": env,
        }

    if comp.returncode != 0:
        err_msg = (comp.stderr or comp.stdout or "編譯失敗").strip()
        return {
            "ok": False,
            "status": "CE",
            "compile_error": err_msg,
            "cmd": None,
            "env": env,
        }

    return {
        "ok": True,
        "status": "OK",
        "compile_error": "",
        "cmd": [exe_path],
        "env": env,
    }


def _run_once(
    cmd: List[str],
    env: Dict[str, str],
    stdin_text: str,
    time_limit: float,
    cwd: str,
) -> Dict[str, Any]:
    """Execute prepared program once with stdin_text and time_limit seconds."""
    start = time.perf_counter()
    try:
        proc = subprocess.run(
            cmd,
            input=stdin_text,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=time_limit,
            env=env,
            cwd=cwd,
        )
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        if proc.returncode != 0:
            return {
                "status": "RE",
                "stdout": proc.stdout,
                "stderr": proc.stderr.strip() or f"Exit code {proc.returncode}",
                "time_ms": elapsed_ms,
            }
        return {
            "status": "OK",
            "stdout": proc.stdout,
            "stderr": proc.stderr.strip(),
            "time_ms": elapsed_ms,
        }
    except subprocess.TimeoutExpired as exc:
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        stdout_val = ""
        if exc.stdout is not None:
            stdout_val = (
                exc.stdout.decode("utf-8", errors="replace")
                if isinstance(exc.stdout, bytes)
                else str(exc.stdout)
            )
        return {
            "status": "TLE",
            "stdout": stdout_val,
            "stderr": f"超過時間限制 ({time_limit:.1f}s)",
            "time_ms": elapsed_ms,
        }


def judge_submission(problem: Dict[str, Any], language: str, code: str) -> Dict[str, Any]:
    """Compile and evaluate a submission against all test cases of a problem."""
    if not code or not code.strip():
        return {
            "verdict": "CE",
            "score": 0,
            "passed": 0,
            "total": len(problem.get("testcases", [])),
            "compile_error": "程式碼不可為空。",
            "total_time_ms": 0.0,
            "cases": [],
        }

    testcases = problem.get("testcases", [])
    time_limit = float(problem.get("time_limit_sec", 2.0))

    with tempfile.TemporaryDirectory(prefix="oj_") as workdir:
        prep = _prepare_program(language, code, workdir)
        if not prep["ok"]:
            return {
                "verdict": "CE",
                "score": 0,
                "passed": 0,
                "total": len(testcases),
                "compile_error": prep["compile_error"],
                "total_time_ms": 0.0,
                "cases": [],
            }

        results: List[Dict[str, Any]] = []
        passed = 0
        total_time_ms = 0.0
        overall_verdict = "AC"

        is_macos = get_platform_name() == "macos"
        for idx, tc in enumerate(testcases, start=1):
            tc_input = tc.get("input", "")
            tc_expected = (
                tc.get("output_macos")
                if is_macos and tc.get("output_macos") is not None
                else tc.get("output", "")
            )
            run_res = _run_once(prep["cmd"], prep["env"], tc_input, time_limit, workdir)
            total_time_ms += run_res["time_ms"]

            if run_res["status"] == "TLE":
                case_status = "TLE"
            elif run_res["status"] == "RE":
                case_status = "RE"
            else:
                norm_actual = normalize_output(run_res["stdout"])
                norm_expected = normalize_output(tc_expected)
                if norm_actual == norm_expected:
                    case_status = "AC"
                    passed += 1
                else:
                    case_status = "WA"

            if case_status != "AC" and overall_verdict == "AC":
                overall_verdict = case_status

            results.append(
                {
                    "index": idx,
                    "is_sample": bool(tc.get("is_sample", False)),
                    "status": case_status,
                    "time_ms": run_res["time_ms"],
                    "input": tc_input,
                    "expected": tc_expected,
                    "actual": run_res["stdout"],
                    "stderr": run_res["stderr"],
                }
            )

        total = len(testcases)
        score = round((passed / total) * 100) if total > 0 else 0
        return {
            "verdict": overall_verdict,
            "score": score,
            "passed": passed,
            "total": total,
            "compile_error": "",
            "total_time_ms": round(total_time_ms, 2),
            "cases": results,
        }


def run_custom(
    language: str, code: str, stdin_text: str = "", time_limit: float = 2.0
) -> Dict[str, Any]:
    """Compile and execute code against user-provided custom stdin."""
    if not code or not code.strip():
        return {
            "status": "CE",
            "compile_error": "程式碼不可為空。",
            "stdout": "",
            "stderr": "",
            "time_ms": 0.0,
        }

    with tempfile.TemporaryDirectory(prefix="oj_run_") as workdir:
        prep = _prepare_program(language, code, workdir)
        if not prep["ok"]:
            return {
                "status": "CE",
                "compile_error": prep["compile_error"],
                "stdout": "",
                "stderr": "",
                "time_ms": 0.0,
            }

        run_res = _run_once(prep["cmd"], prep["env"], stdin_text or "", time_limit, workdir)
        return {
            "status": run_res["status"],
            "compile_error": "",
            "stdout": run_res["stdout"],
            "stderr": run_res["stderr"],
            "time_ms": run_res["time_ms"],
        }
