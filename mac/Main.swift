import Cocoa
import Foundation
import WebKit

private func resolveResourcesDir() -> String {
    let fm = FileManager.default
    if let res = Bundle.main.resourcePath,
       fm.fileExists(atPath: (res as NSString).appendingPathComponent("server.py")),
       fm.fileExists(atPath: (res as NSString).appendingPathComponent("problems.json")) {
        return res
    }
    let cwd = fm.currentDirectoryPath
    for candidate in [cwd, (cwd as NSString).deletingLastPathComponent] {
        if fm.fileExists(atPath: (candidate as NSString).appendingPathComponent("server.py")),
           fm.fileExists(atPath: (candidate as NSString).appendingPathComponent("problems.json")) {
            return candidate
        }
    }
    return Bundle.main.resourcePath ?? cwd
}

private func findPython3() -> String? {
    let fm = FileManager.default
    let candidates = [
        "/opt/homebrew/bin/python3",
        "/usr/local/bin/python3",
        "/Library/Frameworks/Python.framework/Versions/Current/bin/python3",
        "/usr/bin/python3"
    ]
    for path in candidates {
        if fm.isExecutableFile(atPath: path) {
            return path
        }
    }

    let proc = Process()
    proc.executableURL = URL(fileURLWithPath: "/usr/bin/env")
    proc.arguments = ["which", "python3"]
    let pipe = Pipe()
    proc.standardOutput = pipe
    proc.standardError = Pipe()
    do {
        try proc.run()
        proc.waitUntilExit()
        if proc.terminationStatus == 0 {
            let data = pipe.fileHandleForReading.readDataToEndOfFile()
            let out = String(data: data, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            if !out.isEmpty && fm.isExecutableFile(atPath: out) {
                return out
            }
        }
    } catch {
        return nil
    }
    return nil
}

private func startJudgeServer(resourcesDir: String, pythonPath: String) throws -> (Process, URL) {
    let proc = Process()
    proc.executableURL = URL(fileURLWithPath: pythonPath)
    proc.arguments = ["-u", "-X", "utf8", "server.py", "--port", "0", "--no-browser"]
    proc.currentDirectoryURL = URL(fileURLWithPath: resourcesDir)

    var env = ProcessInfo.processInfo.environment
    let basePath = env["PATH"] ?? "/usr/bin:/bin"
    env["PATH"] = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:\(basePath)"
    env["PYTHONIOENCODING"] = "utf-8"
    proc.environment = env

    let stdoutPipe = Pipe()
    let stderrPipe = Pipe()
    proc.standardOutput = stdoutPipe
    proc.standardError = stderrPipe

    let urlSemaphore = DispatchSemaphore(value: 0)
    let lock = NSLock()
    var buffer = ""
    var detectedURL: URL?
    var errLog = ""

    stdoutPipe.fileHandleForReading.readabilityHandler = { handle in
        let data = handle.availableData
        if data.isEmpty {
            handle.readabilityHandler = nil
            return
        }
        guard let chunk = String(data: data, encoding: .utf8) else { return }
        lock.lock()
        if detectedURL == nil {
            buffer += chunk
            for line in buffer.components(separatedBy: .newlines) {
                if let range = line.range(of: "http://127.0.0.1:") {
                    let urlStr = String(line[range.lowerBound...]).trimmingCharacters(in: .whitespacesAndNewlines)
                    if let parsed = URL(string: urlStr) {
                        detectedURL = parsed
                        urlSemaphore.signal()
                        break
                    }
                }
            }
        }
        lock.unlock()
    }

    stderrPipe.fileHandleForReading.readabilityHandler = { handle in
        let data = handle.availableData
        if data.isEmpty {
            handle.readabilityHandler = nil
            return
        }
        if let chunk = String(data: data, encoding: .utf8) {
            lock.lock()
            if errLog.count < 4096 {
                errLog += chunk
            }
            lock.unlock()
        }
    }

    try proc.run()

    let waitRes = urlSemaphore.wait(timeout: .now() + 12.0)
    if waitRes == .timedOut || detectedURL == nil {
        if proc.isRunning {
            proc.terminate()
        }
        lock.lock()
        let errCopy = errLog
        lock.unlock()
        throw NSError(
            domain: "FinalExamJudge",
            code: 1,
            userInfo: [NSLocalizedDescriptionKey: "本機評測伺服器啟動逾時。\n\(errCopy)"]
        )
    }

    return (proc, detectedURL!)
}

private func runSelfTest(resourcesDir: String) -> Int32 {
    guard let py = findPython3() else {
        fputs("python3 not found\n", stderr)
        return 1
    }
    do {
        let (proc, baseURL) = try startJudgeServer(resourcesDir: resourcesDir, pythonPath: py)
        defer {
            if proc.isRunning {
                proc.terminate()
                proc.waitUntilExit()
            }
        }

        let healthURL = baseURL.appendingPathComponent("api/health")
        let sem1 = DispatchSemaphore(value: 0)
        var healthOk = false
        URLSession.shared.dataTask(with: healthURL) { data, resp, _ in
            if let http = resp as? HTTPURLResponse, http.statusCode == 200,
               let d = data,
               let obj = try? JSONSerialization.jsonObject(with: d) as? [String: Any] {
                let count = obj["problem_count"] as? Int ?? 0
                let clangOk = obj["clang_available"] as? Bool ?? false
                print("Health: status=200 problem_count=\(count) clang_available=\(clangOk)")
                healthOk = (count == 20)
            }
            sem1.signal()
        }.resume()
        _ = sem1.wait(timeout: .now() + 10)
        if !healthOk {
            fputs("Health check failed\n", stderr)
            return 2
        }

        // Fetch P01 reference_code and submit
        let p01URL = baseURL.appendingPathComponent("api/problems/P01")
        let sem2 = DispatchSemaphore(value: 0)
        var refCode = ""
        URLSession.shared.dataTask(with: p01URL) { data, _, _ in
            if let d = data,
               let obj = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
               let code = obj["reference_code"] as? String {
                refCode = code
            }
            sem2.signal()
        }.resume()
        _ = sem2.wait(timeout: .now() + 10)
        if refCode.isEmpty {
            fputs("Failed to fetch P01\n", stderr)
            return 3
        }

        var submitReq = URLRequest(url: baseURL.appendingPathComponent("api/submit"))
        submitReq.httpMethod = "POST"
        submitReq.setValue("application/json", forHTTPHeaderField: "Content-Type")
        submitReq.httpBody = try JSONSerialization.data(withJSONObject: [
            "problem_id": "P01",
            "language": "cpp_clang",
            "code": refCode
        ])

        let sem3 = DispatchSemaphore(value: 0)
        var acOk = false
        URLSession.shared.dataTask(with: submitReq) { data, resp, _ in
            if let http = resp as? HTTPURLResponse, http.statusCode == 200,
               let d = data,
               let obj = try? JSONSerialization.jsonObject(with: d) as? [String: Any] {
                let verdict = obj["verdict"] as? String ?? ""
                let passed = obj["passed"] as? Int ?? 0
                let total = obj["total"] as? Int ?? 0
                print("P01 (cpp_clang) -> \(verdict) [\(passed)/\(total)]")
                acOk = (verdict == "AC" && passed == 5 && total == 5)
            }
            sem3.signal()
        }.resume()
        _ = sem3.wait(timeout: .now() + 20)
        return acOk ? 0 : 4
    } catch {
        fputs("Self-test error: \(error.localizedDescription)\n", stderr)
        return 5
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate {
    private let resourcesDir: String
    private var serverProcess: Process?
    private var window: NSWindow?
    private var webView: WKWebView?

    init(resourcesDir: String) {
        self.resourcesDir = resourcesDir
        super.init()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        setupMenus()

        guard let pythonPath = findPython3() else {
            showAlert(
                title: "找不到 Python 3",
                message: "執行本評測系統需要 Python 3。\n\n請先開啟「終端機」執行：\nxcode-select --install\n或安裝官方 Python 3 後再重新開啟。"
            )
            NSApp.terminate(nil)
            return
        }

        let startURL: URL
        do {
            let (proc, url) = try startJudgeServer(resourcesDir: resourcesDir, pythonPath: pythonPath)
            self.serverProcess = proc
            startURL = url.appendingPathComponent("index.html")
        } catch {
            showAlert(title: "啟動評測伺服器失敗", message: error.localizedDescription)
            NSApp.terminate(nil)
            return
        }

        let win = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1360, height: 860),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        win.title = "期末考題庫 Online Judge"
        win.minSize = NSSize(width: 980, height: 640)
        win.appearance = NSAppearance(named: .darkAqua)
        win.backgroundColor = NSColor(red: 0.031, green: 0.039, blue: 0.059, alpha: 1.0)
        win.center()
        win.delegate = self

        let config = WKWebViewConfiguration()
        config.preferences.setValue(true, forKey: "developerExtrasEnabled")
        let wv = WKWebView(frame: win.contentView?.bounds ?? .zero, configuration: config)
        wv.autoresizingMask = [.width, .height]
        wv.setValue(false, forKey: "drawsBackground")

        win.contentView?.addSubview(wv)
        wv.load(URLRequest(url: startURL))

        win.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)

        self.window = win
        self.webView = wv
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return true
    }

    func applicationWillTerminate(_ notification: Notification) {
        if let proc = serverProcess, proc.isRunning {
            proc.terminate()
        }
    }

    private func showAlert(title: String, message: String) {
        let alert = NSAlert()
        alert.alertStyle = .critical
        alert.messageText = title
        alert.informativeText = message
        alert.addButton(withTitle: "確定")
        alert.runModal()
    }

    private func setupMenus() {
        let mainMenu = NSMenu()

        let appMenuItem = NSMenuItem()
        mainMenu.addItem(appMenuItem)
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "結束期末考題庫 Online Judge", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appMenuItem.submenu = appMenu

        let editMenuItem = NSMenuItem()
        mainMenu.addItem(editMenuItem)
        let editMenu = NSMenu(title: "編輯")
        editMenu.addItem(withTitle: "還原", action: Selector(("undo:")), keyEquivalent: "z")
        editMenu.addItem(withTitle: "重做", action: Selector(("redo:")), keyEquivalent: "Z")
        editMenu.addItem(NSMenuItem.separator())
        editMenu.addItem(withTitle: "剪下", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        editMenu.addItem(withTitle: "拷貝", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        editMenu.addItem(withTitle: "貼上", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        editMenu.addItem(withTitle: "全選", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        editMenuItem.submenu = editMenu

        NSApp.mainMenu = mainMenu
    }
}

let resourcesDir = resolveResourcesDir()
if CommandLine.arguments.contains("--self-test") {
    exit(runSelfTest(resourcesDir: resourcesDir))
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = AppDelegate(resourcesDir: resourcesDir)
app.delegate = delegate
app.run()
