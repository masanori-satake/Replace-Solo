# Replace-Solo - Microsoft Loop対応 テキスト一括検索・置換

[![version](https://img.shields.io/badge/version-1.15.11-blue)](projects/app/manifest.json)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/iblfnonogpkajjfjfljngdaclhdinlfb?logo=google-chrome&logoColor=white&label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/replace-solo/iblfnonogpkajjfjfljngdaclhdinlfb)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Privacy: 100% Local](https://img.shields.io/badge/Privacy-100%25%20Local-brightgreen)](https://masanori-satake.github.io/Replace-Solo/privacy.html)

<p align="center">
  <strong>Language / 言語:</strong> <a href="#english">English</a> | <a href="#japanese">日本語</a>
</p>

ストア掲載文の正本 / Store listing copy: [store-listing/](store-listing/README.md)（Chrome / Edge）

---

<a id="english"></a>

## English

~ Bulk find-and-replace for Microsoft Loop, with all processing done inside your browser ~

> **Please note:** Replace-Solo is built mainly for Japanese text. It uses the kuromoji.js Japanese morphological analyser to pick out words worth checking, and its user interface is in Japanese only. The store listing and this README are available in English, but the extension itself does not yet have an English UI.

### Overview

Replace-Solo is a privacy-first Chrome extension that adds bulk text replacement to Microsoft Loop, which has no find-and-replace of its own. It helps you fix the same word everywhere at once in meeting minutes and documents — for example, names and product names that speech-to-text got wrong, or spellings that drift from page to page.

### Key Features

- **Made for Microsoft Loop**: Loop offers no built-in text replacement; Replace-Solo adds it, replacing every occurrence in one go.
- **Also works in Copilot Pages**: The same bulk replacement works in Microsoft Copilot Pages, which are Loop pages underneath.
- **Everything stays in the browser**: Word analysis included, all text processing happens locally in your browser. Nothing is sent to an external server.
- **Gentle on the document**: Replacement is done by simulating key input, so Loop's internal state and undo history are not broken.
- **A dictionary you can keep**: Save replacement pairs in a local dictionary, and import or export it as JSON.
- **Copilot prompt generation**: Turn your dictionary into a prompt that asks Microsoft 365 Copilot to apply the same corrections when it writes meeting notes, with one click to copy it.
- **Material 3 design**: A clean side-panel UI that follows Google's Material Design 3.

### 🔒 Privacy & Security

Replace-Solo is built so that it can be used with confidence on work documents that contain sensitive or personal information, in other environments as well as your own.

- **Fully local**: All processing, including Japanese word analysis and text search and replacement, runs in your browser. There is no communication with external APIs or servers.
- **Bundled library, still local**: The one bundled library, kuromoji.js, also runs entirely inside the browser. There are no tracking scripts and no external requests.
- **No data collection**: Your browsing history, the text you type, and your dictionary are never collected, tracked, or sent anywhere.

### Installation

1. Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/replace-solo/iblfnonogpkajjfjfljngdaclhdinlfb), or download or clone this repository and load it manually.
2. To load it manually:
   1. Open Chrome's extensions page (`chrome://extensions/`).
   2. Turn on "Developer mode".
   3. Click "Load unpacked" and select the folder that directly contains `manifest.json` (the `projects/app` folder in this repository).

### How to Use

1. Open the Microsoft Loop page (a `/p/` path and the like) or Copilot Page you want to fix.
2. Click the extension icon to open the side panel.
3. Press the "対象抽出" (extract targets) button to pull candidate words out of the page.
4. Enter the replacement text, tick "選択" (select) for the rows you want, and press "選択項目を一括置換" (replace all selected), or use the "置換" (replace) button on a single row.

### Tech Stack

- Chrome Extension Manifest V3
- [kuromoji.js](https://github.com/takuyaa/kuromoji.js) (Japanese morphological analysis)
- Plain JavaScript / HTML / CSS (following Material 3)

### License

MIT License. See [LICENSE](LICENSE) for details.

---

<a id="japanese"></a>

## 日本語

〜 ブラウザ内で処理が完結する、Microsoft Loop 専用の置換ツール 〜

> **ご注意:** Replace-Solo は主に日本語のテキストを対象とした拡張機能です。確認すべき単語の抽出には形態素解析ライブラリ kuromoji.js を使い、画面（UI）は日本語のみです。

### 概要

Replace-Solo は、標準機能では文字置換ができない Microsoft Loop に、テキストの一括置換を追加するプライバシー重視の Chrome 拡張機能です。議事録やドキュメントの中で、文字起こしで誤変換された人名・製品名や、ページごとに揺れている表記を、まとめて一度に直す作業を助けます。

### 主な機能

- **Microsoft Loop 専用設計**: 標準機能にテキスト置換がない Microsoft Loop で、ワンクリックで一括置換を行えます。
- **Copilot Pages にも対応**: Microsoft Copilot の Pages（実体は Loop ページ）でも、同じ一括置換が使えます。
- **完全ローカル処理で安全**: 形態素解析を含め、すべてのテキスト処理をブラウザ内で完結させます。外部サーバーへデータが送信されることはありません。
- **文書を壊さない置換**: キー入力のエミュレーションで置き換えるため、Microsoft Loop エディタの内部状態や取り消し履歴を壊しません。
- **辞書を育てて使える**: 置換の組み合わせをローカルの辞書に保存でき、JSON 形式でのインポート/エクスポートに対応しています。
- **Copilot 連携プロンプト生成**: 登録した辞書をもとに、Microsoft 365 Copilot が会議メモ作成時に同じ補正を適用するよう指示するプロンプトを生成し、ワンクリックでコピーできます。
- **Material 3 デザイン**: Google の Material 3 (M3) に準拠した、すっきりしたサイドパネル UI です。

### 🔒 プライバシーとセキュリティ

Replace-Solo は、機密情報や個人情報を含む業務ドキュメントでも、他環境を含めて安心して使えるよう、セキュリティとプライバシーを最優先に開発されています。

- **完全ローカル実行**: 形態素解析やテキストの検索・置換を含む全処理は、すべてユーザーのブラウザ上で実行されます。外部 API や外部サーバーとの通信は一切ありません。
- **同梱ライブラリもローカル完結**: 同梱している kuromoji.js を含め、すべての処理がブラウザ内で完結します。追跡スクリプトや外部通信はありません。
- **ユーザーデータの収集ゼロ**: 閲覧履歴、入力テキスト、辞書データなどのユーザーデータを収集・追跡・送信することは一切ありません。

### インストール方法

1. [Chrome ウェブストア](https://chromewebstore.google.com/detail/replace-solo/iblfnonogpkajjfjfljngdaclhdinlfb) からインストールするか、本リポジトリをダウンロード/クローンして手動で読み込みます。
2. 手動で読み込む場合:
   1. Chrome の拡張機能管理ページ（`chrome://extensions/`）を開きます。
   2. 「デベロッパーモード」を ON にします。
   3. 「パッケージ化されていない拡張機能を読み込む」をクリックし、`manifest.json` が直接入っているフォルダ（このリポジトリでは `projects/app` フォルダ）を選択します。

### 使い方

1. 置換を行いたい Microsoft Loop ページ（`/p/` パス等）または Copilot Pages を開きます。
2. 拡張機能アイコンをクリックしてサイドパネルを開きます。
3. 「対象抽出」ボタンを押すと、ページ内の単語が抽出されます。
4. 置換文字列を入力し、「選択」にチェックを入れて「選択項目を一括置換」または行ごとの「置換」ボタンを押します。

### 技術スタック

- Chrome Extension Manifest V3
- [kuromoji.js](https://github.com/takuyaa/kuromoji.js)（形態素解析）
- 素の JavaScript / HTML / CSS（Material 3 準拠）

### ライセンス

MIT License。詳細は [LICENSE](LICENSE) を参照してください。
