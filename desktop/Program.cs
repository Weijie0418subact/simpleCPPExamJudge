using System;
using System.IO;
using System.Windows.Forms;

namespace FinalExamJudge;

internal static class Program
{
    [STAThread]
    private static int Main(string[] args)
    {
        string baseDir = ResolveProjectRoot();

        if (args.Length > 0 && args[0] == "--self-test")
        {
            return RunSelfTest(baseDir);
        }

        ApplicationConfiguration.Initialize();
        Application.Run(new MainForm(baseDir));
        return 0;
    }

    private static string ResolveProjectRoot()
    {
        string? dir = AppContext.BaseDirectory;
        for (int i = 0; i < 6 && !string.IsNullOrEmpty(dir); i++)
        {
            if (File.Exists(Path.Combine(dir, "problems.json")) &&
                Directory.Exists(Path.Combine(dir, "static")))
            {
                return dir;
            }
            dir = Directory.GetParent(dir)?.FullName;
        }
        return AppContext.BaseDirectory;
    }

    private static int RunSelfTest(string baseDir)
    {
        try
        {
            var engine = new JudgeEngine(baseDir);
            var health = engine.GetHealth();
            Console.WriteLine($"Health: g++={health.GppAvailable} ({health.GppVersion}), MSVC={health.MsvcAvailable} ({health.MsvcVersion}), Python={health.PythonAvailable}");
            var problems = engine.GetProblems();
            Console.WriteLine($"Loaded {problems.Count} problems.");

            if (problems.Count != 20)
            {
                Console.Error.WriteLine($"Expected 20 problems, got {problems.Count}");
                return 1;
            }

            if (health.GppAvailable)
            {
                var r1 = engine.Submit("P01", "cpp_gpp", engine.GetProblemDetail("P01")!.ReferenceCode);
                Console.WriteLine($"P01 (g++) -> {r1.Verdict} [{r1.Passed}/{r1.Total}]");
                if (r1.Verdict != "AC") return 2;
            }

            if (health.MsvcAvailable)
            {
                var r2 = engine.Submit("P01", "cpp_msvc", engine.GetProblemDetail("P01")!.ReferenceCode);
                Console.WriteLine($"P01 (MSVC) -> {r2.Verdict} [{r2.Passed}/{r2.Total}]");
                if (r2.Verdict != "AC") return 3;
            }

            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine(ex);
            return 99;
        }
    }
}
