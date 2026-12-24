# HANDOFF
- 2026-12-25 「スキー場のオープン情報」「今季のオープンの状況」（9ページ）を、雪の板のカード＋日本地図＋状況のボタンに作り直した。中身＝data/daily/open-status.json（自分の言葉・確かめた日つき）、部品＝tools/daily/open-status.js。毎朝の更新は、断られた所（プリンスホテル）を開かず、公式の見出しを写さず、予定の日を過ぎたら自動で「予定の日を過ぎました」。次：毎朝の記録に「★公式の言葉が変わった」が出たスキー場を人が確かめて open-status.json を直す。
- 2026-12-23 全ページに見えるパンくず（帯のすぐ下）と構造化データ（BreadcrumbList・WebPage、トップは WebSite・Organization）を入れた。印は class="pkz"・id="pkz-css"・id="pkz-ld"＝作り直しで消さない（build.js の最後で写す・push-files も写す）。道具と使い方：PC の D:/claudecode-work/pankuzu-1222/progress.md。次：なし。
- 2026-12-14 GA4（G-16QMCEC5M5）を全部の面に入れ、プライバシーの文を直して公開した（IndexNow は送っていない・台帳237）。次：数字の到着を GA4 で確かめる。
