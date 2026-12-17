using System;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace FinalExamJudge;

public sealed class MainForm : Form
{
    private const int DWMWA_USE_IMMERSIVE_DARK_MODE_BEFORE_20H1 = 19;
    private const int DWMWA_USE_IMMERSIVE_DARK_MODE = 20;

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);

    private readonly string _baseDir;
    private readonly JudgeEngine _engine;
    private readonly WebView2 _webView;

    public MainForm(string baseDir)
    {
        _baseDir = baseDir;
        _engine = new JudgeEngine(baseDir);

        Text = "期末考題庫 Online Judge v1.2.0";
        Width = 1360;
        Height = 860;
        MinimumSize = new Size(980, 640);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(12, 14, 18);
        ForeColor = Color.FromArgb(226, 232, 240);
        try
        {
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        }
        catch
        {
            // ignore if icon extraction fails
        }

        EnableDarkTitleBar();

        _webView = new WebView2
        {
            Dock = DockStyle.Fill,
            DefaultBackgroundColor = Color.FromArgb(12, 14, 18)
        };
        Controls.Add(_webView);

        Load += async (_, _) => await InitWebViewAsync();
    }

    private void EnableDarkTitleBar()
    {
        try
        {
            int useDark = 1;
            if (DwmSetWindowAttribute(Handle, DWMWA_USE_IMMERSIVE_DARK_MODE, ref useDark, sizeof(int)) != 0)
            {
                DwmSetWindowAttribute(Handle, DWMWA_USE_IMMERSIVE_DARK_MODE_BEFORE_20H1, ref useDark, sizeof(int));
            }
        }
        catch
        {
            // ignore on older Windows builds
        }
    }

    private async Task InitWebViewAsync()
    {
        try
        {
            string userDataDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "FinalExamJudge",
                "WebView2");
            Directory.CreateDirectory(userDataDir);

            var env = await CoreWebView2Environment.CreateAsync(null, userDataDir);
            await _webView.EnsureCoreWebView2Async(env);

            var core = _webView.CoreWebView2;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = true;

            string staticDir = Path.Combine(_baseDir, "static");
            core.SetVirtualHostNameToFolderMapping(
                "judge.local",
                staticDir,
                CoreWebView2HostResourceAccessKind.Allow);

            core.WebMessageReceived += OnWebMessageReceived;
            _webView.Source = new Uri("https://judge.local/index.html");
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                $"WebView2 初始化失敗：{ex.Message}\n\n請確認系統已安裝 Microsoft Edge WebView2 Runtime。",
                "錯誤",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);
        }
    }

    private async void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        long id = 0;
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson);
            var root = doc.RootElement;
            if (root.TryGetProperty("id", out var idEl))
            {
                id = idEl.GetInt64();
            }

            string action = root.GetProperty("action").GetString() ?? "";
            JsonElement payload = root.TryGetProperty("payload", out var pEl) ? pEl.Clone() : default;

            object? result = await Task.Run<object?>(() => HandleAction(action, payload));
            string responseJson = JsonSerializer.Serialize(new { id, ok = true, data = result });
            _webView.CoreWebView2.PostWebMessageAsJson(responseJson);
        }
        catch (Exception ex)
        {
            string errJson = JsonSerializer.Serialize(new { id, ok = false, error = ex.Message });
            try
            {
                _webView.CoreWebView2?.PostWebMessageAsJson(errJson);
            }
            catch
            {
                // ignore if window already closed
            }
        }
    }

    private object? HandleAction(string action, JsonElement payload)
    {
        return action switch
        {
            "health" => _engine.GetHealth(),
            "problems" => new { problems = _engine.GetProblems() },
            "problem_detail" => _engine.GetProblemDetail(payload.GetProperty("id").GetString() ?? "")
                ?? throw new InvalidOperationException("找不到題目"),
            "submit" => _engine.Submit(
                payload.GetProperty("problem_id").GetString() ?? "",
                payload.TryGetProperty("language", out var l1) ? (l1.GetString() ?? "cpp_gpp") : "cpp_gpp",
                payload.TryGetProperty("code", out var c1) ? (c1.GetString() ?? "") : ""),
            "run" => _engine.RunCustom(
                payload.TryGetProperty("language", out var l2) ? (l2.GetString() ?? "cpp_gpp") : "cpp_gpp",
                payload.TryGetProperty("code", out var c2) ? (c2.GetString() ?? "") : "",
                payload.TryGetProperty("stdin", out var s2) ? (s2.GetString() ?? "") : ""),
            _ => throw new InvalidOperationException($"未知的動作: {action}")
        };
    }
}
