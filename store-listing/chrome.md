# Replace-Solo — Chrome Web Store 掲載文（正本）

> 2026-12-09照合済み。短い説明は意図した変更（プライバシー文言の標準化）。詳細説明はストア現行文と異なり、正本は未だ提出用文ではない（パッケージ提出では詳細説明は上書きされない）。差異の要点: PWA 対応の記述は正本へ取り込み済み（2026-12-15）。英語の詳細説明は正本で新設したもの（ストア現行に対応文が無い）。
> 2026-12-15、1.15.9 の Chrome 提出がキーワードスパム（Yellow Argon）で却下された。違反コンテンツはストア現行の英語詳細説明にあるキーワード列（Teams / Microsoft Teams / M365 / Microsoft 365 / AI / 生成AI の列挙）で、本ファイルの詳細説明（日英とも）にキーワード列は含まれていない。再提出前に、ダッシュボードの詳細説明を本ファイルの文面へ差し替えること（キーワード列の除去を兼ねる）。PWA 対応の記述は本ファイルへ取り込み済み（2026-12-15）。両ストアへの反映は Chrome 1.15.10 の審査と Edge 1.15.9 の認証が終わった後に行うこと。
> 掲載文を変更するときは、まず本ファイルを更新してからストア側へ反映してください。短い説明は `projects/app/_locales/` の説明文と一致させます。

## 基本情報

- ストア: Chrome Web Store
- Chrome Web Store アイテム ID: `iblfnonogpkajjfjfljngdaclhdinlfb`
- カテゴリ: 仕事効率化（Productivity）（ストア側の現行値と未照合。提出時に照合する）
- プライバシーポリシー: `https://masanori-satake.github.io/Replace-Solo/privacy.html` （`projects/web/privacy.html`）

## 名前

- 日本語: Replace-Solo - Microsoft Loop議事録・会議メモ一括修正
- English: Replace-Solo - Bulk-fix Microsoft Loop minutes & meeting notes

## 短い説明（`_locales` と一致）

### 日本語

```text
Microsoft Loop議事録とCopilot Pagesの一括検索・置換。Copilot文字起こしの誤変換や人名・製品名の表記揺れを辞書で一括修正。完全ローカル。
```

### English

```text
Bulk find & replace in Loop minutes and Copilot Pages. Dictionary fixes for Copilot errors and name variants. Fully local.
```

## 詳細説明

### 日本語

```text
Replace-Solo は、Microsoft Loop ページの議事録や会議メモ、Copilot Pages でテキストの一括検索・置換を行う Chrome 拡張機能です。標準機能では文字置換が行えない Loop ページで、Copilot 文字起こしの誤変換や人名・製品名の表記揺れを、辞書を使ってまとめて修正できます。

主な機能:
・Microsoft Loop 専用設計: ワンクリックで一括置換を行います。Copilot Pages（実体は Loop ページ）でも同じ一括置換が使えます。
・完全ローカル処理: 形態素解析を含め、すべてのテキスト処理をブラウザ内で完結します。外部サーバーへデータが送信されることはありません。
・軽量かつ高精度な置換: キー入力エミュレーション技術により、Loop エディタの内部状態や取り消し履歴を壊さずに安全に文字を置き換えます（置換方式によっては、取り消しで元に戻せない場合があります）。
・柔軟な辞書・単語管理: カスタム置換辞書をローカルに保持し、JSON 形式でのインポート/エクスポートに対応します。
・Copilot 連携プロンプト生成: 登録された辞書データを活用し、Microsoft 365 Copilot に文字起こしの誤り修正を指示するためのプロンプトをワンクリックで生成します。
・Loop を PWA（アプリ）ウィンドウで開いた場合にも対応: サイドパネルが無い環境では、ページ内のパネルから同じ一括置換が使えます。
・Material 3 デザインのサイドパネル UI。

プライバシー:
・形態素解析やテキスト検索・置換を含む全処理はユーザーのブラウザ上で実行され、外部 API や外部サーバーとの通信は一切ありません。
・閲覧履歴、入力テキスト、辞書データなどのユーザーデータを収集・追跡・送信することは一切ありません。
```

### English

```text
Replace-Solo bulk-finds and replaces text in Microsoft Loop minutes and meeting notes, and in Copilot Pages. Loop pages offer no built-in text replacement; Replace-Solo fixes Copilot transcription errors and inconsistent spellings of names and product names in bulk, using your own dictionary.

Key features:
- Built for Microsoft Loop: one-click bulk replacement, also available in Copilot Pages (which are Loop pages under the hood).
- Fully local processing: all text processing, including morphological analysis, runs inside your browser. No data is sent to external servers.
- Lightweight, precise replacement: key-input emulation replaces text without breaking the Loop editor's internal state or undo history (depending on the replacement path, a replacement may not be undoable).
- Flexible dictionary management: keep a custom replacement dictionary locally, with JSON import/export.
- Copilot prompt generation: generate a prompt asking Microsoft 365 Copilot to fix transcription errors, based on your registered dictionary.
- Works in Loop PWA (app) windows too: where there is no side panel, the same bulk replacement is available from an in-page panel.
- Material 3 side panel UI.

Privacy:
- All processing, including morphological analysis and find/replace, runs on your browser. There is no communication with external APIs or servers.
- No user data — browsing history, input text, or dictionary data — is collected, tracked, or transmitted.
```

## プライバシー関連の申告メモ

Chrome Web Store の「プライバシー」タブ（唯一の目的・データ使用の申告・権限の理由・プライバシーポリシー URL）へ入力する内容のメモ。

- 唯一の目的（日本語）: Microsoft Loop の議事録・会議メモと Copilot Pages で、辞書に基づくテキストの一括検索・置換をブラウザ内だけで行うこと。
- Single purpose (English): Bulk find and replace text in Microsoft Loop minutes, meeting notes, and Copilot Pages, entirely within the browser, using a user dictionary.
- データ収集の申告: ユーザーデータを収集しない（すべての区分で「収集しない」）。Loop 上のテキストは置換処理と形態素解析のためにメモリ上で一時的に利用されるのみで、外部送信されない。永続保存もされないが、利用者がデバッグ情報のダウンロードを明示的に実行した場合のみ、抽出したテキストを含む JSON ファイルが利用者の端末に保存される。
- 保存先: 置換辞書は `chrome.storage.local` のみ。開発者を含む第三者はアクセスできない。
- 外部通信: 一切ない。形態素解析辞書（kuromoji.js）も拡張機能内に同梱され、オフラインで動作する。アクセス解析・トラッキングもない。
- リモートコード: 使用しない（同梱コードのみで動作）。
- 権限の理由: `sidePanel` はサイドパネル UI の表示のため。`storage` は置換辞書のローカル保存のため。`scripting` / `activeTab` / `tabs` は、対象ページのテキスト抽出と置換の実行、対応ページかどうかの判定のため。ホスト権限は Microsoft Loop / Copilot Pages のドメイン（loop.microsoft.com、loop.cloud.microsoft、copilot.cloud.microsoft、m365.cloud.microsoft）に限定し、それ以外のサイトでは動作しない。
- プライバシーポリシー URL: `https://masanori-satake.github.io/Replace-Solo/privacy.html` （`projects/web/privacy.html`）

## 提出時チェック

- [ ] ストア側の現行文（名前・短い説明・詳細説明・カテゴリ）と本ファイルを照合し、差異があればどちらを正とするか決めて本ファイルへ反映した
- [ ] 短い説明が `projects/app/_locales/ja/messages.json` / `en/messages.json` の説明文と一致している
- [ ] プライバシー申告（データ収集・権限の理由・プライバシーポリシー URL）が現行の manifest の権限と一致している
