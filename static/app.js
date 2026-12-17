const TEMPLATES = {
  cpp: `#include<iostream>
#include<ciso646>
using namespace std;
int main(){
  int a,b;
  while(cin>>a>>b){
    cout<<a+b<<endl;
  }
  return 0;
}
`,
  python: `import sys

def solve():
    data = sys.stdin.read()
    # TODO: write your solution here

if __name__ == "__main__":
    solve()
`
};

const INCLUDED_HEADERS = [
  {
    header: "#include<iostream>",
    purpose: "標準輸入與輸出串流（提供 cin、cout、endl，以及 hex、uppercase 等格式旗標）。",
    problems: "P01 ～ P20（全部 20 題皆有使用）"
  },
  {
    header: "#include<ciso646>",
    purpose: "定義邏輯運算子的英文替代關鍵字（and、or、not 等），常見於考場預設程式碼範本。",
    problems: "P01 ～ P08、P11、P13、P14、P16 ～ P20"
  },
  {
    header: "#include<string>",
    purpose: "字串類別與字串處理函式（提供 string、getline()、size()、length()、erase() 等）。",
    problems: "P03、P05、P06、P07、P16、P19、P20"
  },
  {
    header: "#include<algorithm>",
    purpose: "常用演算法函式庫（提供 sort()、reverse()、max()、min() 等）。",
    problems: "P03、P08、P16、P20"
  },
  {
    header: "#include<cmath>",
    purpose: "常用數學函式庫（提供 abs()、pow()、sqrt()、ceil()、floor() 等）。",
    problems: "P02、P18"
  },
  {
    header: "#include<vector>",
    purpose: "動態大小陣列容器（提供 vector<T>、begin()、end()、push_back() 等）。",
    problems: "P08"
  },
  {
    header: "#include<cstdlib>",
    purpose: "C 標準工具與偽亂數函式庫（本題庫用於 srand() 與 rand()）。",
    problems: "P11"
  },
  {
    header: "#include<iomanip>",
    purpose: "輸入輸出格式控制子（本題庫用於 fixed 與 setprecision(4) 控制小數位數）。",
    problems: "P13"
  },
  {
    header: "#include<map>",
    purpose: "關聯式鍵值對容器（本題庫用於 map<char, int> 統計撲克牌點數次數）。",
    problems: "P16"
  }
];

const VERDICT_LABEL = {
  AC: "AC (通過)",
  WA: "WA (答案錯誤)",
  CE: "CE (編譯錯誤)",
  RE: "RE (執行期錯誤)",
  TLE: "TLE (超過時間限制)"
};

const STORAGE_STATUS_KEY = "final_exam_oj_status_v1";
const STORAGE_CODE_KEY = "final_exam_oj_code_v2";
const STORAGE_LAYOUT_KEY = "final_exam_oj_layout_v1";
const STORAGE_SETTINGS_KEY = "final_exam_oj_settings_v2";

const THEME_PRESETS = {
  aurora: {
    name: "沉穩極光",
    scheme: "dark",
    accent: "#06b6d4",
    accent2: "#10b981",
    bg: "#0c0e12",
    panel: "#13161c",
    panel2: "#1a1e26",
    editorBg: "#0f1217",
    text: "#e5e9f0",
    muted: "#8e96a4"
  },
  mint: {
    name: "海洋薄荷",
    scheme: "dark",
    accent: "#14b8a6",
    accent2: "#38bdf8",
    bg: "#07181c",
    panel: "#0d242a",
    panel2: "#13323a",
    editorBg: "#091d22",
    text: "#e6fffb",
    muted: "#8bb5bd"
  },
  sunset: {
    name: "活力日落",
    scheme: "dark",
    accent: "#f97316",
    accent2: "#ec4899",
    bg: "#18101c",
    panel: "#231729",
    panel2: "#2f2038",
    editorBg: "#1b1220",
    text: "#fff1f2",
    muted: "#bda3b8"
  },
  neon: {
    name: "午夜霓虹",
    scheme: "dark",
    accent: "#8b5cf6",
    accent2: "#06b6d4",
    bg: "#090915",
    panel: "#121226",
    panel2: "#1b1b36",
    editorBg: "#0d0d1c",
    text: "#eef2ff",
    muted: "#98a2c8"
  },
  light: {
    name: "柔和日間",
    scheme: "light",
    accent: "#0284c7",
    accent2: "#10b981",
    bg: "#f1f5f9",
    panel: "#ffffff",
    panel2: "#e2e8f0",
    editorBg: "#f8fafc",
    text: "#0f172a",
    muted: "#475569"
  }
};

const DEFAULT_SETTINGS = {
  preset: "aurora",
  accent: THEME_PRESETS.aurora.accent,
  accent2: THEME_PRESETS.aurora.accent2,
  bg: THEME_PRESETS.aurora.bg,
  panel: THEME_PRESETS.aurora.panel,
  editorBg: THEME_PRESETS.aurora.editorBg,
  text: THEME_PRESETS.aurora.text,
  fontSize: 14,
  autoBrace: true,
  matchBrace: true
};

let problems = [];
let currentProblem = null;
let selectedUnit = "";
let filterMode = "all";
let searchQuery = "";
let statusMap = loadJsonStorage(STORAGE_STATUS_KEY, {});
let codeStore = loadJsonStorage(STORAGE_CODE_KEY, {});
let settingsStore = loadJsonStorage(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS);
let layoutStore = loadJsonStorage(STORAGE_LAYOUT_KEY, {
  sidebarWidth: 250,
  editorPct: 52,
  verdictHeight: 180
});
let toolchainInfo = {};

// WebView2 postMessage RPC bridge
const isWebView2 = Boolean(window.chrome && window.chrome.webview);
let rpcSeq = 1;
const pendingRpc = new Map();

if (isWebView2) {
  window.chrome.webview.addEventListener("message", (event) => {
    const msg = event.data;
    if (!msg || typeof msg.id === "undefined") return;
    const entry = pendingRpc.get(msg.id);
    if (!entry) return;
    pendingRpc.delete(msg.id);
    if (msg.ok) {
      entry.resolve(msg.data);
    } else {
      entry.reject(new Error(msg.error || "桌面評測核心執行錯誤"));
    }
  });
}

function callWebView(action, payload = {}) {
  return new Promise((resolve, reject) => {
    const id = rpcSeq++;
    pendingRpc.set(id, { resolve, reject });
    window.chrome.webview.postMessage({ id, action, payload });
  });
}

async function apiRequest(action, payload = {}) {
  if (isWebView2) {
    return await callWebView(action, payload);
  }

  let url = "";
  let opts = { method: "GET" };
  if (action === "health") {
    url = "/api/health";
  } else if (action === "problems") {
    url = "/api/problems";
  } else if (action === "problem_detail") {
    url = `/api/problems/${encodeURIComponent(payload.id)}`;
  } else if (action === "submit") {
    url = "/api/submit";
    opts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    };
  } else if (action === "run") {
    url = "/api/run";
    opts = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    };
  } else {
    throw new Error(`Unknown action: ${action}`);
  }

  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

const el = {
  sidebar: document.getElementById("sidebar"),
  workspace: document.getElementById("workspace"),
  editorPane: document.getElementById("editor-pane"),
  problemPane: document.getElementById("problem-pane"),
  splitterSidebar: document.getElementById("splitter-sidebar"),
  splitterWorkspace: document.getElementById("splitter-workspace"),
  splitterVerdict: document.getElementById("splitter-verdict"),
  headerSubtitle: document.getElementById("header-subtitle"),
  unitSelect: document.getElementById("unit-select"),
  settingsBtn: document.getElementById("settings-btn"),
  settingsModal: document.getElementById("settings-modal"),
  closeSettingsBtn: document.getElementById("close-settings-btn"),
  resetSettingsBtn: document.getElementById("reset-settings-btn"),
  themePresets: document.getElementById("theme-presets"),
  setAccent: document.getElementById("set-accent"),
  setAccent2: document.getElementById("set-accent2"),
  setBg: document.getElementById("set-bg"),
  setPanel: document.getElementById("set-panel"),
  setEditorBg: document.getElementById("set-editor-bg"),
  setText: document.getElementById("set-text"),
  setFontSize: document.getElementById("set-font-size"),
  setFontSizeVal: document.getElementById("set-font-size-val"),
  setAutoBrace: document.getElementById("set-auto-brace"),
  setMatchBrace: document.getElementById("set-match-brace"),
  helpBtn: document.getElementById("help-btn"),
  helpModal: document.getElementById("help-modal"),
  closeHelpBtn: document.getElementById("close-help-btn"),
  copyAllHeadersBtn: document.getElementById("copy-all-headers-btn"),
  headersList: document.getElementById("headers-list"),
  progressText: document.getElementById("progress-text"),
  progressFill: document.getElementById("progress-fill"),
  searchInput: document.getElementById("search-input"),
  problemList: document.getElementById("problem-list"),
  probId: document.getElementById("prob-id"),
  probTitle: document.getElementById("prob-title"),
  probDiff: document.getElementById("prob-diff"),
  probSource: document.getElementById("prob-source"),
  probLimit: document.getElementById("prob-limit"),
  probTcCount: document.getElementById("prob-tc-count"),
  probTags: document.getElementById("prob-tags"),
  probStatement: document.getElementById("prob-statement"),
  probInputSpec: document.getElementById("prob-input-spec"),
  probOutputSpec: document.getElementById("prob-output-spec"),
  probNoteWrap: document.getElementById("prob-note-wrap"),
  probNote: document.getElementById("prob-note"),
  samplesContainer: document.getElementById("samples-container"),
  refDetails: document.getElementById("ref-details"),
  refCode: document.getElementById("ref-code"),
  copyRefBtn: document.getElementById("copy-ref-btn"),
  loadRefBtn: document.getElementById("load-ref-btn"),
  langSelect: document.getElementById("lang-select"),
  templateBtn: document.getElementById("template-btn"),
  clearBtn: document.getElementById("clear-btn"),
  customToggleBtn: document.getElementById("custom-toggle-btn"),
  submitBtn: document.getElementById("submit-btn"),
  codeEditor: document.getElementById("code-editor"),
  codeHighlight: document.getElementById("code-highlight"),
  lineNumbers: document.getElementById("line-numbers"),
  customPanel: document.getElementById("custom-panel"),
  customStdin: document.getElementById("custom-stdin"),
  customOutput: document.getElementById("custom-output"),
  customStatus: document.getElementById("custom-status"),
  fillSampleBtn: document.getElementById("fill-sample-btn"),
  runCustomBtn: document.getElementById("run-custom-btn"),
  verdictPanel: document.getElementById("verdict-panel")
};

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota issues
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ============================================================
// Syntax Highlighting (MSVC Dark+ colors for C++ & Python)
// ============================================================
const CPP_CONTROL = new Set([
  "if", "else", "for", "while", "do", "switch", "case", "default",
  "break", "continue", "return", "goto", "try", "catch", "throw"
]);

const CPP_KEYWORDS = new Set([
  "int", "long", "short", "char", "bool", "void", "float", "double",
  "unsigned", "signed", "const", "constexpr", "static", "inline", "extern",
  "auto", "struct", "class", "enum", "union", "typedef", "typename",
  "template", "using", "namespace", "public", "private", "protected",
  "virtual", "override", "final", "new", "delete", "this", "true", "false",
  "nullptr", "NULL", "sizeof", "and", "or", "not", "xor", "bitand", "bitor",
  "compl", "and_eq", "or_eq", "not_eq", "xor_eq"
]);

const CPP_TYPES = new Set([
  "std", "string", "wstring", "vector", "map", "unordered_map", "set",
  "unordered_set", "pair", "tuple", "queue", "stack", "deque", "list",
  "array", "size_t", "uint64_t", "int64_t", "uint32_t", "int32_t",
  "ifstream", "ofstream", "stringstream", "istringstream", "ostringstream"
]);

const CPP_FUNCS = new Set([
  "main", "cin", "cout", "cerr", "endl", "getline", "sort", "reverse",
  "max", "min", "swap", "abs", "pow", "sqrt", "ceil", "floor", "round",
  "toupper", "tolower", "isdigit", "isalpha", "isupper", "islower",
  "srand", "rand", "fixed", "setprecision", "setw", "setfill",
  "uppercase", "nouppercase", "hex", "dec", "oct", "printf", "scanf",
  "push_back", "pop_back", "size", "length", "empty", "clear", "erase",
  "substr", "find", "begin", "end", "insert", "count"
]);

const PY_CONTROL = new Set([
  "if", "elif", "else", "for", "while", "break", "continue", "return",
  "yield", "try", "except", "finally", "raise", "with", "as", "pass",
  "import", "from"
]);

const PY_KEYWORDS = new Set([
  "def", "class", "lambda", "in", "is", "and", "or", "not",
  "True", "False", "None", "global", "nonlocal", "assert", "del", "async", "await"
]);

const PY_FUNCS = new Set([
  "print", "input", "int", "float", "str", "bool", "list", "dict", "set",
  "tuple", "len", "range", "enumerate", "zip", "map", "filter", "sorted",
  "reversed", "min", "max", "sum", "abs", "round", "ord", "chr", "open"
]);

function span(cls, text) {
  return `<span class="${cls}">${escapeHtml(text)}</span>`;
}

function highlightCpp(code, matchedBraces = null) {
  let out = "";
  let i = 0;
  const n = code.length;

  while (i < n) {
    const ch = code[i];

    // Line comment
    if (ch === "/" && code[i + 1] === "/") {
      let j = code.indexOf("\n", i);
      if (j === -1) j = n;
      out += span("tok-comment", code.slice(i, j));
      i = j;
      continue;
    }

    // Block comment
    if (ch === "/" && code[i + 1] === "*") {
      let j = code.indexOf("*/", i + 2);
      j = j === -1 ? n : j + 2;
      out += span("tok-comment", code.slice(i, j));
      i = j;
      continue;
    }

    // Preprocessor directive (#include, #define, etc.)
    if (ch === "#") {
      const lineStart = code.lastIndexOf("\n", i - 1) + 1;
      if (/^[ \t]*$/.test(code.slice(lineStart, i))) {
        const rest = code.slice(i);
        const mDir = rest.match(/^#[ \t]*[A-Za-z_]\w*/);
        if (mDir) {
          out += span("tok-preproc", mDir[0]);
          i += mDir[0].length;
          // If #include, highlight <header> or "header" on the same line
          if (/^#[ \t]*include\b/.test(mDir[0])) {
            const lineEnd = code.indexOf("\n", i);
            const end = lineEnd === -1 ? n : lineEnd;
            const tail = code.slice(i, end);
            const mHdr = tail.match(/^([ \t]*)(<[^>]*>|"[^"]*")/);
            if (mHdr) {
              out += escapeHtml(mHdr[1]) + span("tok-header", mHdr[2]);
              i += mHdr[0].length;
            }
          }
          continue;
        }
      }
    }

    // String literal
    if (ch === '"') {
      let j = i + 1;
      while (j < n && code[j] !== "\n") {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === '"') {
          j++;
          break;
        }
        j++;
      }
      out += span("tok-string", code.slice(i, j));
      i = j;
      continue;
    }

    // Char literal
    if (ch === "'") {
      let j = i + 1;
      while (j < n && code[j] !== "\n") {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === "'") {
          j++;
          break;
        }
        j++;
      }
      out += span("tok-string", code.slice(i, j));
      i = j;
      continue;
    }

    // Number literal
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(code[i - 1]))) {
      const mNum = code.slice(i).match(/^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[uUlLfF]*)/);
      if (mNum) {
        out += span("tok-number", mNum[0]);
        i += mNum[0].length;
        continue;
      }
    }

    // Identifier / keyword
    if (/[A-Za-z_]/.test(ch)) {
      const mId = code.slice(i).match(/^[A-Za-z_]\w*/);
      const word = mId[0];
      const nextIdx = i + word.length;
      if (CPP_CONTROL.has(word)) {
        out += span("tok-control", word);
      } else if (CPP_KEYWORDS.has(word)) {
        out += span("tok-keyword", word);
      } else if (CPP_TYPES.has(word)) {
        out += span("tok-type", word);
      } else if (CPP_FUNCS.has(word) || /^\s*\(/.test(code.slice(nextIdx, nextIdx + 12))) {
        out += span("tok-func", word);
      } else {
        out += escapeHtml(word);
      }
      i = nextIdx;
      continue;
    }

    if (matchedBraces && matchedBraces.has(i)) {
      out += span("tok-brace-match", ch);
    } else {
      out += escapeHtml(ch);
    }
    i++;
  }
  return out;
}

function highlightPython(code, matchedBraces = null) {
  let out = "";
  let i = 0;
  const n = code.length;

  while (i < n) {
    const ch = code[i];

    if (ch === "#") {
      let j = code.indexOf("\n", i);
      if (j === -1) j = n;
      out += span("tok-comment", code.slice(i, j));
      i = j;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const triple = code.slice(i, i + 3);
      if (triple === '"""' || triple === "'''") {
        let j = code.indexOf(triple, i + 3);
        j = j === -1 ? n : j + 3;
        out += span("tok-string", code.slice(i, j));
        i = j;
        continue;
      }
      let j = i + 1;
      while (j < n && code[j] !== "\n") {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      out += span("tok-string", code.slice(i, j));
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(code[i - 1]))) {
      const mNum = code.slice(i).match(/^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/);
      if (mNum) {
        out += span("tok-number", mNum[0]);
        i += mNum[0].length;
        continue;
      }
    }

    if (/[A-Za-z_]/.test(ch)) {
      const mId = code.slice(i).match(/^[A-Za-z_]\w*/);
      const word = mId[0];
      const nextIdx = i + word.length;
      if (PY_CONTROL.has(word)) {
        out += span("tok-control", word);
      } else if (PY_KEYWORDS.has(word)) {
        out += span("tok-keyword", word);
      } else if (PY_FUNCS.has(word) || /^\s*\(/.test(code.slice(nextIdx, nextIdx + 12))) {
        out += span("tok-func", word);
      } else {
        out += escapeHtml(word);
      }
      i = nextIdx;
      continue;
    }

    if (matchedBraces && matchedBraces.has(i)) {
      out += span("tok-brace-match", ch);
    } else {
      out += escapeHtml(ch);
    }
    i++;
  }
  return out;
}

function findMatchingBraces(code, caretPos) {
  const matched = new Set();
  if (!settingsStore.matchBrace || !code) return matched;
  const pairs = { "{": "}", "(": ")", "[": "]" };
  const revPairs = { "}": "{", ")": "(", "]": "[" };

  let idx = -1;
  if (caretPos < code.length && (pairs[code[caretPos]] || revPairs[code[caretPos]])) {
    idx = caretPos;
  } else if (caretPos > 0 && (pairs[code[caretPos - 1]] || revPairs[code[caretPos - 1]])) {
    idx = caretPos - 1;
  }
  if (idx === -1) return matched;

  const ch = code[idx];
  if (pairs[ch]) {
    const target = pairs[ch];
    let depth = 0;
    for (let i = idx; i < code.length; i++) {
      if (code[i] === ch) depth++;
      else if (code[i] === target) {
        depth--;
        if (depth === 0) {
          matched.add(idx);
          matched.add(i);
          break;
        }
      }
    }
  } else if (revPairs[ch]) {
    const target = revPairs[ch];
    let depth = 0;
    for (let i = idx; i >= 0; i--) {
      if (code[i] === ch) depth++;
      else if (code[i] === target) {
        depth--;
        if (depth === 0) {
          matched.add(idx);
          matched.add(i);
          break;
        }
      }
    }
  }
  return matched;
}

function updateEditorVisuals() {
  const code = el.codeEditor.value;
  const lines = code.split("\n").length;
  let buf = "";
  for (let i = 1; i <= lines; i++) {
    buf += i + (i < lines ? "\n" : "");
  }
  el.lineNumbers.textContent = buf;

  const matched = findMatchingBraces(code, el.codeEditor.selectionStart);
  const isPy = el.langSelect.value === "python";
  const highlighted = isPy ? highlightPython(code, matched) : highlightCpp(code, matched);
  el.codeHighlight.innerHTML = highlighted + (code.endsWith("\n") ? " " : "");
  syncEditorScroll();
}

function syncEditorScroll() {
  el.lineNumbers.scrollTop = el.codeEditor.scrollTop;
  el.codeHighlight.scrollTop = el.codeEditor.scrollTop;
  el.codeHighlight.scrollLeft = el.codeEditor.scrollLeft;
}

function langGroup(lang) {
  return lang === "python" ? "python" : "cpp";
}

function codeStorageKey(pid, lang) {
  return `${pid}::${langGroup(lang)}`;
}

function saveCurrentDraft() {
  if (!currentProblem) return;
  const key = codeStorageKey(currentProblem.id, el.langSelect.value);
  codeStore[key] = el.codeEditor.value;
  saveJsonStorage(STORAGE_CODE_KEY, codeStore);
}

function loadDraftForCurrent() {
  if (!currentProblem) return;
  const grp = langGroup(el.langSelect.value);
  const key = codeStorageKey(currentProblem.id, el.langSelect.value);
  const saved = codeStore[key];
  el.codeEditor.value = saved !== undefined ? saved : TEMPLATES[grp];
  updateEditorVisuals();
}

// ============================================================
// Auto-Close Pairs & Smart Indentation
// ============================================================
const OPEN_TO_CLOSE = {
  "{": "}",
  "(": ")",
  "[": "]",
  '"': '"',
  "'": "'"
};
const CLOSE_CHARS = new Set(["}", ")", "]", '"', "'"]);

function replaceEditorRange(start, end, insertText, caretStart, caretEnd = caretStart) {
  const val = el.codeEditor.value;
  el.codeEditor.value = val.slice(0, start) + insertText + val.slice(end);
  el.codeEditor.selectionStart = caretStart;
  el.codeEditor.selectionEnd = caretEnd;
  updateEditorVisuals();
  saveCurrentDraft();
}

function handleEditorKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    submitSolution();
    return;
  }

  if (e.ctrlKey || e.metaKey || e.altKey) {
    return;
  }

  const start = el.codeEditor.selectionStart;
  const end = el.codeEditor.selectionEnd;
  const val = el.codeEditor.value;

  if (e.key === "Tab") {
    e.preventDefault();
    replaceEditorRange(start, end, "  ", start + 2);
    return;
  }

  // Skip over closing bracket/quote if already right in front of caret
  if (start === end && CLOSE_CHARS.has(e.key) && val[start] === e.key) {
    e.preventDefault();
    el.codeEditor.selectionStart = el.codeEditor.selectionEnd = start + 1;
    return;
  }

  // Auto-close pairs ({}, (), [], "", '')
  if (Object.prototype.hasOwnProperty.call(OPEN_TO_CLOSE, e.key)) {
    const closeChar = OPEN_TO_CLOSE[e.key];
    e.preventDefault();
    if (start !== end) {
      const selected = val.slice(start, end);
      replaceEditorRange(start, end, e.key + selected + closeChar, start + 1, end + 1);
    } else {
      replaceEditorRange(start, end, e.key + closeChar, start + 1);
    }
    return;
  }

  // Smart Backspace inside empty pair
  if (e.key === "Backspace" && start === end && start > 0) {
    const prev = val[start - 1];
    const next = val[start];
    if (OPEN_TO_CLOSE[prev] === next) {
      e.preventDefault();
      replaceEditorRange(start - 1, start + 1, "", start - 1);
      return;
    }
  }

  // Smart Enter: auto-indent and expand {|}
  if (e.key === "Enter") {
    e.preventDefault();
    const lineStart = val.lastIndexOf("\n", start - 1) + 1;
    const indentMatch = val.slice(lineStart, start).match(/^[ \t]*/);
    const baseIndent = indentMatch ? indentMatch[0] : "";

    if (start === end && val[start - 1] === "{" && val[start] === "}") {
      const innerIndent = baseIndent + "  ";
      const text = `\n${innerIndent}\n${baseIndent}`;
      replaceEditorRange(start, end, text, start + 1 + innerIndent.length);
    } else if (start === end && settingsStore.autoBrace && val[start - 1] === "{") {
      const innerIndent = baseIndent + "  ";
      const text = `\n${innerIndent}\n${baseIndent}}`;
      replaceEditorRange(start, end, text, start + 1 + innerIndent.length);
    } else {
      const extra = val[start - 1] === "{" ? "  " : "";
      const text = `\n${baseIndent}${extra}`;
      replaceEditorRange(start, end, text, start + text.length);
    }
  }
}

// ============================================================
// Resizable Splitters (Sidebar, Editor/Problem, Verdict)
// ============================================================
function applySavedLayout() {
  if (layoutStore.sidebarWidth) {
    el.sidebar.style.width = `${layoutStore.sidebarWidth}px`;
  }
  if (layoutStore.editorPct) {
    el.editorPane.style.flexBasis = `${layoutStore.editorPct}%`;
  }
  if (layoutStore.verdictHeight) {
    el.verdictPanel.style.flexBasis = `${layoutStore.verdictHeight}px`;
  }
}

function initSplitters() {
  applySavedLayout();

  el.splitterSidebar.addEventListener("mousedown", (e) => {
    e.preventDefault();
    el.splitterSidebar.classList.add("dragging");
    document.body.classList.add("resizing-col");

    const onMove = (ev) => {
      const w = Math.max(170, Math.min(460, ev.clientX));
      el.sidebar.style.width = `${w}px`;
      layoutStore.sidebarWidth = Math.round(w);
    };
    const onUp = () => {
      el.splitterSidebar.classList.remove("dragging");
      document.body.classList.remove("resizing-col");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      saveJsonStorage(STORAGE_LAYOUT_KEY, layoutStore);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  });

  el.splitterWorkspace.addEventListener("mousedown", (e) => {
    e.preventDefault();
    el.splitterWorkspace.classList.add("dragging");
    document.body.classList.add("resizing-col");

    const onMove = (ev) => {
      const rect = el.workspace.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(25, Math.min(78, pct));
      el.editorPane.style.flexBasis = `${clamped.toFixed(2)}%`;
      layoutStore.editorPct = Number(clamped.toFixed(2));
    };
    const onUp = () => {
      el.splitterWorkspace.classList.remove("dragging");
      document.body.classList.remove("resizing-col");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      saveJsonStorage(STORAGE_LAYOUT_KEY, layoutStore);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  });

  el.splitterVerdict.addEventListener("mousedown", (e) => {
    e.preventDefault();
    el.splitterVerdict.classList.add("dragging");
    document.body.classList.add("resizing-row");

    const onMove = (ev) => {
      const rect = el.editorPane.getBoundingClientRect();
      const maxH = Math.max(140, rect.height * 0.68);
      const h = Math.max(90, Math.min(maxH, rect.bottom - ev.clientY - 12));
      el.verdictPanel.style.flexBasis = `${Math.round(h)}px`;
      layoutStore.verdictHeight = Math.round(h);
    };
    const onUp = () => {
      el.splitterVerdict.classList.remove("dragging");
      document.body.classList.remove("resizing-row");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      saveJsonStorage(STORAGE_LAYOUT_KEY, layoutStore);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  });
}

// ============================================================
// Help Modal (#include Reference)
// ============================================================
function renderHeadersModal() {
  el.headersList.innerHTML = "";
  INCLUDED_HEADERS.forEach((item) => {
    const card = document.createElement("div");
    card.className = "header-item";
    card.innerHTML = `
      <div class="header-item-top">
        <code class="header-code">${highlightCpp(item.header)}</code>
        <button class="btn btn-ghost btn-xs copy-hdr-btn" type="button">複製</button>
      </div>
      <div class="header-desc">${escapeHtml(item.purpose)}</div>
      <div class="header-probs">使用題目：${escapeHtml(item.problems)}</div>
    `;
    card.querySelector(".copy-hdr-btn").addEventListener("click", (e) => {
      copyText(item.header, e.target);
    });
    el.headersList.appendChild(card);
  });
}

function openHelpModal() {
  renderHeadersModal();
  el.helpModal.style.display = "flex";
}

function closeHelpModal() {
  el.helpModal.style.display = "none";
}

// ============================================================
// Problems, Judge & Custom Run
// ============================================================
function applySettings() {
  const root = document.documentElement;
  const preset = THEME_PRESETS[settingsStore.preset] || THEME_PRESETS.aurora;
  root.style.setProperty("color-scheme", preset.scheme || "dark");
  root.style.setProperty("--accent", settingsStore.accent || DEFAULT_SETTINGS.accent);
  root.style.setProperty("--accent-2", settingsStore.accent2 || DEFAULT_SETTINGS.accent2);
  root.style.setProperty("--bg", settingsStore.bg || DEFAULT_SETTINGS.bg);
  root.style.setProperty("--panel", settingsStore.panel || DEFAULT_SETTINGS.panel);
  root.style.setProperty("--panel-2", preset.panel2 || settingsStore.panel || DEFAULT_SETTINGS.panel);
  root.style.setProperty("--editor-bg", settingsStore.editorBg || DEFAULT_SETTINGS.editorBg);
  root.style.setProperty("--text", settingsStore.text || DEFAULT_SETTINGS.text);
  root.style.setProperty("--muted", preset.muted || "#93a7c4");
  root.style.setProperty("--editor-font-size", `${settingsStore.fontSize || 14}px`);

  if (el.setAccent) el.setAccent.value = settingsStore.accent || DEFAULT_SETTINGS.accent;
  if (el.setAccent2) el.setAccent2.value = settingsStore.accent2 || DEFAULT_SETTINGS.accent2;
  if (el.setBg) el.setBg.value = settingsStore.bg || DEFAULT_SETTINGS.bg;
  if (el.setPanel) el.setPanel.value = settingsStore.panel || DEFAULT_SETTINGS.panel;
  if (el.setEditorBg) el.setEditorBg.value = settingsStore.editorBg || DEFAULT_SETTINGS.editorBg;
  if (el.setText) el.setText.value = settingsStore.text || DEFAULT_SETTINGS.text;
  if (el.setFontSize) el.setFontSize.value = String(settingsStore.fontSize || 14);
  if (el.setFontSizeVal) el.setFontSizeVal.textContent = `${settingsStore.fontSize || 14}px`;
  if (el.setAutoBrace) el.setAutoBrace.checked = Boolean(settingsStore.autoBrace);
  if (el.setMatchBrace) el.setMatchBrace.checked = Boolean(settingsStore.matchBrace);

  if (el.themePresets) {
    el.themePresets.querySelectorAll(".preset-chip").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === settingsStore.preset);
    });
  }
  saveJsonStorage(STORAGE_SETTINGS_KEY, settingsStore);
  if (el.codeEditor) updateEditorVisuals();
}

function openSettingsModal() {
  applySettings();
  if (el.settingsModal) el.settingsModal.style.display = "flex";
}

function closeSettingsModal() {
  if (el.settingsModal) el.settingsModal.style.display = "none";
}

function populateUnitSelect() {
  if (!el.unitSelect) return;
  const units = [];
  const seen = new Set();
  for (const p of problems) {
    const u = p.unit || "CPC17.5-CCEB-1111";
    if (!seen.has(u)) {
      seen.add(u);
      units.push(u);
    }
  }
  el.unitSelect.innerHTML = `<option value="">請選擇</option><option value="all">全部單元（共 ${problems.length} 題）</option>`;
  for (const u of units) {
    const cnt = problems.filter((p) => (p.unit || "CPC17.5-CCEB-1111") === u).length;
    const opt = document.createElement("option");
    opt.value = u;
    opt.textContent = `${u} (${cnt})`;
    el.unitSelect.appendChild(opt);
  }
  el.unitSelect.value = selectedUnit;
  if (el.headerSubtitle) {
    el.headerSubtitle.textContent = `多單元題庫整合（共 ${units.length} 個單元、${problems.length} 題）`;
  }
}

function updateProgress() {
  const scope = !selectedUnit || selectedUnit === "all"
    ? problems
    : problems.filter((p) => (p.unit || "CPC17.5-CCEB-1111") === selectedUnit);
  const total = scope.length;
  const acCount = scope.filter((p) => statusMap[p.id] === "AC").length;
  el.progressText.textContent = `已通過 ${acCount} / ${total}`;
  const pct = total > 0 ? Math.round((acCount / total) * 100) : 0;
  el.progressFill.style.width = `${pct}%`;
}

function showUnitEmptyState() {
  currentProblem = null;
  el.probId.textContent = "歡迎";
  el.probTitle.textContent = "請先選擇課程單元";
  el.probDiff.textContent = "提示";
  el.probSource.textContent = "單元：尚未選擇";
  el.probLimit.textContent = "時間限制：-";
  el.probTcCount.textContent = "測資：-";
  el.probTags.innerHTML = "";
  el.probStatement.textContent = "請從左側下拉選單「請選擇」中挑選想要練習的課程單元，或選擇「全部單元」瀏覽所有題目。";
  el.probInputSpec.textContent = "選擇單元後即可查看完整題目敘述、範例測資與參考解答。";
  el.probOutputSpec.textContent = "右上角 ⚙ 可開啟設定頁面，自訂主題配色、編輯器字體與括號自動補齊功能。";
  el.probNoteWrap.style.display = "none";
  el.samplesContainer.innerHTML = "";
  el.refCode.textContent = "";
}

function renderSidebar() {
  if (!selectedUnit) {
    el.problemList.innerHTML = `<li class="unit-empty-hint">請先於上方下拉選單<br/>點選 <strong>「請選擇」</strong> 挑選單元</li>`;
    return;
  }
  const q = searchQuery.trim().toLowerCase();
  const filtered = problems.filter((p) => {
    const u = p.unit || "CPC17.5-CCEB-1111";
    if (selectedUnit !== "all" && u !== selectedUnit) return false;
    const st = statusMap[p.id] || "";
    if (filterMode === "ac" && st !== "AC") return false;
    if (filterMode === "todo" && st === "AC") return false;
    if (!q) return true;
    const haystack = `${p.id} ${p.title} ${u} ${p.source_file} ${(p.tags || []).join(" ")}`.toLowerCase();
    return haystack.includes(q);
  });

  el.problemList.innerHTML = "";
  for (const p of filtered) {
    const li = document.createElement("li");
    li.className = "problem-item" + (currentProblem && currentProblem.id === p.id ? " active" : "");
    const st = statusMap[p.id];
    const badgeHtml = st ? `<span class="status-dot status-${st}">${st}</span>` : "";
    li.innerHTML = `
      <div class="problem-item-left">
        <span class="item-id">${escapeHtml(p.id)}</span>
        <span class="item-title" title="${escapeHtml(p.title)}">${escapeHtml(p.title)}</span>
      </div>
      ${badgeHtml}
    `;
    li.addEventListener("click", () => selectProblem(p.id));
    el.problemList.appendChild(li);
  }
}

async function selectProblem(pid) {
  saveCurrentDraft();
  currentProblem = await apiRequest("problem_detail", { id: pid });

  el.probId.textContent = currentProblem.id;
  el.probTitle.textContent = currentProblem.title;
  el.probDiff.textContent = currentProblem.difficulty;
  el.probSource.textContent = `單元：${currentProblem.unit || currentProblem.source_file}`;
  el.probLimit.textContent = `時間限制：${currentProblem.time_limit_sec} 秒`;
  el.probTcCount.textContent = `測資：${currentProblem.testcase_count} 組`;

  el.probTags.innerHTML = (currentProblem.tags || [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");

  el.probStatement.textContent = currentProblem.statement;
  el.probInputSpec.textContent = currentProblem.input_spec;
  el.probOutputSpec.textContent = currentProblem.output_spec;

  if (currentProblem.note) {
    el.probNoteWrap.style.display = "block";
    el.probNote.textContent = currentProblem.note;
  } else {
    el.probNoteWrap.style.display = "none";
  }

  el.samplesContainer.innerHTML = "";
  (currentProblem.samples || []).forEach((s, idx) => {
    const card = document.createElement("div");
    card.className = "sample-card";
    card.innerHTML = `
      <div class="sample-card-title">範例 ${idx + 1}</div>
      <div class="sample-grid">
        <div class="sample-col">
          <div class="sample-col-head">
            <span>輸入</span>
            <button class="btn btn-ghost btn-xs copy-sample-in" type="button">複製</button>
          </div>
          <pre class="sample-pre">${escapeHtml(s.input)}</pre>
        </div>
        <div class="sample-col">
          <div class="sample-col-head">
            <span>輸出</span>
            <button class="btn btn-ghost btn-xs copy-sample-out" type="button">複製</button>
          </div>
          <pre class="sample-pre">${escapeHtml(s.output)}</pre>
        </div>
      </div>
    `;
    card.querySelector(".copy-sample-in").addEventListener("click", (e) => copyText(s.input, e.target));
    card.querySelector(".copy-sample-out").addEventListener("click", (e) => copyText(s.output, e.target));
    el.samplesContainer.appendChild(card);
  });

  el.refDetails.open = false;
  el.refCode.innerHTML = highlightCpp(currentProblem.reference_code || "");
  el.verdictPanel.innerHTML =
    '<div class="verdict-empty">尚未提交評測。撰寫程式碼後點擊「提交評測」即可對 5 組測資評分。</div>';

  loadDraftForCurrent();
  renderSidebar();
}

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    const orig = btn.textContent;
    btn.textContent = "已複製";
    setTimeout(() => {
      btn.textContent = orig;
    }, 1000);
  } catch {
    // ignore clipboard errors
  }
}

function renderVerdict(data) {
  const v = data.verdict || "CE";
  const label = VERDICT_LABEL[v] || v;

  let html = `
    <div class="verdict-summary">
      <span class="verdict-badge v-${escapeHtml(v)}">${escapeHtml(label)}</span>
      <div class="verdict-stats">
        得分：<strong>${data.score}</strong> / 100　｜　通過測資：<strong>${data.passed}</strong> / ${data.total}　｜　總耗時：${data.total_time_ms} ms
      </div>
    </div>
  `;

  if (data.compile_error) {
    html += `<pre class="compile-error-box">${escapeHtml(data.compile_error)}</pre>`;
    el.verdictPanel.innerHTML = html;
    return;
  }

  html += `
    <table class="cases-table">
      <thead>
        <tr>
          <th>測資</th>
          <th>類型</th>
          <th>結果</th>
          <th>耗時</th>
          <th>細節</th>
        </tr>
      </thead>
      <tbody>
  `;

  (data.cases || []).forEach((c) => {
    const typeLabel = c.is_sample ? "範例" : "隱藏";
    const needDetail = c.status !== "AC";
    html += `
      <tr>
        <td>#${c.index}</td>
        <td>${typeLabel}</td>
        <td><span class="status-dot status-${escapeHtml(c.status)}">${escapeHtml(c.status)}</span></td>
        <td>${c.time_ms} ms</td>
        <td>${needDetail ? `<button class="btn btn-ghost btn-xs toggle-diff" data-idx="${c.index}">展開比較</button>` : "通過"}</td>
      </tr>
    `;
    if (needDetail) {
      html += `
        <tr class="case-diff-row" id="diff-row-${c.index}" style="display: ${c.index === 1 || v !== "AC" ? "table-row" : "none"};">
          <td colspan="5">
            <div class="diff-grid">
              <div>
                <div class="diff-box-title">輸入</div>
                <pre class="diff-pre">${escapeHtml(c.input)}</pre>
              </div>
              <div>
                <div class="diff-box-title">預期輸出</div>
                <pre class="diff-pre">${escapeHtml(c.expected)}</pre>
              </div>
              <div>
                <div class="diff-box-title">實際輸出${c.stderr ? " / 錯誤" : ""}</div>
                <pre class="diff-pre">${escapeHtml(c.actual || c.stderr || "(無輸出)")}</pre>
              </div>
            </div>
          </td>
        </tr>
      `;
    }
  });

  html += "</tbody></table>";
  el.verdictPanel.innerHTML = html;

  el.verdictPanel.querySelectorAll(".toggle-diff").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = document.getElementById(`diff-row-${btn.dataset.idx}`);
      if (!row) return;
      const hidden = row.style.display === "none";
      row.style.display = hidden ? "table-row" : "none";
      btn.textContent = hidden ? "收合比較" : "展開比較";
    });
  });
}

async function submitSolution() {
  if (!currentProblem) return;
  saveCurrentDraft();
  el.submitBtn.disabled = true;
  el.submitBtn.textContent = "評測中...";
  el.verdictPanel.innerHTML = '<div class="verdict-empty">正在編譯並執行測資，請稍候...</div>';

  try {
    const data = await apiRequest("submit", {
      problem_id: currentProblem.id,
      language: el.langSelect.value,
      code: el.codeEditor.value
    });

    if (statusMap[currentProblem.id] !== "AC" || data.verdict === "AC") {
      statusMap[currentProblem.id] = data.verdict;
      saveJsonStorage(STORAGE_STATUS_KEY, statusMap);
      updateProgress();
      renderSidebar();
    }
    renderVerdict(data);
  } catch (err) {
    el.verdictPanel.innerHTML = `<div class="verdict-empty">評測失敗：${escapeHtml(err.message)}</div>`;
  } finally {
    el.submitBtn.disabled = false;
    el.submitBtn.textContent = "提交評測 (Ctrl+Enter)";
  }
}

async function runCustomTest() {
  saveCurrentDraft();
  el.runCustomBtn.disabled = true;
  el.customStatus.textContent = "執行中...";
  el.customOutput.textContent = "";

  try {
    const data = await apiRequest("run", {
      language: el.langSelect.value,
      code: el.codeEditor.value,
      stdin: el.customStdin.value
    });
    if (data.status === "CE") {
      el.customStatus.textContent = "編譯錯誤 (CE)";
      el.customStatus.style.color = "#d8b4fe";
      el.customOutput.textContent = data.compile_error || "";
    } else if (data.status === "OK") {
      el.customStatus.textContent = `OK (${data.time_ms} ms)`;
      el.customStatus.style.color = "#22c55e";
      el.customOutput.textContent = data.stdout || "";
    } else {
      el.customStatus.textContent = `${data.status} (${data.time_ms} ms)`;
      el.customStatus.style.color = "#ef4444";
      el.customOutput.textContent = [data.stdout, data.stderr].filter(Boolean).join("\n---\n");
    }
  } catch (err) {
    el.customStatus.textContent = "執行失敗";
    el.customOutput.textContent = err.message;
  } finally {
    el.runCustomBtn.disabled = false;
  }
}

function bindEvents() {
  el.searchInput.addEventListener("input", () => {
    searchQuery = el.searchInput.value;
    renderSidebar();
  });

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      filterMode = btn.dataset.filter;
      renderSidebar();
    });
  });

  el.langSelect.addEventListener("change", () => {
    loadDraftForCurrent();
  });

  el.codeEditor.addEventListener("input", () => {
    updateEditorVisuals();
    saveCurrentDraft();
  });

  el.codeEditor.addEventListener("scroll", syncEditorScroll);
  el.codeEditor.addEventListener("keydown", handleEditorKeydown);
  el.codeEditor.addEventListener("keyup", updateEditorVisuals);
  el.codeEditor.addEventListener("click", updateEditorVisuals);
  el.codeEditor.addEventListener("select", updateEditorVisuals);

  el.templateBtn.addEventListener("click", () => {
    el.codeEditor.value = TEMPLATES[langGroup(el.langSelect.value)];
    updateEditorVisuals();
    saveCurrentDraft();
  });

  el.clearBtn.addEventListener("click", () => {
    el.codeEditor.value = "";
    updateEditorVisuals();
    saveCurrentDraft();
  });

  el.copyRefBtn.addEventListener("click", (e) => {
    if (currentProblem) copyText(currentProblem.reference_code || "", e.target);
  });

  el.loadRefBtn.addEventListener("click", () => {
    if (!currentProblem) return;
    if (el.langSelect.value === "python") {
      if (toolchainInfo.platform === "macos" && toolchainInfo.clang_available) {
        el.langSelect.value = "cpp_clang";
      } else if (toolchainInfo.gpp_available) {
        el.langSelect.value = "cpp_gpp";
      } else if (toolchainInfo.msvc_available) {
        el.langSelect.value = "cpp_msvc";
      } else {
        el.langSelect.value = "cpp_clang";
      }
    }
    el.codeEditor.value = currentProblem.reference_code || "";
    updateEditorVisuals();
    saveCurrentDraft();
  });

  el.customToggleBtn.addEventListener("click", () => {
    const visible = el.customPanel.style.display !== "none";
    el.customPanel.style.display = visible ? "none" : "block";
    if (!visible && !el.customStdin.value && currentProblem?.samples?.length) {
      el.customStdin.value = currentProblem.samples[0].input;
    }
  });

  el.fillSampleBtn.addEventListener("click", () => {
    if (currentProblem?.samples?.length) {
      el.customStdin.value = currentProblem.samples[0].input;
    }
  });

  el.runCustomBtn.addEventListener("click", runCustomTest);
  el.submitBtn.addEventListener("click", submitSolution);

  if (el.unitSelect) {
    el.unitSelect.addEventListener("change", () => {
      selectedUnit = el.unitSelect.value;
      updateProgress();
      renderSidebar();
      if (!selectedUnit) {
        showUnitEmptyState();
        return;
      }
      const firstMatch = problems.find(
        (p) => selectedUnit === "all" || (p.unit || "CPC17.5-CCEB-1111") === selectedUnit
      );
      if (firstMatch && (!currentProblem || (selectedUnit !== "all" && (currentProblem.unit || "CPC17.5-CCEB-1111") !== selectedUnit))) {
        selectProblem(firstMatch.id);
      }
    });
  }

  if (el.settingsBtn) el.settingsBtn.addEventListener("click", openSettingsModal);
  if (el.closeSettingsBtn) el.closeSettingsBtn.addEventListener("click", closeSettingsModal);
  if (el.settingsModal) {
    el.settingsModal.addEventListener("click", (e) => {
      if (e.target === el.settingsModal) closeSettingsModal();
    });
  }
  if (el.resetSettingsBtn) {
    el.resetSettingsBtn.addEventListener("click", () => {
      settingsStore = { ...DEFAULT_SETTINGS };
      applySettings();
    });
  }
  if (el.themePresets) {
    el.themePresets.addEventListener("click", (e) => {
      const btn = e.target.closest(".preset-chip");
      if (!btn) return;
      const key = btn.dataset.preset;
      const p = THEME_PRESETS[key];
      if (!p) return;
      settingsStore = {
        ...settingsStore,
        preset: key,
        accent: p.accent,
        accent2: p.accent2,
        bg: p.bg,
        panel: p.panel,
        editorBg: p.editorBg,
        text: p.text
      };
      applySettings();
    });
  }
  const bindColor = (inputEl, field) => {
    if (!inputEl) return;
    inputEl.addEventListener("input", () => {
      settingsStore[field] = inputEl.value;
      settingsStore.preset = "custom";
      applySettings();
    });
  };
  bindColor(el.setAccent, "accent");
  bindColor(el.setAccent2, "accent2");
  bindColor(el.setBg, "bg");
  bindColor(el.setPanel, "panel");
  bindColor(el.setEditorBg, "editorBg");
  bindColor(el.setText, "text");

  if (el.setFontSize) {
    el.setFontSize.addEventListener("input", () => {
      settingsStore.fontSize = Number(el.setFontSize.value) || 14;
      applySettings();
    });
  }
  if (el.setAutoBrace) {
    el.setAutoBrace.addEventListener("change", () => {
      settingsStore.autoBrace = el.setAutoBrace.checked;
      applySettings();
    });
  }
  if (el.setMatchBrace) {
    el.setMatchBrace.addEventListener("change", () => {
      settingsStore.matchBrace = el.setMatchBrace.checked;
      applySettings();
    });
  }

  el.helpBtn.addEventListener("click", openHelpModal);
  el.closeHelpBtn.addEventListener("click", closeHelpModal);
  el.helpModal.addEventListener("click", (e) => {
    if (e.target === el.helpModal) closeHelpModal();
  });
  el.copyAllHeadersBtn.addEventListener("click", (e) => {
    const allText = INCLUDED_HEADERS.map((h) => h.header).join("\n");
    copyText(allText, e.target);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.helpModal.style.display !== "none") {
      closeHelpModal();
    }
  });
}

async function init() {
  applySettings();
  initSplitters();
  bindEvents();

  // 1. Load problems immediately so UI becomes interactive right away
  try {
    const data = await apiRequest("problems");
    problems = data.problems || [];
    populateUnitSelect();
    updateProgress();
    renderSidebar();
    showUnitEmptyState();
  } finally {
    const loader = document.getElementById("app-loader");
    if (loader) {
      setTimeout(() => {
        loader.classList.add("fade-out");
        setTimeout(() => loader.remove(), 420);
      }, 320);
    }
  }

  // 2. Detect compilers in the background (non-blocking)
  apiRequest("health")
    .then((h) => {
      toolchainInfo = h || {};
      const msvcOpt = el.langSelect.querySelector('option[value="cpp_msvc"]');
      const clangOpt = el.langSelect.querySelector('option[value="cpp_clang"]');
      if (msvcOpt && h.platform === "macos") {
        msvcOpt.hidden = true;
      }
      if (clangOpt && !h.clang_available && h.platform !== "macos") {
        clangOpt.hidden = true;
      }

      if (h.platform === "macos" && h.clang_available) {
        el.langSelect.value = "cpp_clang";
      } else if (!h.gpp_available && h.msvc_available) {
        el.langSelect.value = "cpp_msvc";
      } else if (!h.gpp_available && h.clang_available) {
        el.langSelect.value = "cpp_clang";
      }
    })
    .catch(() => {});

  const params = new URLSearchParams(window.location.search);
  const preview = params.get("preview");
  if (preview === "help") {
    openHelpModal();
  } else if (preview === "ac" && currentProblem) {
    el.codeEditor.value = currentProblem.reference_code || "";
    updateEditorVisuals();
    await submitSolution();
  }
}

init();
