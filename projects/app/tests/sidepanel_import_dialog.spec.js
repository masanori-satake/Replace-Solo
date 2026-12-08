const { test, expect } = require("@playwright/test");
const path = require("path");

// サイドパネルの辞書インポートが、ブラウザ標準 confirm()/alert() ではなく
// 自前ダイアログ（#confirm-dialog / #alert-dialog）で完結することを確認する。
test("sidepanel dictionary import uses custom confirm and alert dialogs", async ({
  page,
}) => {
  const filePath =
    "file://" + path.resolve("projects/app/pages/sidepanel.html");

  await page.addInitScript(() => {
    window.__nativeDialogCalls = [];
    window.confirm = () => {
      window.__nativeDialogCalls.push("confirm");
      return true;
    };
    window.alert = () => {
      window.__nativeDialogCalls.push("alert");
    };
    window.chrome = {
      storage: {
        local: {
          get: (keys, cb) => {
            const result = {
              dictionary: { 既存: ["きそん"] },
              highlightEnabled: false,
            };
            if (cb) cb(result);
            return Promise.resolve(result);
          },
          set: (data, cb) => {
            if (data.dictionary) {
              window.__lastSavedDictionary = data.dictionary;
            }
            if (cb) cb();
            return Promise.resolve();
          },
        },
        onChanged: {
          addListener: () => {},
        },
      },
      runtime: {
        getURL: (p) => p,
        getManifest: () => ({ version: "1.15.6" }),
        lastError: null,
      },
      tabs: {
        query: (query, cb) => {
          const tabs = [{ id: 123 }];
          if (cb) cb(tabs);
          return Promise.resolve(tabs);
        },
        sendMessage: (tabId, message, cb) => {
          if (cb) cb({ text: "" });
        },
      },
      sidePanel: {
        setPanelBehavior: () => {},
      },
    };
  });

  await page.goto(filePath);
  await expect(page.locator("#extract-btn")).toBeVisible();
  await expect(page.locator("#confirm-dialog")).not.toBeVisible();
  await expect(page.locator("#alert-dialog")).not.toBeVisible();

  // 設定 → 辞書タブ → インポート
  await page.click("#settings-open-btn");
  await page.click('.tab-btn[data-tab="dictionary"]');
  const [fileChooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.click("#import-json"),
  ]);
  await fileChooser.setFiles({
    name: "dictionary.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ 新規: ["しんき"] })),
  });

  // 自前の確認ダイアログが出る。キャンセル = 追加（既存とマージ）
  await expect(page.locator("#confirm-dialog")).toBeVisible();
  await expect(page.locator("#confirm-message")).toHaveText(
    "辞書を上書きしますか？（キャンセルで追加）",
  );
  await page.click("#confirm-cancel");
  await expect(page.locator("#confirm-dialog")).not.toBeVisible();

  // 完了通知も自前のアラートダイアログ
  await expect(page.locator("#alert-dialog")).toBeVisible();
  await expect(page.locator("#alert-message")).toHaveText(
    "インポートが完了しました。",
  );
  await page.click("#alert-ok");
  // OK の後に再抽出が走る。形態素解析エンジンが未準備の環境では
  // 「準備中」のアラートが続けて出るため、出ていれば閉じる。
  await expect
    .poll(async () => {
      if (await page.locator("#alert-dialog").isVisible()) {
        await page.click("#alert-ok");
        return false;
      }
      return true;
    })
    .toBe(true);

  const saved = await page.evaluate(() => window.__lastSavedDictionary);
  expect(saved).toEqual({ 既存: ["きそん"], 新規: ["しんき"] });

  const nativeCalls = await page.evaluate(() => window.__nativeDialogCalls);
  expect(nativeCalls).toEqual([]);
});
