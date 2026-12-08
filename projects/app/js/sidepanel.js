/**
 * Replace-Solo Side Panel
 * Handling UI interactions and kuromoji.js integration.
 */

console.debug("Replace-Solo: Side Panel Loaded");

let tokenizer = null;
let allExtractedWords = []; // 抽出されたすべての単語（フィルタリング前）
let lastExtractedData = {
  text: "",
  tokens: [],
  extractedWords: [],
};
let manualWords = new Set(); // 手動で追加された単語
let currentWords = new Set(); // 現在リストされている単語（重複チェック用）
let localDictionary = {}; // {"target": ["origin1", "origin2", ...]}
let dictOrigins = new Set(); // キャッシュ: 全ての元単語のSet
let dictMatchCache = new Map(); // キャッシュ: 単語ごとの置換判定結果
let reverseDictionary = {}; // キャッシュ: {"origin": ["target1", "target2", ...]}
let rowCounter = 0;
let highlightGeneration = 0; // ハイライト状態の世代管理用カウンター
let highlightEnabled = true; // ハイライト機能のON/OFF状態（デフォルト: ON）
let highlightSettingGeneration = 0; // onChanged で新しい値が適用されるたびに進む世代
let preferJapanese = true; // 日本語置換を優先の設定（デフォルト: ON）
let isJapaneseOnly = true; // サイドパネルヘッダーの「日本語のみ」ボタン状態

// 定数定義
const EXCLUDED_NOUN_TYPES = new Set(["代名詞", "非自立"]);
const DEFAULT_DICTIONARY = { "": ["えー", "えーっと", "あのー", "そのー"] };
const JAPANESE_CHAR_REGEX =
  /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF\uFF66-\uFF9F]/;
const IDENTIFIER_REGEX = /^[a-zA-Z0-9.\-_@]{3,}$/;
const TRIM_SYMBOLS_SET =
  "[\\s()\\[\\]{}<>（）［］｛｝〈〉《》「」『』【】〔〕〖〗〘〙〚〛'\"`“”‘’。、！？!?:;：；・,.，．･+*\\/\\\\|~〜～=#$%\\^&@_…-]";
const TRIM_SYMBOLS_REGEX = new RegExp(
  `^${TRIM_SYMBOLS_SET}+|${TRIM_SYMBOLS_SET}+$`,
  "g",
);
const JA_COLLATOR = new Intl.Collator("ja");

/**
 * HTML文字列をエスケープする
 */
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, function (m) {
    return map[m];
  });
}

// kuromoji.js の初期化
kuromoji
  .builder({ dicPath: "../lib/kuromoji/dict/" })
  .build((err, _tokenizer) => {
    if (err) {
      console.error("kuromoji initialization error:", err);
      return;
    }
    tokenizer = _tokenizer;
    console.debug("kuromoji.js initialized");
  });

// 辞書のキャッシュ（Set/Map形式）を更新する
function updateDictCache() {
  dictOrigins.clear();
  dictMatchCache.clear();
  reverseDictionary = {};

  for (const [target, origins] of Object.entries(localDictionary)) {
    if (!Array.isArray(origins)) continue;
    origins.forEach((origin) => {
      if (typeof origin !== "string") return;
      dictOrigins.add(origin);
      if (!Object.prototype.hasOwnProperty.call(reverseDictionary, origin)) {
        reverseDictionary[origin] = [];
      }
      if (!reverseDictionary[origin].includes(target)) {
        reverseDictionary[origin].push(target);
      }
    });
  }
}

// 初期設定とデータの読み込み
async function loadSettingsAndDictionary() {
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    const generationAtStart = highlightSettingGeneration;
    try {
      const result = await chrome.storage.local.get([
        "dictionary",
        "highlightEnabled",
        "preferJapanese",
      ]);
      if (result.dictionary) {
        localDictionary = result.dictionary;
        console.debug("Replace-Solo: Local dictionary loaded");
      } else {
        localDictionary = DEFAULT_DICTIONARY;
        await chrome.storage.local.set({ dictionary: localDictionary });
      }
      if (highlightSettingGeneration !== generationAtStart) {
        // 読み込み中に onChanged で新しい値が適用された。
        // 取得した古い値で上書きせず、最新の値を取り直す。
        const latest = await chrome.storage.local.get(["highlightEnabled"]);
        highlightEnabled =
          typeof latest.highlightEnabled === "boolean"
            ? latest.highlightEnabled
            : true;
      } else if (typeof result.highlightEnabled === "boolean") {
        highlightEnabled = result.highlightEnabled;
      } else {
        highlightEnabled = true;
        await chrome.storage.local.set({ highlightEnabled: true });
      }
      if (typeof result.preferJapanese === "boolean") {
        preferJapanese = result.preferJapanese;
      } else {
        preferJapanese = true;
        await chrome.storage.local.set({ preferJapanese: true });
      }
    } catch (error) {
      console.error("Replace-Solo: Failed to load settings/dictionary:", error);
      localDictionary = DEFAULT_DICTIONARY;
      highlightEnabled = true;
      preferJapanese = true;
    }
    updateDictCache();
  } else {
    localDictionary = DEFAULT_DICTIONARY;
    highlightEnabled = true;
    preferJapanese = true;
    updateDictCache();
  }

  isJapaneseOnly = preferJapanese;

  const preferJapaneseToggle = document.getElementById(
    "prefer-japanese-toggle",
  );
  if (preferJapaneseToggle) {
    preferJapaneseToggle.checked = preferJapanese;
  }

  updateHeaderToggleButtonsUI();
}

loadSettingsAndDictionary();

// 新機能お知らせ（ページ内パネル）の表示制御
// 「もう表示しない」をチェックして閉じた場合のみフラグを保存し、以後は表示しない。
// チェックせずに閉じた場合はその回だけ隠し、次回パネルを開いたときに再表示する。
const INPAGE_NOTICE_DISMISSED_KEY = "notice_inpage_dismissed_v1_13_0";

async function initInpageNotice() {
  const noticeEl = document.getElementById("inpage-notice");
  if (!noticeEl) return;

  let dismissed = false;
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    try {
      const result = await chrome.storage.local.get(
        INPAGE_NOTICE_DISMISSED_KEY,
      );
      dismissed = result[INPAGE_NOTICE_DISMISSED_KEY] === true;
    } catch (error) {
      console.error("Replace-Solo: Failed to load notice state:", error);
    }
  }
  if (!dismissed) {
    noticeEl.hidden = false;
  }

  document
    .getElementById("inpage-notice-close-btn")
    .addEventListener("click", async () => {
      const dismissCheckbox = document.getElementById("inpage-notice-dismiss");
      if (
        dismissCheckbox &&
        dismissCheckbox.checked &&
        typeof chrome !== "undefined" &&
        chrome.storage &&
        chrome.storage.local
      ) {
        try {
          await chrome.storage.local.set({
            [INPAGE_NOTICE_DISMISSED_KEY]: true,
          });
        } catch (error) {
          console.error("Replace-Solo: Failed to save notice state:", error);
        }
      }
      noticeEl.hidden = true;
    });
}

initInpageNotice();

function updateHeaderToggleButtonsUI() {
  const highlightBtn = document.getElementById("highlight-toggle-btn");
  if (highlightBtn) {
    if (highlightEnabled) {
      highlightBtn.className =
        "m3-button toggle-btn toggle-btn-highlight active";
      highlightBtn.setAttribute("aria-pressed", "true");
    } else {
      highlightBtn.className = "m3-button m3-button-outlined toggle-btn";
      highlightBtn.setAttribute("aria-pressed", "false");
    }
  }

  const jaOnlyBtn = document.getElementById("japanese-only-toggle-btn");
  if (jaOnlyBtn) {
    if (isJapaneseOnly) {
      jaOnlyBtn.className = "m3-button m3-button-filled toggle-btn";
      jaOnlyBtn.setAttribute("aria-pressed", "true");
    } else {
      jaOnlyBtn.className = "m3-button m3-button-outlined toggle-btn";
      jaOnlyBtn.setAttribute("aria-pressed", "false");
    }
  }
}

const highlightToggleBtn = document.getElementById("highlight-toggle-btn");
if (highlightToggleBtn) {
  highlightToggleBtn.addEventListener("click", async () => {
    highlightEnabled = !highlightEnabled;
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      try {
        await chrome.storage.local.set({ highlightEnabled });
      } catch (error) {
        console.error("Replace-Solo: Failed to save highlight setting:", error);
      }
    }
    if (!highlightEnabled) {
      clearPageHighlight();
    }
    updateHeaderToggleButtonsUI();
  });
}

// ハイライト設定はページ内パネルと共有キー。あちらで切り替えたら、
// 開いているこちらの表示にも即座に反映する。
if (
  typeof chrome !== "undefined" &&
  chrome.storage &&
  chrome.storage.onChanged
) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes.highlightEnabled) return;
    const next = changes.highlightEnabled.newValue;
    if (typeof next !== "boolean" || next === highlightEnabled) return;
    highlightEnabled = next;
    highlightSettingGeneration += 1;
    if (!highlightEnabled) {
      clearPageHighlight();
    }
    updateHeaderToggleButtonsUI();
  });
}

const japaneseOnlyToggleBtn = document.getElementById(
  "japanese-only-toggle-btn",
);
if (japaneseOnlyToggleBtn) {
  japaneseOnlyToggleBtn.addEventListener("click", () => {
    isJapaneseOnly = !isJapaneseOnly;
    updateHeaderToggleButtonsUI();
    renderWordList();
  });
}

const preferJapaneseToggle = document.getElementById("prefer-japanese-toggle");
if (preferJapaneseToggle) {
  preferJapaneseToggle.addEventListener("change", async () => {
    preferJapanese = preferJapaneseToggle.checked;
    if (
      typeof chrome !== "undefined" &&
      chrome.storage &&
      chrome.storage.local
    ) {
      try {
        await chrome.storage.local.set({ preferJapanese });
      } catch (error) {
        console.error(
          "Replace-Solo: Failed to save preferJapanese setting:",
          error,
        );
      }
    }
  });
}

// バージョン情報の読み込み
function loadVersion() {
  fetch("../version.json")
    .then((response) => response.json())
    .then((data) => {
      const versionElem = document.getElementById("app-version");
      versionElem.textContent = `v${data.version}`;
      setupDebugTrigger(versionElem);
    })
    .catch((err) => {
      console.error("Failed to load version:", err);
      // フォールバック: manifestから取得
      if (
        typeof chrome !== "undefined" &&
        chrome.runtime &&
        chrome.runtime.getManifest
      ) {
        const manifest = chrome.runtime.getManifest();
        const versionElem = document.getElementById("app-version");
        versionElem.textContent = `v${manifest.version}`;
        setupDebugTrigger(versionElem);
      }
    });
}

/**
 * バージョン番号の連打（500ms以内に3回クリック）でデバッグタブを表示する
 */
function setupDebugTrigger(element) {
  let clickCount = 0;
  let lastClickTime = 0;

  element.addEventListener("click", () => {
    const currentTime = new Date().getTime();
    if (currentTime - lastClickTime < 500) {
      clickCount++;
    } else {
      clickCount = 1;
    }
    lastClickTime = currentTime;

    if (clickCount >= 3) {
      const debugTabBtn = document.getElementById("debug-tab-btn");
      if (debugTabBtn) {
        debugTabBtn.style.display = "flex";
      }
    }
  });
}

loadVersion();

// 辞書が他タブのパネル等で更新されたら反映する
if (
  typeof chrome !== "undefined" &&
  chrome.storage &&
  chrome.storage.onChanged
) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.dictionary) {
      localDictionary = changes.dictionary.newValue;
      updateDictCache();
      console.debug("Replace-Solo: Local dictionary updated from storage");
    }
  });
}

/**
 * 現在アクティブなタブを取得する
 */
async function getActiveTab() {
  if (typeof chrome === "undefined" || !chrome.tabs) return null;
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    return tab;
  } catch (e) {
    return null;
  }
}

/**
 * タブに対してメッセージを送信する。
 * コンテンツスクリプトが未注入の場合は注入を試みる。
 */
async function sendMessageToTab(tabId, message) {
  if (!tabId || typeof chrome === "undefined" || !chrome.tabs) {
    throw new Error("有効なタブIDが見つかりません。");
  }

  const doSend = () => {
    return new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(tabId, message, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  };

  try {
    return await doSend();
  } catch (error) {
    if (
      error.message.includes("Could not establish connection") ||
      error.message.includes("Receiving end does not exist")
    ) {
      console.debug("Content script not found. Attempting to inject...");
      // スクリプトを注入して再試行
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ["scripts/content.js"],
        });
        // 注入後、メッセージを受け取れるようになるまで僅かに待機
        await new Promise((resolve) => setTimeout(resolve, 100));
        return await doSend();
      } catch (injectError) {
        console.error("Injection failed:", injectError);
        throw new Error(
          "このページでは拡張機能を使用できません（Chromeの設定ページや保護されたページなど）。ページを再読み込みしてから再度お試しください。",
        );
      }
    }
    throw error;
  }
}

// 自前ダイアログ（editor.js の showConfirm / showAlert と同型）。
// ブラウザ標準の confirm() / alert() は使わない。
// showConfirm は「はい」で onOk、「キャンセル」で onCancel（省略可）を呼ぶ。
// 辞書インポートのようにキャンセル側にも処理がある選択に使うため、
// editor.js 版と違いキャンセル時のコールバックも受け取る。
function showConfirm(message, onOk, onCancel) {
  const dialog = document.getElementById("confirm-dialog");
  const messageEl = document.getElementById("confirm-message");
  const okBtn = document.getElementById("confirm-ok");
  const cancelBtn = document.getElementById("confirm-cancel");

  messageEl.textContent = message;
  dialog.style.display = "flex";

  const close = () => {
    dialog.style.display = "none";
    okBtn.removeEventListener("click", okHandler);
    cancelBtn.removeEventListener("click", cancelHandler);
  };

  const okHandler = () => {
    close();
    if (onOk) onOk();
  };
  const cancelHandler = () => {
    close();
    if (onCancel) onCancel();
  };

  okBtn.addEventListener("click", okHandler);
  cancelBtn.addEventListener("click", cancelHandler);
}

// onOk は「OK」を押した後に続けて行う処理（省略可）。
// 標準 alert() が閉じるまで後続処理を止めていた箇所の順序を保つために使う。
function showAlert(message, onOk) {
  const dialog = document.getElementById("alert-dialog");
  const messageEl = document.getElementById("alert-message");
  const okBtn = document.getElementById("alert-ok");

  messageEl.textContent = message;
  dialog.style.display = "flex";

  const okHandler = () => {
    dialog.style.display = "none";
    okBtn.removeEventListener("click", okHandler);
    if (onOk) onOk();
  };

  okBtn.addEventListener("click", okHandler);
}

// UI Event Listeners
document.getElementById("extract-btn").addEventListener("click", async () => {
  if (!tokenizer) {
    showAlert("形態素解析エンジンの準備中です。少々お待ちください。");
    return;
  }

  isJapaneseOnly = preferJapanese;
  updateHeaderToggleButtonsUI();

  const tab = await getActiveTab();
  if (tab && tab.id) {
    try {
      const response = await sendMessageToTab(tab.id, {
        action: "EXTRACT_TEXT",
      });
      if (response && response.text) {
        extractAndDisplay(response.text);
      }
    } catch (error) {
      console.error("Extraction failed:", error);
      showAlert(error.message);
    }
  } else {
    showAlert("操作対象のタブが見つかりません。");
  }
});

function handleAddManualWord() {
  const inputElem = document.getElementById("manual-word");
  const manualWord = inputElem.value.trim();
  if (manualWord) {
    if (currentWords.has(manualWord)) {
      const rows = document.querySelectorAll(".word-row");
      for (const row of rows) {
        const originElem = row.querySelector(".word-origin");
        if (originElem && originElem.textContent === manualWord) {
          row.scrollIntoView({ behavior: "smooth", block: "nearest" });
          break;
        }
      }
    } else {
      if (!allExtractedWords.includes(manualWord)) {
        allExtractedWords.push(manualWord);
      }
      manualWords.add(manualWord);
      addWordToList(manualWord, true);
      const tableContainer = document.querySelector(".table-container");
      if (tableContainer) {
        tableContainer.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    inputElem.value = "";
  }
}

document.getElementById("add-word-btn").addEventListener("click", () => {
  handleAddManualWord();
});

document.getElementById("manual-word").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing) {
    e.preventDefault();
    handleAddManualWord();
  }
});

document.getElementById("replace-all-btn").addEventListener("click", () => {
  const rows = document.querySelectorAll(".word-row");
  const replacements = [];
  rows.forEach((row) => {
    const applyCheck = row.querySelector(".apply-check");
    if (applyCheck.checked) {
      const origin = row.querySelector(".word-origin").textContent;
      const target = row.querySelector(".replace-input").value;
      const dictCheck = row.querySelector(".dict-check");

      replacements.push({ origin, target });

      if (dictCheck.checked && !dictCheck.disabled) {
        saveToDictionary(origin, target);
        row.querySelector(".dict-check").disabled = true;
      }
    }
  });

  if (replacements.length > 0) {
    executeMultipleReplacements(replacements);
  }
});

document.getElementById("clear-btn").addEventListener("click", () => {
  clearPageHighlight();
  isJapaneseOnly = preferJapanese;
  updateHeaderToggleButtonsUI();
  const wordList = document.getElementById("word-list");
  wordList.textContent = "";
  allExtractedWords = [];
  manualWords.clear();
  currentWords.clear();
});

document.getElementById("reset-btn").addEventListener("click", () => {
  clearPageHighlight();
  isJapaneseOnly = preferJapanese;
  updateHeaderToggleButtonsUI();
  const wordList = document.getElementById("word-list");
  wordList.textContent = "";
  allExtractedWords = [];
  manualWords.clear();
  currentWords.clear();
  document.getElementById("extract-btn").click();
});

// テーブルからマウスが離れた際にもハイライトを解除
document.getElementById("word-list").addEventListener("mouseleave", () => {
  clearPageHighlight();
});

// Settings Modal Logic
const settingsModal = document.getElementById("settings-modal");
const settingsOpenBtn = document.getElementById("settings-open-btn");
const settingsCloseBtn = document.getElementById("settings-close-btn");

settingsOpenBtn.addEventListener("click", () => {
  settingsModal.style.display = "flex";
});

settingsCloseBtn.addEventListener("click", () => {
  settingsModal.style.display = "none";
});

settingsModal.addEventListener("click", (event) => {
  if (event.target === settingsModal) {
    settingsModal.style.display = "none";
  }
});

// Tabs Logic
const tabBtns = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetTab = btn.getAttribute("data-tab");

    tabBtns.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    tabPanels.forEach((p) => p.classList.remove("active"));

    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    const tabPanel = document.getElementById(`tab-${targetTab}`);
    if (tabPanel) {
      tabPanel.classList.add("active");
    }
  });
});

/**
 * 置換辞書データからCopilot用プロンプトテキストを動的に生成する
 */
function buildCopilotPrompt(dictionary) {
  const dict = dictionary || {};
  let fillers = [];
  if (
    Object.prototype.hasOwnProperty.call(dict, "") &&
    Array.isArray(dict[""])
  ) {
    fillers = dict[""].filter((f) => typeof f === "string" && f.length > 0);
  }

  if (fillers.length === 0) {
    fillers = ["えー", "えーっと", "あのー", "そのー"];
  }

  const fillerCodeChips = fillers.map((f) => `\`${f}\``).join(", ");

  const mappingLines = [];
  for (const [target, origins] of Object.entries(dict)) {
    if (target === "") continue;
    if (!Array.isArray(origins) || origins.length === 0) continue;
    const originsCodeChips = origins.map((o) => `\`${o}\``).join(", ");
    mappingLines.push(`- ${originsCodeChips} → 「${target}」に統一`);
  }

  const mappingsText =
    mappingLines.length > 0 ? mappingLines.join("\n") : "- （指定なし）";

  return `> 【AIメモ作成用ガイドライン】
Copilot / Facilitator は、本ページの会議メモ作成時に以下の表記ルールおよび補正を必ず適用してください。

1. 不要語句（フィラー）の除外 以下の発話はメモや要約に含めず、無視してください。
- 対象: ${fillerCodeChips}

2. 用語の統一・表記補正 以下の表記揺れや誤認識は、指定の用語に統一して記録してください。
${mappingsText}`;
}

const insertCopilotBtn = document.getElementById("btn-insert-copilot-prompt");
if (insertCopilotBtn) {
  insertCopilotBtn.addEventListener("click", async () => {
    const originalSvg = insertCopilotBtn.innerHTML;
    const checkSvg =
      '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/></svg>';

    const promptText = buildCopilotPrompt(localDictionary);

    try {
      await navigator.clipboard.writeText(promptText);
      insertCopilotBtn.innerHTML = checkSvg;
      setTimeout(() => {
        insertCopilotBtn.innerHTML = originalSvg;
      }, 2000);
    } catch (err) {
      console.error("Failed to copy copilot prompt:", err);
      showAlert("プロンプトのコピーに失敗しました。");
    }
  });
}

document.getElementById("export-json").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(localDictionary, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "replace-solo-dictionary.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("download-debug-info").addEventListener("click", () => {
  const data = {
    version: document.getElementById("app-version").textContent,
    timestamp: new Date().toISOString(),
    ...lastExtractedData,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `replace-solo-debug-${new Date().getTime()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("open-editor").addEventListener("click", async () => {
  try {
    const editorUrl = chrome.runtime.getURL("pages/editor.html");
    const tabs = await chrome.tabs.query({ url: editorUrl });
    if (tabs.length > 0) {
      const tab = tabs[0];
      await chrome.tabs.update(tab.id, { active: true });
      await chrome.windows.update(tab.windowId, { focused: true });
    } else {
      await chrome.tabs.create({ url: editorUrl });
    }
  } catch (error) {
    console.debug("Replace-Solo: Failed to open editor:", error);
  }
});

document.getElementById("import-json").addEventListener("click", () => {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (re) => {
      try {
        const imported = JSON.parse(re.target.result);
        if (
          !imported ||
          typeof imported !== "object" ||
          Array.isArray(imported)
        ) {
          throw new Error("JSONのルートはオブジェクトである必要があります。");
        }
        for (const [key, value] of Object.entries(imported)) {
          if (!Array.isArray(value)) {
            throw new Error(`キー "${key}" の値が配列ではありません。`);
          }
          if (!value.every((item) => typeof item === "string")) {
            throw new Error(
              `キー "${key}" の配列要素はすべて文字列である必要があります。`,
            );
          }
        }

        const applyImport = (overwrite) => {
          if (overwrite) {
            localDictionary = imported;
          } else {
            for (const [target, origins] of Object.entries(imported)) {
              if (!Array.isArray(origins)) continue;
              if (
                Object.prototype.hasOwnProperty.call(localDictionary, target)
              ) {
                localDictionary[target] = [
                  ...new Set([...localDictionary[target], ...origins]),
                ];
              } else {
                localDictionary[target] = [...origins];
              }
            }
          }

          chrome.storage.local
            .set({ dictionary: localDictionary })
            .then(() => {
              // 完了通知を閉じてから抽出する（標準 alert 時代の順序を保つ）
              showAlert("インポートが完了しました。", () => {
                const extractBtn = document.getElementById("extract-btn");
                if (extractBtn) extractBtn.click();
              });
            })
            .catch((error) => {
              console.error("Import save failed:", error);
              showAlert("辞書の保存に失敗しました。");
            });
        };

        showConfirm(
          "辞書を上書きしますか？（キャンセルで追加）",
          () => applyImport(true),
          () => applyImport(false),
        );
      } catch (err) {
        console.error("Import error:", err);
        showAlert("インポートに失敗しました: " + err.message);
      }
    };
    reader.readAsText(file);
  };
  input.click();
});

async function extractAndDisplay(text) {
  const tokens = tokenizer.tokenize(text);

  // デバッグ用データの保存
  lastExtractedData.text = text;
  lastExtractedData.tokens = tokens;

  const nouns = new Set();

  let i = 0;
  const tokenLen = tokens.length;
  while (i < tokenLen) {
    const token = tokens[i];

    // 開始トークンの判定条件
    const isNoun =
      token.pos === "名詞" && !EXCLUDED_NOUN_TYPES.has(token.pos_detail_1);
    const isPrefix = token.pos === "接頭詞";
    const isDictMatch = dictOrigins.has(token.surface_form);

    // 日本語を含まない単語（識別子など）の判定
    const firstHasJapanese = JAPANESE_CHAR_REGEX.test(token.surface_form);

    if (isDictMatch || isNoun || isPrefix) {
      let compound = token.surface_form;
      let hasProperNoun = token.pos_detail_1 === "固有名詞";
      let currentDictMatch = isDictMatch;
      let count = 1;

      let j = i + 1;
      while (j < tokenLen) {
        const nextToken = tokens[j];
        // 複合語の構成要素としては、非自立名詞等も許容する
        const nextIsNoun = nextToken.pos === "名詞";
        const nextIsDictMatch = dictOrigins.has(nextToken.surface_form);

        if (nextIsNoun || nextIsDictMatch) {
          compound += nextToken.surface_form;
          if (nextToken.pos_detail_1 === "固有名詞") hasProperNoun = true;
          if (nextIsDictMatch) currentDictMatch = true;
          count++;
          j++;
        } else {
          break;
        }
      }

      // 複合語全体で辞書にマッチするか確認
      if (!currentDictMatch && dictOrigins.has(compound)) {
        currentDictMatch = true;
      }

      // 前後の記号を除去
      const trimmedCompound = compound.replace(TRIM_SYMBOLS_REGEX, "");

      // トリム後の文字列でも辞書マッチを確認
      if (!currentDictMatch && dictOrigins.has(trimmedCompound)) {
        currentDictMatch = true;
      }

      // 採用条件:
      // 1. 辞書に登録されている
      // 2. 日本語を含んでいる、かつ (固有名詞である OR 2つ以上の名詞が連続している)
      // 3. 日本語を含まないが、識別子（英数字記号）として妥当であり、かつ (固有名詞である OR 2つ以上の名詞が連続している)
      // かつ、1文字のみの一般名詞などは除外する（辞書マッチを除く）
      const hasJapanese = JAPANESE_CHAR_REGEX.test(trimmedCompound);
      const isQualifiedIdentifier = IDENTIFIER_REGEX.test(trimmedCompound);
      const isQualified =
        currentDictMatch ||
        (trimmedCompound.length > 0 &&
          (hasJapanese || isQualifiedIdentifier) &&
          (hasProperNoun || count > 1));
      const isNotTooShort = currentDictMatch || trimmedCompound.length > 1;

      if (trimmedCompound && isQualified && isNotTooShort) {
        nouns.add(trimmedCompound);
      }
      i = j;
    } else {
      i++;
    }
  }

  const nounsWithMetadata = Array.from(nouns).map((word) => ({
    word,
    hasMatch: !!getDictMatch(word),
    hasJapanese: JAPANESE_CHAR_REGEX.test(word),
  }));

  // 再利用可能なモジュールレベルの Collator インスタンスでソートし、効率化を図る
  nounsWithMetadata.sort((a, b) => {
    // 辞書にヒットするものを優先
    if (a.hasMatch && !b.hasMatch) return -1;
    if (!a.hasMatch && b.hasMatch) return 1;

    if (a.hasJapanese && !b.hasJapanese) return -1;
    if (!a.hasJapanese && b.hasJapanese) return 1;

    return JA_COLLATOR.compare(a.word, b.word);
  });

  allExtractedWords = nounsWithMetadata.map((item) => item.word);

  lastExtractedData.extractedWords = [...allExtractedWords];

  await renderWordList();

  const tableContainer = document.querySelector(".table-container");
  if (tableContainer) {
    tableContainer.scrollTo({ top: 0, behavior: "smooth" });
  }
}

/**
 * リストを再描画する
 */
async function renderWordList() {
  clearPageHighlight();
  const wordList = document.getElementById("word-list");
  wordList.textContent = "";
  currentWords.clear();
  rowCounter = 0;

  const BATCH_SIZE = 50;
  for (let i = 0; i < allExtractedWords.length; i += BATCH_SIZE) {
    const batch = allExtractedWords.slice(i, i + BATCH_SIZE);
    const fragment = document.createDocumentFragment();

    for (const word of batch) {
      const row = createWordRow(word, false, isJapaneseOnly);
      if (row) {
        fragment.appendChild(row);
      }
    }
    wordList.appendChild(fragment);

    // 描画サイクルを明け渡してUIのフリーズを防ぐ
    await new Promise((resolve) =>
      requestAnimationFrame(() => setTimeout(resolve, 0)),
    );
  }
}

/**
 * 個別の単語をリストに追加する（手動追加用）
 */
function addWordToList(word, isManual = false) {
  const wordList = document.getElementById("word-list");
  const row = createWordRow(word, isManual, null);
  if (row) {
    wordList.prepend(row);
    return row;
  }
  return null;
}

/**
 * 単語行の要素を作成する
 */
function createWordRow(word, isManual = false, isJaOnly = null) {
  if (currentWords.has(word)) return null;

  const checkJapaneseOnly = isJaOnly !== null ? isJaOnly : isJapaneseOnly;

  const hasJapanese = JAPANESE_CHAR_REGEX.test(word);
  const isDictMatch = dictOrigins.has(word);
  const isManualInternal = isManual || manualWords.has(word);

  if (checkJapaneseOnly && !hasJapanese && !isDictMatch && !isManualInternal) {
    // 辞書外の英単語等はスキップ。ただし手動追加は常に表示
    return null;
  }

  currentWords.add(word);

  const row = document.createElement("tr");
  row.className = "word-row";
  const dictMatch = getDictMatch(word);
  const rowId = rowCounter++;

  // 選択チェックボックス
  const tdCheck = document.createElement("td");
  const applyCheck = document.createElement("input");
  applyCheck.type = "checkbox";
  applyCheck.className = "m3-checkbox apply-check";
  applyCheck.setAttribute("aria-label", `「${word}」を置換対象として選択`);
  if (dictMatch) applyCheck.checked = true;
  tdCheck.appendChild(applyCheck);
  row.appendChild(tdCheck);

  // 対象単語
  const tdOrigin = document.createElement("td");
  const spanOrigin = document.createElement("span");
  spanOrigin.className = "body-large word-origin";
  spanOrigin.textContent = word;
  tdOrigin.appendChild(spanOrigin);
  row.appendChild(tdOrigin);

  // 置換文字列入力
  const tdReplace = document.createElement("td");
  const divField = document.createElement("div");
  divField.className = "m3-text-field compact";
  const replaceInput = document.createElement("input");
  replaceInput.type = "text";
  replaceInput.className = "replace-input";
  replaceInput.setAttribute("aria-label", `「${word}」の置換文字列`);
  replaceInput.value = dictMatch ? dictMatch.target : "";
  replaceInput.setAttribute("list", `dict-${rowId}`);

  const datalist = document.createElement("datalist");
  datalist.id = `dict-${rowId}`;
  if (dictMatch) {
    dictMatch.candidates.forEach((c) => {
      const option = document.createElement("option");
      option.value = c;
      datalist.appendChild(option);
    });
  }

  divField.appendChild(replaceInput);
  divField.appendChild(datalist);
  tdReplace.appendChild(divField);
  row.appendChild(tdReplace);

  // 辞書登録チェックボックス
  const tdDict = document.createElement("td");
  const dictCheck = document.createElement("input");
  dictCheck.type = "checkbox";
  dictCheck.className = "m3-checkbox dict-check";
  dictCheck.setAttribute("aria-label", `「${word}」の置換設定を辞書に登録`);
  tdDict.appendChild(dictCheck);
  row.appendChild(tdDict);

  // 置換実行ボタン
  const tdExec = document.createElement("td");
  const btnExec = document.createElement("button");
  btnExec.className = "m3-icon-button single-exec";
  btnExec.title = "置換";
  btnExec.setAttribute("aria-label", `「${word}」を個別置換`);

  const svgExec = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svgExec.setAttribute("height", "24px");
  svgExec.setAttribute("viewBox", "0 -960 960 960");
  svgExec.setAttribute("width", "24px");
  svgExec.setAttribute("fill", "currentColor");
  const pathExec = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path",
  );
  pathExec.setAttribute("d", "M320-200v-560l440 280-440 280Z");
  svgExec.appendChild(pathExec);

  btnExec.appendChild(svgExec);
  tdExec.appendChild(btnExec);
  row.appendChild(tdExec);

  if (dictMatch && dictMatch.candidates.includes(replaceInput.value)) {
    dictCheck.disabled = true;
  }

  replaceInput.addEventListener("input", () => {
    const val = replaceInput.value;
    if (val.trim() !== "") {
      applyCheck.checked = true;
      const currentCandidates = dictMatch ? dictMatch.candidates : [];
      if (currentCandidates.includes(val)) {
        dictCheck.checked = false;
        dictCheck.disabled = true;
      } else {
        // 置換文字列が入力されても、自動的に辞書登録をONにしない（ユーザーの明示的な操作を優先）
        dictCheck.disabled = false;
      }
    } else {
      applyCheck.checked = true;
      dictCheck.checked = false;
      dictCheck.disabled = false;
    }
  });

  row.querySelector(".single-exec").addEventListener("click", () => {
    const target = replaceInput.value;
    executeReplacement(word, target);
    if (dictCheck.checked && !dictCheck.disabled) {
      saveToDictionary(word, target);
      dictCheck.disabled = true;
    }
  });

  // マウスオーバー・マウスアウトのイベントリスナー（対象行の文字をハイライト）
  row.addEventListener("mouseenter", () => {
    highlightPageWord(word);
  });

  row.addEventListener("mouseleave", () => {
    clearPageHighlight();
  });

  return row;
}

/**
 * Loopページ上の単語をハイライト表示させる
 */
async function highlightPageWord(word) {
  if (!highlightEnabled) return;
  const generation = ++highlightGeneration;
  const tab = await getActiveTab();
  if (generation !== highlightGeneration) {
    // 別のホバー操作が発生したため、このリクエストは古い
    return;
  }
  if (tab && tab.id) {
    try {
      await sendMessageToTab(tab.id, {
        action: "HIGHLIGHT_WORD",
        word: word,
      });
    } catch (error) {
      console.debug("Highlighting failed:", error);
    }
  }
}

/**
 * Loopページ上のハイライト表示を解除させる
 */
async function clearPageHighlight() {
  const generation = ++highlightGeneration;
  const tab = await getActiveTab();
  if (generation !== highlightGeneration) {
    // 別のホバー操作が発生したため、このリクエストは古い
    return;
  }
  if (tab && tab.id) {
    try {
      await sendMessageToTab(tab.id, {
        action: "CLEAR_HIGHLIGHT",
      });
    } catch (error) {
      console.debug("Clear highlight failed:", error);
    }
  }
}

function getDictMatch(word) {
  if (dictMatchCache.has(word)) return dictMatchCache.get(word);

  const result = (() => {
    // 完全一致のみを検索
    const exactMatches = Object.prototype.hasOwnProperty.call(
      reverseDictionary,
      word,
    )
      ? reverseDictionary[word]
      : null;
    if (exactMatches && exactMatches.length > 0) {
      return { target: exactMatches[0], candidates: exactMatches };
    }

    return null;
  })();

  dictMatchCache.set(word, result);
  return result;
}

/**
 * 辞書に置換元と置換先の組み合わせを保存する
 * @param {string} origin 置換元の単語
 * @param {string} target 置換先の単語
 * @returns {Promise<void>} 保存処理の完了を示すPromise
 */
async function saveToDictionary(origin, target) {
  // Security: Reject dangerous prototype properties to strictly prevent prototype pollution
  if (
    target === "__proto__" ||
    target === "constructor" ||
    target === "prototype"
  ) {
    console.warn(
      "Replace-Solo: Rejected saving reserved property key to dictionary:",
      target,
    );
    return;
  }
  if (
    !Object.prototype.hasOwnProperty.call(localDictionary, target) ||
    !Array.isArray(localDictionary[target])
  ) {
    localDictionary[target] = [];
  }
  if (!localDictionary[target].includes(origin)) {
    localDictionary[target].push(origin);
    updateDictCache();
    try {
      await chrome.storage.local.set({ dictionary: localDictionary });
    } catch (error) {
      console.error("Replace-Solo: Failed to save to dictionary:", error);
    }
  }
}

function executeReplacement(origin, target) {
  executeMultipleReplacements([{ origin, target }]);
}

async function executeMultipleReplacements(replacements) {
  clearPageHighlight();
  const mode = "emulation";
  const tab = await getActiveTab();
  if (tab && tab.id) {
    try {
      await sendMessageToTab(tab.id, {
        action: "REPLACE_WORDS",
        replacements,
        mode,
      });
    } catch (error) {
      console.error("Replacement failed:", error);
      showAlert(error.message);
    }
  }
}
