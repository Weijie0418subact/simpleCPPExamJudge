using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading;
using System.Threading.Tasks;

namespace FinalExamJudge;

public sealed class ProblemSample
{
    [JsonPropertyName("input")] public string Input { get; set; } = "";
    [JsonPropertyName("output")] public string Output { get; set; } = "";
}

public sealed class ProblemTestCase
{
    [JsonPropertyName("input")] public string Input { get; set; } = "";
    [JsonPropertyName("output")] public string Output { get; set; } = "";
    [JsonPropertyName("is_sample")] public bool IsSample { get; set; }
}

public sealed class ProblemData
{
    [JsonPropertyName("id")] public string Id { get; set; } = "";
    [JsonPropertyName("unit")] public string Unit { get; set; } = "CPC17.5-CCEB-1111";
    [JsonPropertyName("source_file")] public string SourceFile { get; set; } = "";
    [JsonPropertyName("title")] public string Title { get; set; } = "";
    [JsonPropertyName("difficulty")] public string Difficulty { get; set; } = "";
    [JsonPropertyName("tags")] public List<string> Tags { get; set; } = new();
    [JsonPropertyName("time_limit_sec")] public double TimeLimitSec { get; set; } = 2.0;
    [JsonPropertyName("statement")] public string Statement { get; set; } = "";
    [JsonPropertyName("input_spec")] public string InputSpec { get; set; } = "";
    [JsonPropertyName("output_spec")] public string OutputSpec { get; set; } = "";
    [JsonPropertyName("note")] public string Note { get; set; } = "";
    [JsonPropertyName("samples")] public List<ProblemSample> Samples { get; set; } = new();
    [JsonPropertyName("testcases")] public List<ProblemTestCase> Testcases { get; set; } = new();
    [JsonPropertyName("reference_code")] public string ReferenceCode { get; set; } = "";
}

public sealed class ProblemSummaryDto
{
    [JsonPropertyName("id")] public string Id { get; set; } = "";
    [JsonPropertyName("unit")] public string Unit { get; set; } = "";
    [JsonPropertyName("source_file")] public string SourceFile { get; set; } = "";
    [JsonPropertyName("title")] public string Title { get; set; } = "";
    [JsonPropertyName("difficulty")] public string Difficulty { get; set; } = "";
    [JsonPropertyName("tags")] public List<string> Tags { get; set; } = new();
    [JsonPropertyName("time_limit_sec")] public double TimeLimitSec { get; set; }
    [JsonPropertyName("testcase_count")] public int TestcaseCount { get; set; }
}

public sealed class ProblemDetailDto
{
    [JsonPropertyName("id")] public string Id { get; set; } = "";
    [JsonPropertyName("unit")] public string Unit { get; set; } = "";
    [JsonPropertyName("source_file")] public string SourceFile { get; set; } = "";
    [JsonPropertyName("title")] public string Title { get; set; } = "";
    [JsonPropertyName("difficulty")] public string Difficulty { get; set; } = "";
    [JsonPropertyName("tags")] public List<string> Tags { get; set; } = new();
    [JsonPropertyName("time_limit_sec")] public double TimeLimitSec { get; set; }
    [JsonPropertyName("statement")] public string Statement { get; set; } = "";
    [JsonPropertyName("input_spec")] public string InputSpec { get; set; } = "";
    [JsonPropertyName("output_spec")] public string OutputSpec { get; set; } = "";
    [JsonPropertyName("note")] public string Note { get; set; } = "";
    [JsonPropertyName("samples")] public List<ProblemSample> Samples { get; set; } = new();
    [JsonPropertyName("testcase_count")] public int TestcaseCount { get; set; }
    [JsonPropertyName("reference_code")] public string ReferenceCode { get; set; } = "";
}

public sealed class ToolchainHealthDto
{
    [JsonPropertyName("cpp_available")] public bool CppAvailable { get; set; }
    [JsonPropertyName("gpp_available")] public bool GppAvailable { get; set; }
    [JsonPropertyName("gpp_path")] public string? GppPath { get; set; }
    [JsonPropertyName("gpp_version")] public string? GppVersion { get; set; }
    [JsonPropertyName("msvc_available")] public bool MsvcAvailable { get; set; }
    [JsonPropertyName("msvc_vcvars")] public string? MsvcVcvars { get; set; }
    [JsonPropertyName("msvc_cl_path")] public string? MsvcClPath { get; set; }
    [JsonPropertyName("msvc_version")] public string? MsvcVersion { get; set; }
    [JsonPropertyName("python_available")] public bool PythonAvailable { get; set; }
    [JsonPropertyName("python_path")] public string? PythonPath { get; set; }
    [JsonPropertyName("python_version")] public string? PythonVersion { get; set; }
    [JsonPropertyName("problem_count")] public int ProblemCount { get; set; }
}

public sealed class CaseResultDto
{
    [JsonPropertyName("index")] public int Index { get; set; }
    [JsonPropertyName("is_sample")] public bool IsSample { get; set; }
    [JsonPropertyName("status")] public string Status { get; set; } = "";
    [JsonPropertyName("time_ms")] public double TimeMs { get; set; }
    [JsonPropertyName("input")] public string Input { get; set; } = "";
    [JsonPropertyName("expected")] public string Expected { get; set; } = "";
    [JsonPropertyName("actual")] public string Actual { get; set; } = "";
    [JsonPropertyName("stderr")] public string Stderr { get; set; } = "";
}

public sealed class SubmitResultDto
{
    [JsonPropertyName("verdict")] public string Verdict { get; set; } = "";
    [JsonPropertyName("score")] public int Score { get; set; }
    [JsonPropertyName("passed")] public int Passed { get; set; }
    [JsonPropertyName("total")] public int Total { get; set; }
    [JsonPropertyName("compile_error")] public string CompileError { get; set; } = "";
    [JsonPropertyName("total_time_ms")] public double TotalTimeMs { get; set; }
    [JsonPropertyName("cases")] public List<CaseResultDto> Cases { get; set; } = new();
}

public sealed class RunCustomResultDto
{
    [JsonPropertyName("status")] public string Status { get; set; } = "";
    [JsonPropertyName("compile_error")] public string CompileError { get; set; } = "";
    [JsonPropertyName("stdout")] public string Stdout { get; set; } = "";
    [JsonPropertyName("stderr")] public string Stderr { get; set; } = "";
    [JsonPropertyName("time_ms")] public double TimeMs { get; set; }
}

public sealed class JudgeEngine
{
    private static readonly Encoding Utf8NoBom = new UTF8Encoding(false);
    private static readonly string[] CommonGppPaths =
    {
        @"C:\msys64\ucrt64\bin\g++.exe",
        @"C:\msys64\mingw64\bin\g++.exe",
        @"C:\MinGW\bin\g++.exe",
        @"C:\mingw64\bin\g++.exe",
        @"C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\g++.exe",
        @"C:\Program Files (x86)\Dev-Cpp\TDM-GCC-64\bin\g++.exe",
        @"C:\Program Files (x86)\CodeBlocks\MinGW\bin\g++.exe",
        @"C:\TDM-GCC-64\bin\g++.exe"
    };

    private const string VsWherePath = @"C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe";

    private readonly List<ProblemData> _problems;
    private readonly Dictionary<string, ProblemData> _problemsMap;

    private readonly object _msvcLock = new();
    private MsvcInfo? _msvcCache;

    private sealed class MsvcInfo
    {
        public bool Available { get; init; }
        public string? VcvarsPath { get; init; }
        public string? ClPath { get; init; }
        public string? Version { get; init; }
        public Dictionary<string, string>? Env { get; init; }
    }

    private sealed class PreparedProgram
    {
        public bool Ok { get; init; }
        public string CompileError { get; init; } = "";
        public string FileName { get; init; } = "";
        public string Arguments { get; init; } = "";
        public Dictionary<string, string>? Env { get; init; }
    }

    private sealed class ExecOutput
    {
        public string Status { get; init; } = "";
        public string Stdout { get; init; } = "";
        public string Stderr { get; init; } = "";
        public double TimeMs { get; init; }
    }

    public JudgeEngine(string baseDir)
    {
        string jsonPath = Path.Combine(baseDir, "problems.json");
        string json = File.ReadAllText(jsonPath, Encoding.UTF8);
        _problems = JsonSerializer.Deserialize<List<ProblemData>>(json) ?? new List<ProblemData>();
        _problemsMap = _problems.ToDictionary(p => p.Id, StringComparer.OrdinalIgnoreCase);
    }

    public List<ProblemSummaryDto> GetProblems() =>
        _problems.Select(p => new ProblemSummaryDto
        {
            Id = p.Id,
            Unit = string.IsNullOrEmpty(p.Unit) ? "CPC17.5-CCEB-1111" : p.Unit,
            SourceFile = p.SourceFile,
            Title = p.Title,
            Difficulty = p.Difficulty,
            Tags = p.Tags,
            TimeLimitSec = p.TimeLimitSec,
            TestcaseCount = p.Testcases.Count
        }).ToList();

    public ProblemDetailDto? GetProblemDetail(string id)
    {
        if (!_problemsMap.TryGetValue(id, out var p)) return null;
        return new ProblemDetailDto
        {
            Id = p.Id,
            Unit = string.IsNullOrEmpty(p.Unit) ? "CPC17.5-CCEB-1111" : p.Unit,
            SourceFile = p.SourceFile,
            Title = p.Title,
            Difficulty = p.Difficulty,
            Tags = p.Tags,
            TimeLimitSec = p.TimeLimitSec,
            Statement = p.Statement,
            InputSpec = p.InputSpec,
            OutputSpec = p.OutputSpec,
            Note = p.Note,
            Samples = p.Samples,
            TestcaseCount = p.Testcases.Count,
            ReferenceCode = p.ReferenceCode
        };
    }

    public ToolchainHealthDto GetHealth()
    {
        string? gpp = FindGpp();
        string? gppVer = null;
        if (gpp != null)
        {
            var env = BuildPathEnv(Path.GetDirectoryName(gpp)!);
            var res = RunProcessSync(gpp, "--version", "", 5000, Environment.CurrentDirectory, env);
            if (res.ExitCode == 0 && !string.IsNullOrWhiteSpace(res.Stdout))
            {
                gppVer = res.Stdout.Split('\n')[0].Trim();
            }
        }

        var msvc = GetMsvcInfo();
        var (pyExe, pyArgsPrefix, pyVer) = FindPython();

        return new ToolchainHealthDto
        {
            CppAvailable = gpp != null || msvc.Available,
            GppAvailable = gpp != null,
            GppPath = gpp,
            GppVersion = gppVer,
            MsvcAvailable = msvc.Available,
            MsvcVcvars = msvc.VcvarsPath,
            MsvcClPath = msvc.ClPath,
            MsvcVersion = msvc.Version,
            PythonAvailable = pyExe != null,
            PythonPath = pyExe,
            PythonVersion = pyVer ?? (pyArgsPrefix.Length >= 0 ? null : null),
            ProblemCount = _problems.Count
        };
    }

    public SubmitResultDto Submit(string problemId, string language, string code)
    {
        if (!_problemsMap.TryGetValue(problemId, out var prob))
        {
            throw new KeyNotFoundException($"找不到題目 {problemId}");
        }

        if (string.IsNullOrWhiteSpace(code))
        {
            return new SubmitResultDto
            {
                Verdict = "CE",
                Score = 0,
                Passed = 0,
                Total = prob.Testcases.Count,
                CompileError = "程式碼不可為空。"
            };
        }

        string workdir = Path.Combine(Path.GetTempPath(), "oj_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(workdir);
        try
        {
            var prep = PrepareProgram(language, code, workdir);
            if (!prep.Ok)
            {
                return new SubmitResultDto
                {
                    Verdict = "CE",
                    Score = 0,
                    Passed = 0,
                    Total = prob.Testcases.Count,
                    CompileError = prep.CompileError
                };
            }

            var results = new List<CaseResultDto>();
            int passed = 0;
            double totalMs = 0;
            string overall = "AC";
            int timeoutMs = (int)Math.Max(200, prob.TimeLimitSec * 1000);

            for (int i = 0; i < prob.Testcases.Count; i++)
            {
                var tc = prob.Testcases[i];
                var exec = RunOnce(prep.FileName, prep.Arguments, prep.Env, tc.Input, timeoutMs, workdir);
                totalMs += exec.TimeMs;

                string status;
                if (exec.Status == "TLE")
                {
                    status = "TLE";
                }
                else if (exec.Status == "RE")
                {
                    status = "RE";
                }
                else
                {
                    if (NormalizeOutput(exec.Stdout) == NormalizeOutput(tc.Output))
                    {
                        status = "AC";
                        passed++;
                    }
                    else
                    {
                        status = "WA";
                    }
                }

                if (status != "AC" && overall == "AC")
                {
                    overall = status;
                }

                results.Add(new CaseResultDto
                {
                    Index = i + 1,
                    IsSample = tc.IsSample,
                    Status = status,
                    TimeMs = exec.TimeMs,
                    Input = tc.Input,
                    Expected = tc.Output,
                    Actual = exec.Stdout,
                    Stderr = exec.Stderr
                });
            }

            int total = prob.Testcases.Count;
            int score = total > 0 ? (int)Math.Round(passed * 100.0 / total) : 0;
            return new SubmitResultDto
            {
                Verdict = overall,
                Score = score,
                Passed = passed,
                Total = total,
                TotalTimeMs = Math.Round(totalMs, 2),
                Cases = results
            };
        }
        finally
        {
            TryDeleteDirectory(workdir);
        }
    }

    public RunCustomResultDto RunCustom(string language, string code, string stdinText, double timeLimitSec = 2.0)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            return new RunCustomResultDto
            {
                Status = "CE",
                CompileError = "程式碼不可為空。"
            };
        }

        string workdir = Path.Combine(Path.GetTempPath(), "oj_run_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(workdir);
        try
        {
            var prep = PrepareProgram(language, code, workdir);
            if (!prep.Ok)
            {
                return new RunCustomResultDto
                {
                    Status = "CE",
                    CompileError = prep.CompileError
                };
            }

            int timeoutMs = (int)Math.Max(200, timeLimitSec * 1000);
            var exec = RunOnce(prep.FileName, prep.Arguments, prep.Env, stdinText ?? "", timeoutMs, workdir);
            return new RunCustomResultDto
            {
                Status = exec.Status,
                Stdout = exec.Stdout,
                Stderr = exec.Stderr,
                TimeMs = exec.TimeMs
            };
        }
        finally
        {
            TryDeleteDirectory(workdir);
        }
    }

    private PreparedProgram PrepareProgram(string language, string code, string workdir)
    {
        string lang = (language ?? "").Trim().ToLowerInvariant();
        if (lang is "python" or "python3" or "py")
        {
            var (pyExe, pyArgsPrefix, _) = FindPython();
            if (pyExe == null)
            {
                return new PreparedProgram
                {
                    Ok = false,
                    CompileError = "找不到 Python 3 直譯器 (py.exe / python.exe)。"
                };
            }
            string pyPath = Path.Combine(workdir, "main.py");
            File.WriteAllText(pyPath, code.Replace("\r\n", "\n"), Utf8NoBom);
            var env = BuildPathEnv(null);
            env["PYTHONIOENCODING"] = "utf-8";
            return new PreparedProgram
            {
                Ok = true,
                FileName = pyExe,
                Arguments = $"{pyArgsPrefix}\"{pyPath}\"",
                Env = env
            };
        }

        string srcPath = Path.Combine(workdir, "main.cpp");
        string exePath = Path.Combine(workdir, "main.exe");
        File.WriteAllText(srcPath, code.Replace("\r\n", "\n"), Utf8NoBom);

        if (lang is "cpp_msvc" or "msvc" or "cl")
        {
            var msvc = GetMsvcInfo();
            if (!msvc.Available || msvc.ClPath == null || msvc.Env == null)
            {
                return new PreparedProgram
                {
                    Ok = false,
                    CompileError = "找不到 Visual Studio MSVC (cl.exe) 編譯器，請確認已安裝 C++ 桌面開發工具，或改選 g++。"
                };
            }

            string args = $"/nologo /EHsc /O2 /std:c++17 /utf-8 \"/Fe:{exePath}\" \"{srcPath}\"";
            var comp = RunProcessSync(msvc.ClPath, args, "", 20000, workdir, msvc.Env);
            if (comp.TimedOut)
            {
                return new PreparedProgram { Ok = false, CompileError = "MSVC 編譯逾時（超過 20 秒）。" };
            }
            if (comp.ExitCode != 0)
            {
                string msg = string.Join("\n", new[] { comp.Stdout, comp.Stderr }.Where(s => !string.IsNullOrWhiteSpace(s))).Trim();
                return new PreparedProgram { Ok = false, CompileError = string.IsNullOrEmpty(msg) ? "MSVC 編譯失敗" : msg };
            }

            return new PreparedProgram
            {
                Ok = true,
                FileName = exePath,
                Arguments = "",
                Env = msvc.Env
            };
        }

        if (lang is "cpp" or "c++" or "cpp_gpp" or "g++")
        {
            string? gpp = FindGpp();
            if (gpp == null)
            {
                return new PreparedProgram
                {
                    Ok = false,
                    CompileError = "找不到 g++ 編譯器，請安裝 MinGW / MSYS2 g++ 或改選 MSVC / Python 3。"
                };
            }

            var env = BuildPathEnv(Path.GetDirectoryName(gpp)!);
            string args = $"-std=c++17 -O2 -finput-charset=UTF-8 -fexec-charset=UTF-8 \"{srcPath}\" -o \"{exePath}\"";
            var comp = RunProcessSync(gpp, args, "", 15000, workdir, env);
            if (comp.TimedOut)
            {
                return new PreparedProgram { Ok = false, CompileError = "編譯逾時（超過 15 秒）。" };
            }
            if (comp.ExitCode != 0)
            {
                string msg = !string.IsNullOrWhiteSpace(comp.Stderr) ? comp.Stderr.Trim() : comp.Stdout.Trim();
                return new PreparedProgram { Ok = false, CompileError = string.IsNullOrEmpty(msg) ? "編譯失敗" : msg };
            }

            return new PreparedProgram
            {
                Ok = true,
                FileName = exePath,
                Arguments = "",
                Env = env
            };
        }

        return new PreparedProgram
        {
            Ok = false,
            CompileError = $"不支援的語言: {language}"
        };
    }

    private static ExecOutput RunOnce(
        string fileName,
        string arguments,
        Dictionary<string, string>? env,
        string stdinText,
        int timeoutMs,
        string workdir)
    {
        var sw = Stopwatch.StartNew();
        var res = RunProcessSync(fileName, arguments, stdinText, timeoutMs, workdir, env);
        sw.Stop();
        double ms = Math.Round(sw.Elapsed.TotalMilliseconds, 2);

        if (res.TimedOut)
        {
            return new ExecOutput
            {
                Status = "TLE",
                Stdout = res.Stdout,
                Stderr = $"超過時間限制 ({timeoutMs / 1000.0:F1}s)",
                TimeMs = ms
            };
        }

        if (res.ExitCode != 0)
        {
            return new ExecOutput
            {
                Status = "RE",
                Stdout = res.Stdout,
                Stderr = string.IsNullOrWhiteSpace(res.Stderr) ? $"Exit code {res.ExitCode}" : res.Stderr.Trim(),
                TimeMs = ms
            };
        }

        return new ExecOutput
        {
            Status = "OK",
            Stdout = res.Stdout,
            Stderr = res.Stderr.Trim(),
            TimeMs = ms
        };
    }

    private sealed class ProcessRunResult
    {
        public int ExitCode { get; init; }
        public bool TimedOut { get; init; }
        public string Stdout { get; init; } = "";
        public string Stderr { get; init; } = "";
    }

    private static ProcessRunResult RunProcessSync(
        string fileName,
        string arguments,
        string stdinText,
        int timeoutMs,
        string workdir,
        Dictionary<string, string>? env)
    {
        var psi = new ProcessStartInfo
        {
            FileName = fileName,
            Arguments = arguments,
            WorkingDirectory = workdir,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            StandardInputEncoding = Utf8NoBom,
            StandardOutputEncoding = Encoding.UTF8,
            StandardErrorEncoding = Encoding.UTF8
        };

        if (env != null)
        {
            psi.Environment.Clear();
            foreach (var kv in env)
            {
                psi.Environment[kv.Key] = kv.Value;
            }
        }

        using var proc = new Process { StartInfo = psi };
        proc.Start();

        var stdoutTask = proc.StandardOutput.ReadToEndAsync();
        var stderrTask = proc.StandardError.ReadToEndAsync();

        if (!string.IsNullOrEmpty(stdinText))
        {
            proc.StandardInput.Write(stdinText);
        }
        proc.StandardInput.Close();

        bool exited = proc.WaitForExit(timeoutMs);
        if (!exited)
        {
            try { proc.Kill(entireProcessTree: true); } catch { }
            try { proc.WaitForExit(2000); } catch { }
            string outPartial = "";
            try { outPartial = stdoutTask.Wait(500) ? stdoutTask.Result : ""; } catch { }
            return new ProcessRunResult
            {
                ExitCode = -1,
                TimedOut = true,
                Stdout = outPartial,
                Stderr = ""
            };
        }

        // Ensure async stream reads complete
        Task.WaitAll(new Task[] { stdoutTask, stderrTask }, 2000);
        return new ProcessRunResult
        {
            ExitCode = proc.ExitCode,
            TimedOut = false,
            Stdout = stdoutTask.IsCompletedSuccessfully ? stdoutTask.Result : "",
            Stderr = stderrTask.IsCompletedSuccessfully ? stderrTask.Result : ""
        };
    }

    private static string NormalizeOutput(string? text)
    {
        if (string.IsNullOrEmpty(text)) return "";
        string normalized = text.Replace("\r\n", "\n").Replace("\r", "\n");
        string[] lines = normalized.Split('\n');
        for (int i = 0; i < lines.Length; i++)
        {
            lines[i] = lines[i].TrimEnd(' ', '\t');
        }
        return string.Join("\n", lines).TrimEnd('\n');
    }

    private static string? FindGpp()
    {
        string? fromPath = FindExecutableInPath("g++.exe", Environment.GetEnvironmentVariable("PATH"));
        if (fromPath != null) return fromPath;
        foreach (string p in CommonGppPaths)
        {
            if (File.Exists(p)) return p;
        }
        return null;
    }

    private static (string? Exe, string ArgsPrefix, string? Version) FindPython()
    {
        string? pathEnv = Environment.GetEnvironmentVariable("PATH");
        string? py = FindExecutableInPath("py.exe", pathEnv);
        if (py != null)
        {
            var r = RunProcessSync(py, "--version", "", 3000, Environment.CurrentDirectory, null);
            string? ver = r.ExitCode == 0 ? r.Stdout.Trim() : "Python 3";
            return (py, "-X utf8 ", ver);
        }

        string? python = FindExecutableInPath("python.exe", pathEnv);
        if (python != null)
        {
            var r = RunProcessSync(python, "--version", "", 3000, Environment.CurrentDirectory, null);
            string? ver = r.ExitCode == 0 ? r.Stdout.Trim() : "Python 3";
            return (python, "-X utf8 ", ver);
        }

        return (null, "", null);
    }

    private MsvcInfo GetMsvcInfo()
    {
        lock (_msvcLock)
        {
            if (_msvcCache != null) return _msvcCache;

            string? vcvars = FindVcvars64();
            Dictionary<string, string>? env = null;

            if (vcvars != null)
            {
                var res = RunProcessSync("cmd.exe", $"/c \"\"{vcvars}\" >nul && set\"", "", 20000, Environment.CurrentDirectory, null);
                if (res.ExitCode == 0 && !string.IsNullOrWhiteSpace(res.Stdout))
                {
                    var parsed = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
                    foreach (string rawLine in res.Stdout.Split(new[] { "\r\n", "\n" }, StringSplitOptions.RemoveEmptyEntries))
                    {
                        int eq = rawLine.IndexOf('=');
                        if (eq > 0)
                        {
                            parsed[rawLine[..eq]] = rawLine[(eq + 1)..];
                        }
                    }
                    if (parsed.Count > 0)
                    {
                        parsed["PYTHONIOENCODING"] = "utf-8";
                        env = parsed;
                    }
                }
            }
            else
            {
                string? directCl = FindExecutableInPath("cl.exe", Environment.GetEnvironmentVariable("PATH"));
                if (directCl != null)
                {
                    env = BuildPathEnv(null);
                }
            }

            if (env == null)
            {
                _msvcCache = new MsvcInfo { Available = false, VcvarsPath = vcvars };
                return _msvcCache;
            }

            env.TryGetValue("PATH", out string? msvcPath);
            string? clPath = FindExecutableInPath("cl.exe", msvcPath);
            string? ver = null;
            if (clPath != null)
            {
                var verRes = RunProcessSync(clPath, "", "", 5000, Environment.CurrentDirectory, env);
                string combined = !string.IsNullOrWhiteSpace(verRes.Stderr) ? verRes.Stderr : verRes.Stdout;
                if (!string.IsNullOrWhiteSpace(combined))
                {
                    ver = combined.Split(new[] { "\r\n", "\n" }, StringSplitOptions.RemoveEmptyEntries)[0].Trim();
                }
            }

            _msvcCache = new MsvcInfo
            {
                Available = clPath != null,
                VcvarsPath = vcvars,
                ClPath = clPath,
                Version = ver,
                Env = env
            };
            return _msvcCache;
        }
    }

    private static string? FindVcvars64()
    {
        if (File.Exists(VsWherePath))
        {
            var res = RunProcessSync(
                VsWherePath,
                "-latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath",
                "",
                8000,
                Environment.CurrentDirectory,
                null);
            if (res.ExitCode == 0 && !string.IsNullOrWhiteSpace(res.Stdout))
            {
                foreach (string line in res.Stdout.Split(new[] { "\r\n", "\n" }, StringSplitOptions.RemoveEmptyEntries))
                {
                    string vc = Path.Combine(line.Trim(), "VC", "Auxiliary", "Build", "vcvars64.bat");
                    if (File.Exists(vc)) return vc;
                }
            }
        }

        foreach (string root in new[]
        {
            @"C:\Program Files\Microsoft Visual Studio",
            @"C:\Program Files (x86)\Microsoft Visual Studio"
        })
        {
            if (!Directory.Exists(root)) continue;
            foreach (string verDir in Directory.GetDirectories(root).OrderByDescending(x => x))
            {
                foreach (string edDir in Directory.GetDirectories(verDir))
                {
                    string vc = Path.Combine(edDir, "VC", "Auxiliary", "Build", "vcvars64.bat");
                    if (File.Exists(vc)) return vc;
                }
            }
        }

        return null;
    }

    private static string? FindExecutableInPath(string exeName, string? pathValue)
    {
        if (string.IsNullOrWhiteSpace(pathValue)) return null;
        foreach (string dir in pathValue.Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries))
        {
            try
            {
                string candidate = Path.Combine(dir.Trim().Trim('"'), exeName);
                if (File.Exists(candidate)) return candidate;
            }
            catch
            {
                // ignore malformed PATH entries
            }
        }
        return null;
    }

    private static Dictionary<string, string> BuildPathEnv(string? prependDir)
    {
        var env = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (System.Collections.DictionaryEntry de in Environment.GetEnvironmentVariables())
        {
            if (de.Key is string k && de.Value is string v)
            {
                env[k] = v;
            }
        }
        if (!string.IsNullOrWhiteSpace(prependDir))
        {
            env.TryGetValue("PATH", out string? cur);
            env["PATH"] = string.IsNullOrWhiteSpace(cur) ? prependDir : $"{prependDir}{Path.PathSeparator}{cur}";
        }
        env["PYTHONIOENCODING"] = "utf-8";
        return env;
    }

    private static void TryDeleteDirectory(string dir)
    {
        try
        {
            if (Directory.Exists(dir))
            {
                Directory.Delete(dir, recursive: true);
            }
        }
        catch
        {
            // best-effort cleanup
        }
    }
}
