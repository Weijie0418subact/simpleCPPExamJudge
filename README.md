# 期末考題庫線上評測系統（Simple C++ Exam Judge）

![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS-blue?style=flat-square)
![Languages](https://img.shields.io/badge/Judge-C%2B%2B17%20(g%2B%2B%20%7C%20MSVC%20%7C%20Clang%2B%2B)%20%7C%20Python%203-22c55e?style=flat-square)
![Problems](https://img.shields.io/badge/Problems-20%20Questions%20(100%20Testcases)-0ea5e9?style=flat-square)
![Theme](https://img.shields.io/badge/Theme-Dark%20Mode-11151c?style=flat-square)

一套為 C++ 期末考複習打造的**離線單機版 Online Judge 桌面評測系統**。依據 20 份考場程式碼逆向還原完整題目敘述、輸入輸出規格與 100 組測資（每題 2 組範例 + 3 組隱藏測資），支援 **Windows 獨立執行檔（WebView2 免開連接埠）** 與 **macOS 版本（`.app` / `.command`）**。

---

## 介面預覽

### 1. 深色護眼三欄式工作區（左側編輯器、右側題目敘述、拖曳調整大小）
![主介面深色工作區](docs/screenshots/main-ui.png)

### 2. 即時編譯與逐筆測資評分（AC / WA / CE / RE / TLE）
![AC 評測結果](docs/screenshots/verdict-ac.png)

### 3. 標題列 `?` 常用 `#include` 函式庫速查視窗
![函式庫速查視窗](docs/screenshots/help-modal.png)

---

## 核心特色

- **深色護眼 IDE 介面**：低眩光黑灰配色與深色捲軸；Windows 版啟用原生深色標題列。
- **Visual Studio Dark+ 語法上色**：即時著色 `#include`、流程控制（`while`、`for`、`if`、`else`、`return`）、型別（`int`、`double`、`string`、`vector`、`map`）、函式／I/O（`cin`、`cout`、`sort`、`reverse`）與數字常數。
- **智慧成對符號補全**：輸入 `{`、`(`、`[`、`"`、`'` 自動補全並包夾選取文字；智慧 `Enter` 展開 `{}` 縮排；智慧 `Backspace` 同時刪除空配對。
- **自由拖曳調整版面**：題目列表、編輯器、題目敘述、評測結果面板皆可透過分隔線自由調整大小，並自動記憶於 `localStorage`。
- **多編譯器支援**：
  - **Windows**：`C++ (g++ C++17)`、`C++ (MSVC cl.exe)`、`Python 3`
  - **macOS**：`C++ (Clang++ C++17)`、`C++ (g++)`、`Python 3`
- **零連接埠衝突設計**：
  - Windows 版透過 WebView2 `postMessage` 直接呼叫本機 C# 評測核心，**不綁定 TCP Port**，徹底避開 `[WinError 10013]` 權限或防火牆問題。
  - macOS 版自動綁定系統配發的空閒 `127.0.0.1` 臨時埠，並可選用 `pywebview` 原生視窗開啟。

---

## 系統架構

```mermaid
flowchart LR
    UI["深色網頁前端 static/<br/>語法著色 / 自動補全 / 拖曳分欄"]
    WIN["Windows 桌面版<br/>FinalExamJudge.exe<br/>(WebView2 + JudgeEngine.cs)"]
    MAC["macOS 版<br/>FinalExamJudge.app / app_mac.py<br/>(WKWebView 或瀏覽器 + judge.py)"]
    DB["題庫資料<br/>problems.json (20題 × 5測資)"]
    CC["本機編譯與執行環境<br/>g++ / MSVC cl.exe / Clang++ / Python 3"]

    UI <-->|postMessage RPC| WIN
    UI <-->|Local HTTP| MAC
    WIN --> DB
    MAC --> DB
    WIN --> CC
    MAC --> CC
```

---

## 下載與安裝指南

請前往 [**GitHub Releases 最新版本頁面**](https://github.com/Weijie0418subact/simpleCPPExamJudge/releases/latest) 下載對應作業系統的壓縮檔（或從專案 [`releases/`](releases/) 目錄取得）：

- Windows x64：[`FinalExamJudge-Windows-x64.zip`](https://github.com/Weijie0418subact/simpleCPPExamJudge/releases/latest/download/FinalExamJudge-Windows-x64.zip)
- macOS：[`FinalExamJudge-macOS.zip`](https://github.com/Weijie0418subact/simpleCPPExamJudge/releases/latest/download/FinalExamJudge-macOS.zip)

### Windows x64 版

1. 下載 `FinalExamJudge-Windows-x64.zip` 並解壓縮（確保 `FinalExamJudge.exe`、`static/`、`problems.json` 在同一資料夾）。
2. **雙擊 `FinalExamJudge.exe`** 即可啟動！
3. **環境需求**：
   - Windows 10 / 11（內建 Microsoft Edge WebView2 Runtime）與 [.NET 10 Desktop Runtime](https://dotnet.microsoft.com/download/dotnet/10.0)
   - 至少一種編譯器：MSYS2 / MinGW-w64 (`g++`)、Visual Studio (`MSVC cl.exe`) 或 `Python 3`

### macOS 版（Universal：Apple Silicon & Intel）

1. 下載 `FinalExamJudge-macOS.zip` 並解壓縮（內含原生編譯的 `FinalExamJudge.app` 與深色 `WKWebView` 視窗）。
2. 若尚未安裝 C++ 編譯器，請先於終端機執行一次：
   ```bash
   xcode-select --install
   ```
3. **雙擊 `FinalExamJudge.app`** 即可啟動！
   - **若 macOS 顯示「無法打開應用程式」或「無法驗證開發者」**：
     因本程式未付費向 Apple 公證，第一次從網路下載解壓會帶有 macOS 隔離屬性（Gatekeeper）。請打開終端機切換到解壓資料夾執行：
     ```bash
     xattr -cr FinalExamJudge.app start_mac.command
     ```
     或到「**系統設定 → 隱私權與安全性**」最下方點擊「**仍要打開**」。
   - **備援啟動**：若想改用瀏覽器開啟，也可直接雙擊 `start_mac.command`。

### 從原始碼執行（跨平台）

```bash
git clone https://github.com/Weijie0418subact/simpleCPPExamJudge.git
cd simpleCPPExamJudge

# Windows / macOS / Linux 皆可啟動網頁伺服器（自動尋找可用連接埠）
python3 -X utf8 server.py

# 或在 macOS 啟動桌面版入口
python3 -X utf8 mac/app_mac.py
```

---

## 編譯器支援一覽

| 語言 / 編譯器 | Windows (`FinalExamJudge.exe`) | macOS (`FinalExamJudge.app`) | 編譯參數 |
| :--- | :---: | :---: | :--- |
| **g++ (MinGW / MSYS2 / GCC)** | ✅ | ✅ | `-std=c++17 -O2`（Windows 附加 UTF-8 參數） |
| **MSVC (`cl.exe`)** | ✅ | — | `/nologo /EHsc /O2 /std:c++17 /utf-8` |
| **Clang++ (Xcode / LLVM)** | ✅（若已安裝） | ✅ | `-std=c++17 -O2` |
| **Python 3** | ✅ | ✅ | `python -X utf8` |

---

## 20 題題庫總覽

完整題目敘述、輸入／輸出說明、範例測資與參考解答請參閱 [`PROBLEMS.md`](PROBLEMS.md)。

| 題號 | 題目名稱 | 難度 | 標籤 |
| :--- | :--- | :--- | :--- |
| P01 | [最大奇因數](PROBLEMS.md#p01-最大奇因數) | 基礎 | 數學、迴圈、EOF多筆測資 |
| P02 | [整數最高位數字](PROBLEMS.md#p02-整數最高位數字) | 基礎 | 字串、EOF多筆測資 |
| P03 | [整數反轉](PROBLEMS.md#p03-整數反轉) | 基礎 | 字串、模擬、EOF多筆測資 |
| P04 | [連乘積計算](PROBLEMS.md#p04-連乘積計算) | 基礎 | 迴圈、哨兵值、數學 |
| P05 | [字串轉大寫](PROBLEMS.md#p05-字串轉大寫) | 基礎 | 字串、getline、字元處理 |
| P06 | [移除 HTML 尖括號標籤](PROBLEMS.md#p06-移除-html-尖括號標籤) | 中等 | 字串、狀態模擬、getline |
| P07 | [擷取 Email 帳號](PROBLEMS.md#p07-擷取-email-帳號) | 基礎 | 字串、EOF多筆測資 |
| P08 | [三個字串排序](PROBLEMS.md#p08-三個字串排序) | 基礎 | 字串、排序、vector |
| P09 | [學生成績格式化輸出](PROBLEMS.md#p09-學生成績格式化輸出) | 基礎 | 格式化輸出、EOF多筆測資 |
| P10 | [正方形面積比較](PROBLEMS.md#p10-正方形面積比較) | 基礎 | 條件判斷、格式化輸出、EOF多筆測資 |
| P11 | [隨機擲骰子統計](PROBLEMS.md#p11-隨機擲骰子統計) | 基礎 | 亂數、陣列計數、EOF多筆測資 |
| P12 | [字元種類統計](PROBLEMS.md#p12-字元種類統計) | 基礎 | 字元判斷、計數、EOF |
| P13 | [無窮級數求和](PROBLEMS.md#p13-無窮級數求和) | 中等 | 數學、浮點數、格式化輸出 |
| P14 | [十六進位乘法表](PROBLEMS.md#p14-十六進位乘法表) | 中等 | 巢狀迴圈、進位轉換、格式化輸出 |
| P15 | [正多邊形邊數列舉](PROBLEMS.md#p15-正多邊形邊數列舉) | 基礎 | 因數、迴圈、格式化輸出 |
| P16 | [撲克牌牌型判斷](PROBLEMS.md#p16-撲克牌牌型判斷) | 中等 | map、字串、條件判斷 |
| P17 | [變數賦值與平方計算](PROBLEMS.md#p17-變數賦值與平方計算) | 基礎 | 字元、輸入解析、數學 |
| P18 | [百數最大與最小值](PROBLEMS.md#p18-百數最大與最小值) | 基礎 | 迴圈、極值、EOF多筆測資 |
| P19 | [字串相鄰字元配對](PROBLEMS.md#p19-字串相鄰字元配對) | 基礎 | 字串、滑動視窗、EOF多筆測資 |
| P20 | [回文判斷](PROBLEMS.md#p20-回文判斷) | 基礎 | 字串、reverse、EOF多筆測資 |

---

## 快捷鍵與實用功能

| 操作 | 功能說明 |
| :--- | :--- |
| `Ctrl + Enter`（macOS `Cmd + Enter`） | 立即提交評測目前程式碼 |
| `Tab` | 插入 2 格縮排 |
| 輸入 `{` `(` `[` `"` `'` | 自動補全成對符號（若有選取文字則自動包夾） |
| 點擊右上角 **`?`** 按鈕 | 開啟「20 題常用 `#include` 函式庫速查」可複製視窗 |
| 「自訂測試」按鈕 | 展開自由輸入測資 (`stdin`) 與執行輸出視窗 |
