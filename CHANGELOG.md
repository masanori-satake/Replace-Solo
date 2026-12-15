# Changelog

## [1.15.11] - 2026-12-15

### English

- Added a PWA note to the canonical store listing copy (`store-listing/chrome.md` and `store-listing/edge.md`, Japanese and English detailed descriptions): Replace-Solo also works in Loop PWA (app) windows, where the same bulk replacement is available from an in-page panel when there is no side panel. The store listings will be updated after the Chrome 1.15.10 review and the Edge 1.15.9 certification finish. No behaviour change.

### 日本語

- 正本のストア掲載文（`store-listing/chrome.md`・`edge.md` の日英詳細説明）へ、Loop を PWA（アプリ）ウィンドウで開いた場合にも対応し、サイドパネルが無い環境ではページ内のパネルから同じ一括置換が使える旨を取り込みました。両ストアの掲載文への反映は、Chrome 1.15.10 の審査と Edge 1.15.9 の認証が終わった後に行います。動作の変更はありません。

## [1.15.10] - 2026-12-15

### English

- Recorded in `store-listing/chrome.md` and `store-listing/edge.md` that the Chrome Web Store submission of 1.15.9 was rejected for keyword spam (Yellow Argon): the flagged keyword list was in the store's current English detailed description, not in the canonical copy, whose Japanese and English detailed descriptions contain no keyword list. Before resubmitting, the dashboard detailed descriptions are to be replaced with the canonical text. No behaviour change.

### 日本語

- 1.15.9 の Chrome Web Store 提出がキーワードスパム（Yellow Argon）で却下されたことを `store-listing/chrome.md`・`edge.md` に記録しました。対象のキーワード列はストア現行の英語詳細説明にあったもので、正本の日英詳細説明には含まれていません。再提出前に、ダッシュボードの詳細説明を正本の文面へ差し替えます。動作の変更はありません。

## [1.15.9] - 2026-12-09

### English

- Reconciled the canonical store listing copy under `store-listing/` against the current Chrome Web Store and Microsoft Edge Add-ons text and recorded the result in the notes of `store-listing/chrome.md` and `store-listing/edge.md`. The short-description difference is the intended privacy-wording standardisation; the detailed description in the canonical copy still differs from the current store text, so the canonical copy is not yet submission-ready copy (a package submission does not overwrite the detailed description). No behaviour change, and no store submission for this version.

### 日本語

- `store-listing/` のストア掲載文正本を Chrome Web Store / Microsoft Edge Add-ons の現行文と照合し、結果を `store-listing/chrome.md`・`edge.md` の注記へ反映しました。短い説明の差異はプライバシー文言の標準化による意図した変更です。詳細説明は正本がストア現行文と異なるため、正本は未だ提出用文ではありません（パッケージ提出では詳細説明は上書きされません）。動作の変更はなく、この版はストアへ提出しません。

## [1.15.8] - 2026-12-08

### English

- Reworked the README into the series-standard bilingual form: badges and a language switcher at the top, then the full English text followed by the full Japanese text with the same sections. The English text is new and states plainly that Replace-Solo is built mainly for Japanese text, uses kuromoji.js for word analysis, and has a Japanese-only UI. Wording was checked against the implementation (manifest host permissions and the side-panel UI). No functional change, and no store submission for this version.

### 日本語

- README をシリーズ標準の二言語形式に整えた。冒頭にバッヂと言語切替を置き、英語全文のあとに同じ節構成の日本語全文を続ける形にした。英語側は新規追加で、主に日本語テキスト向けであること、単語抽出に kuromoji.js を使うこと、画面（UI）が日本語のみであることを正直に書いた。文言は実装（manifest のホスト権限とサイドパネルの画面）と照合した。機能の変更はなく、この版はストアへ提出しない。

## [1.15.7] - 2026-12-08

### English

- Added the canonical store listing copy under `store-listing/` (Chrome Web Store and Microsoft Edge Add-ons: name, short and detailed descriptions in Japanese and English, category, and privacy declaration notes), and linked to it from the README. The copy was drafted from the README and `_locales` and has not yet been reconciled with the current store text; reconciliation happens at submission time. No extension behavior changes.

### 日本語

- ストア掲載文の正本を `store-listing/` に追加しました（Chrome Web Store / Microsoft Edge Add-ons それぞれの名前・短い説明・詳細説明の日英、カテゴリ、プライバシー関連の申告メモ）。README から正本へのリンクも追加しています。掲載文は README と `_locales` から起こしたもので、ストア側の現行文とは未照合です（照合は提出時に行います）。拡張機能の動作に変更はありません。

## [1.15.6] - 2026-12-08

### English

- Added this changelog as part of the Solo/Duo/Jam consistency pass. Past releases are not backfilled; entries start with this version. The same pass removed the remaining native `confirm()` / `alert()` calls from the side panel (nine call sites, including the dictionary import overwrite prompt and error notices): the side panel now uses its own confirmation and alert dialogs, matching the editor page. The import choice keeps its meaning — "Yes" overwrites the dictionary, "Cancel" merges into it — and the completion notice still appears before re-extraction runs.

### 日本語

- Solo/Duo/Jam シリーズの不統一是正の一環として、この CHANGELOG を新設した。過去の版は遡って書かず、この版から記録を始める。あわせて、サイドパネルに残っていたブラウザ標準の `confirm()` / `alert()`（辞書インポートの上書き確認やエラー通知など9箇所）を無くし、編集画面と同じ自前の確認・アラートダイアログに置き換えた。インポート時の選択の意味は従来どおりで、「はい」で辞書を上書きし、「キャンセル」で既存の辞書へ追加する。完了通知を閉じてから再抽出する順序も保っている。
