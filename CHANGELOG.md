# Changelog

## [1.15.6] - 2026-12-08

### English

- Added this changelog as part of the Solo/Duo/Jam consistency pass. Past releases are not backfilled; entries start with this version. The same pass removed the remaining native `confirm()` / `alert()` calls from the side panel (nine call sites, including the dictionary import overwrite prompt and error notices): the side panel now uses its own confirmation and alert dialogs, matching the editor page. The import choice keeps its meaning — "Yes" overwrites the dictionary, "Cancel" merges into it — and the completion notice still appears before re-extraction runs.

### 日本語

- Solo/Duo/Jam シリーズの不統一是正の一環として、この CHANGELOG を新設した。過去の版は遡って書かず、この版から記録を始める。あわせて、サイドパネルに残っていたブラウザ標準の `confirm()` / `alert()`（辞書インポートの上書き確認やエラー通知など9箇所）を無くし、編集画面と同じ自前の確認・アラートダイアログに置き換えた。インポート時の選択の意味は従来どおりで、「はい」で辞書を上書きし、「キャンセル」で既存の辞書へ追加する。完了通知を閉じてから再抽出する順序も保っている。
