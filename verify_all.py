import json
import os
import subprocess
import sys
import time
import urllib.request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)
import judge


def main() -> None:
    with open(os.path.join(BASE_DIR, "problems.json"), "r", encoding="utf-8") as f:
        problems = json.load(f)

    assert len(problems) == 54, f"Expected 54 problems, got {len(problems)}"

    health_info = judge.get_toolchain_info()
    print(
        f"Toolchain: g++={health_info['gpp_available']} ({health_info['gpp_version']}), "
        f"MSVC={health_info['msvc_available']} ({health_info['msvc_version']})"
    )

    print(f"\n=== 1. Verifying all {len(problems)} reference C++ solutions (g++ & MSVC) ===")
    for p in problems:
        assert len(p["testcases"]) == 5, f"{p['id']} expected 5 testcases"
        res_msvc = judge.judge_submission(p, "cpp_msvc", p["reference_code"])
        if p["id"] == "140401A":
            print(f"  {p['id']} ({p['source_file']}) -> MSVC:{res_msvc['verdict']}[{res_msvc['passed']}/{res_msvc['total']}] (MSVC-only)")
            assert res_msvc["verdict"] == "AC", f"{p['id']} MSVC failed: {res_msvc}"
            continue
        res_gpp = judge.judge_submission(p, "cpp_gpp", p["reference_code"])
        print(
            f"  {p['id']} ({p['source_file']}) -> "
            f"g++:{res_gpp['verdict']}[{res_gpp['passed']}/{res_gpp['total']}] "
            f"MSVC:{res_msvc['verdict']}[{res_msvc['passed']}/{res_msvc['total']}]"
        )
        assert res_gpp["verdict"] == "AC", f"{p['id']} g++ failed: {res_gpp}"
        assert res_msvc["verdict"] == "AC", f"{p['id']} MSVC failed: {res_msvc}"

    print("\n=== 2. Verifying negative & Python judge cases ===")
    p01 = problems[0]

    ce_res = judge.judge_submission(p01, "cpp_msvc", "int main() { broken_syntax }")
    print(f"  MSVC Syntax error -> {ce_res['verdict']}")
    assert ce_res["verdict"] == "CE"

    wa_res = judge.judge_submission(
        p01,
        "cpp_msvc",
        "#include<iostream>\nint main(){ std::cout << 999 << std::endl; return 0; }\n",
    )
    print(f"  MSVC Wrong output -> {wa_res['verdict']}")
    assert wa_res["verdict"] == "WA"

    tle_prob = dict(p01)
    tle_prob["time_limit_sec"] = 0.5
    tle_res = judge.judge_submission(tle_prob, "cpp_gpp", "int main(){ while(1){} }")
    print(f"  Infinite loop -> {tle_res['verdict']}")
    assert tle_res["verdict"] == "TLE"

    py_code = (
        "import sys\n"
        "for tok in sys.stdin.read().split():\n"
        "    a = int(tok)\n"
        "    while a % 2 == 0:\n"
        "        a //= 2\n"
        "    print(a)\n"
    )
    py_res = judge.judge_submission(p01, "python", py_code)
    print(f"  Python 3 P01 -> {py_res['verdict']} [{py_res['passed']}/{py_res['total']}]")
    assert py_res["verdict"] == "AC"

    print("\n=== 3. Verifying FinalExamJudge.exe --self-test ===")
    exe_path = os.path.join(BASE_DIR, "FinalExamJudge.exe")
    assert os.path.isfile(exe_path), f"Missing {exe_path}"
    exe_proc = subprocess.run(
        [exe_path, "--self-test"],
        cwd=BASE_DIR,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
    )
    print(exe_proc.stdout.strip())
    if exe_proc.stderr.strip():
        print("EXE STDERR:", exe_proc.stderr.strip())
    assert exe_proc.returncode == 0, f"FinalExamJudge.exe --self-test failed with {exe_proc.returncode}"

    print("\n=== 4. Verifying HTTP server port fallback & endpoints ===")
    port = 0
    proc = subprocess.Popen(
        [sys.executable, "-u", "-X", "utf8", "server.py", "--port", str(port), "--no-browser"],
        cwd=BASE_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
    )
    try:
        base = None
        for _ in range(30):
            line = proc.stdout.readline() if proc.stdout else ""
            if "http://" in line:
                base = line.strip().split("at ")[-1]
                break
            time.sleep(0.1)
        assert base, "Server did not print bound URL"
        print(f"  Bound server at {base}")

        with urllib.request.urlopen(f"{base}/api/health", timeout=5) as r:
            health = json.loads(r.read().decode("utf-8"))
            assert health["gpp_available"] and health["msvc_available"]
            print("  GET /api/health -> 200 OK (g++ & MSVC ready)")

        req_sub = urllib.request.Request(
            f"{base}/api/submit",
            data=json.dumps(
                {"problem_id": "P01", "language": "cpp_msvc", "code": p01["reference_code"]}
            ).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req_sub, timeout=20) as r:
            sub_out = json.loads(r.read().decode("utf-8"))
            assert sub_out["verdict"] == "AC" and sub_out["score"] == 100
            print("  POST /api/submit (MSVC) -> 200 OK (AC 100/100)")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()

    print("\nALL VERIFICATIONS PASSED!")


if __name__ == "__main__":
    main()
