// 「スキー場のオープン情報」「今季のオープンの状況」の部品（2026-12-25）。元＝data/daily/open-status.json（自分の言葉の1文と、公式で確かめた日）
// 決まり：公式の見出しの写しは出さない／断られた所（refused）は開かず「公式で確かめてください」／予定の日を過ぎたら自動で「予定の日を過ぎました・公式で確認」
const fs = require("fs"), path = require("path");
const F = path.join(__dirname, "..", "..", "data", "daily", "open-status.json");
const V = "20261225";
const load = () => JSON.parse(fs.readFileSync(F, "utf8"));
const save = (o) => fs.writeFileSync(F, JSON.stringify(o, null, 1) + "\n");
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jd = (d) => { const m = String(d || "").match(/(\d{4})-(\d\d)-(\d\d)/); return m ? `${+m[1]}年${+m[2]}月${+m[3]}日` : ""; };
const K = { open: ["営業中", "ふつうに営業しています"], part: ["一部だけ", "滑れるコースが4つまで、または公式が「一部だけ」と案内"], halt: ["延期・休み", "まだ滑れません。始まる日が延びています"], soon: ["これから", "開く日が決まっていて、その日がまだ来ていません"], none: ["公式で確認", "公式の新しい知らせを、ここでは確かめられていません"] };
const IC = {
  open: '<path d="M3 5.5 21 3M12 4.3v4.2M6.5 8.5h11M8 8.5v8.2h9.5M8 12.6h8.6M17.5 16.7v3.4M8 16.7l-1.2 3.4"/>',
  part: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.4 4.4 12 7l2.6-2.6M9.4 19.6 12 17l2.6 2.6M4.3 10.6l3.4-1-.9-3.5M19.7 13.4l-3.4 1 .9 3.5M19.7 10.6l-3.4-1 .9-3.5M4.3 13.4l3.4 1-.9 3.5"/>',
  halt: '<path d="M8.2 2.8h7.6l5.4 5.4v7.6l-5.4 5.4H8.2l-5.4-5.4V8.2z"/><path d="M7.5 12h9" stroke-width="3"/>',
  soon: '<circle cx="12" cy="12" r="9.2"/><path d="M12 6.4V12l3.8 2.4"/>',
  none: '<path d="M13.5 3.5h7v7M20.2 3.8 11 13M17 13.5V20H4V7h6.5"/>',
};
const ic = (k) => `<svg class="rs-i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const RN = { "resorts/hokkaido": "北海道", "resorts/tohoku": "東北", "resorts/kanto": "関東", "resorts/niigata": "新潟", "resorts/nagano": "長野", "resorts/west": "東海・北陸・関西・中国" };
// 今日の時点の見せ方にする（予定の日・期限つきの文が過ぎた時はここで変わる）
function view(r, today) {
  const o = { ...r };
  if (o.refused) { o.k = "none"; o.big = "公式で確かめてください"; o.y = ""; }
  else if (o.plan && today > o.plan) { o.k = "none"; o.y = ""; o.big = "予定の日を過ぎました"; o.line = `${jd(o.plan)}に開く予定でした。いま滑れるかは公式で確かめてください。`; }
  else if (o.until && today > o.until) o.line = o.base || o.line;
  return o;
}
function big(o) {
  if (o.big) return `<b class="rs-d tx">${esc(o.big)}</b>`;
  const d = o.plan && (o.k === "halt" || o.k === "soon") ? o.plan : o.from; if (!d) return `<b class="rs-d tx">${esc(o.k === "halt" ? "開く日は未定" : "営業しています")}</b>`;
  const m = d.split("-"); return `<b class="rs-d"><small>${m[0]}年</small><span>${+m[1]}<i>月</i>${+m[2]}<i>日</i></span><em>${esc(o.word || (o.plan ? "に開く予定" : "から"))}</em></b>`;
}
const card = (o) => `<li class="rs-c k-${o.k}" id="rs-${o.slug}" data-k="${o.k}"><p class="rs-m">${ic(o.k)}<span>${K[o.k][0]}</span></p><h4>${esc(o.name)}<small>${esc(o.pref)}</small></h4>${big(o)}<p class="rs-l">${esc(o.line)}</p><p class="rs-f"><a href="${esc(o.url)}" rel="nofollow noopener" target="_blank">公式を見る</a><time class="rs-at" datetime="${o.at}">${jd(o.at)}に確認</time></p></li>`;
// 地図の点：緯度経度→%（map-yuki の枠）。近い所は少しずらす
const M = (d) => Math.log(Math.tan(Math.PI / 4 + d * Math.PI / 360));
const XY = (la, lo) => [(lo - 131.6) / 14.6 * 100, (M(45.9) - M(la)) / (M(45.9) - M(34.2)) * 100];
function dots(L) {
  const p = L.map((o) => { const [x, y] = XY(o.lat, o.lon); return { o, x, y, x0: x, y0: y }; }), R = 4.7, AS = 1157 / 1100;
  for (let n = 0; n < 400; n++) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { let dx = p[j].x - p[i].x, dy = (p[j].y - p[i].y) * AS; const d = Math.hypot(dx, dy) || .01; if (d < R) { const m = (R - d) / 2 / d; if (!dx && !dy) dx = .01; p[i].x -= dx * m; p[j].x += dx * m; p[i].y -= dy * m / AS; p[j].y += dy * m / AS; } }
  return p;
}
const LB = [["北海道", 43.6, 144.9], ["東北", 38.6, 143.1], ["関東", 36.1, 141.9], ["新潟", 38.35, 136.9], ["長野", 37.55, 135.6], ["東海・北陸", 34.75, 138.9], ["関西・中国", 35.75, 133.4]];
function map(L) {
  return `<figure class="rs-map"><div class="rs-mm"><img src="/jikkyo/img/map-yuki-20261225.webp" width="1100" height="1157" loading="lazy" decoding="async" alt="日本の地図。スキー場${L.length}か所を、滑れるかどうかの色の点で示しています">${LB.map(([n, a, b]) => { const [x, y] = XY(a, b); return `<span class="rs-lb" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${n}</span>`; }).join("")}${dots(L).map(({ o, x, y }) => `<a class="rs-p k-${o.k}" data-k="${o.k}" href="#rs-${o.slug}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" title="${esc(o.name)}：${K[o.k][0]}" aria-label="${esc(o.name)}：${K[o.k][0]}"></a>`).join("")}</div><figcaption>点を押すと、そのスキー場のカードへ動きます。近い所の点は少しずらしています。地図：<a href="https://maps.gsi.go.jp/development/ichiran.html" rel="noopener" target="_blank">国土地理院の地理院タイル</a>を加工して作成。</figcaption></figure>`;
}
const MT = '<div class="rs-sky" aria-hidden="true">@<div class="rs-fs"><i></i><i></i></div></div>', SV = '<svg class="rs-mt" viewBox="0 0 900 230" preserveAspectRatio="xMidYMax slice"><path fill="#8dbfe4" d="M0 150 70 96l52 38 92-88 74 70 60-46 96 78 84-104 78 82 58-40 92 78 66-52 78 52v116H0z"/><path fill="#fff" opacity=".9" d="M214 46l-30 29 16-3 12 12 14-11 14 12 9-6zM528 60l-34 42 18-5 12 14 16-12 16 13 12-10zM348 70l-22 17 14-1 10 9 12-7 12 3zM664 102l-19 13 12 1 9 7 11-6 9 2z"/><path fill="#c6e2f5" d="M0 190c90-40 160-46 250-18s170 6 260-20 210-6 390 34v44H0z"/><path fill="#eef8ff" d="M0 208c120-30 220-16 330-6s260-34 570 4v24H0z"/><g fill="#2f6f8f"><path d="M44 206l15-40 15 40zM78 208l11-30 11 30zM822 204l15-42 15 42zM858 206l11-30 11 30zM792 206l9-24 9 24z"/></g><g fill="#fff"><path d="M52 185l7-19 7 19-7-4zM84 192l5-14 5 14-5-3zM830 182l7-20 7 20-7-4zM864 190l5-14 5 14-5-3z"/></g></svg>', SCENE = MT.replace("@", SV + SV.replace('class="rs-mt"', 'class="rs-mt b"'));
function html(REGION, slug, today) {
  const S = load(), all = slug === "top" || slug === "all", regs = all ? Object.keys(REGION) : [slug];
  const L = regs.flatMap((g) => REGION[g].map((k) => S.resorts.find((r) => r.slug === k)).filter(Boolean).map((r) => ({ ...view(r, today), reg: g }))), n = (k) => L.filter((o) => o.k === k).length, can = n("open") + n("part");
  const ks = Object.keys(K), where = all ? "" : "この地域の";
  const btn = ks.map((k) => `<button type="button" class="rs-b k-${k}" data-f="${k}" aria-pressed="false"${n(k) ? "" : " disabled"}>${ic(k)}<span>${k === "open" ? "営業中" : K[k][0]}</span><b>${n(k)}<small>か所</small></b></button>`).join("");
  const key = `<dl class="rs-key">${ks.map((k) => `<div class="k-${k}"><dt>${ic(k)}${K[k][0]}</dt><dd>${K[k][1]}</dd></div>`).join("")}</dl>`;
  const groups = regs.map((g) => { const C = L.filter((o) => o.reg === g); return `<div class="rs-g n${C.length}">${all ? `<h3><span>${RN[g]}</span><small>${C.length}か所</small><a href="/${g}/">この地域のスキー場</a></h3>` : ""}<ul>${C.map(card).join("")}</ul></div>`; }).join("");
  return `<link rel="stylesheet" href="/assets/rs-${V}.css"><div class="rs${all ? "" : " one"}" data-no-auto-ads>${SCENE}<p class="rs-top"><span>${where}${L.length}か所のうち、滑れると確かめたのは</span><b>${can}<small>か所</small></b>${n("none") ? `<em>ほかの${n("none")}か所は、公式で確かめてください。</em>` : ""}</p><div class="rs-bs" role="group" aria-label="状況でしぼる">${btn}</div><p class="rs-h"><span class="rs-now" aria-live="polite">色のボタンを押すと、その状況のスキー場だけになります。</span><button type="button" class="rs-all" data-f="" hidden>全部を見る</button></p>${all ? `<div class="rs-two">${map(L)}${key}</div>` : key}${groups}<p class="rs-n">雪の量で、開く日や滑れるコースは変わります。出かける前に、公式の営業案内を確かめてください。</p></div><script src="/assets/rs-${V}.js" defer></script>`;
}
// 毎朝の確かめ：公式のページに「確かめた時の言葉」がまだあれば確かめた日を今日にする。無ければ前のまま（日付が古くなり、7日で薄くなる）
function check(r, text, today) {
  const t = text.replace(/\s+/g, " ");
  if (r.count) { const m = t.match(new RegExp(r.count.re)); if (!m) return "数字なし"; const n = +m[1], all = +m[2]; if (n !== r.count.n) { r.count.n = n; delete r.until; delete r.base; if (!n) { r.k = "none"; r.big = "公式で確かめてください"; r.line = "公式の表示では、開いているコースがありません。くわしくは公式で確かめてください。"; } else { r.k = n > 4 ? "open" : "part"; delete r.big; r.line = `公式の表示では、${all}コースのうち${n}コースで滑れます。`; } r.at = today; return "変わった"; } r.at = today; return "同じ"; }
  if (r.proof && new RegExp(r.proof).test(t)) { r.at = today; return "同じ"; }
  if (r.proof2 && new RegExp(r.proof2).test(t)) { r.at = today; r.line = r.base || r.line; delete r.until; return "コースだけ変わった"; }
  return r.proof ? "★公式の言葉が変わった・人が確かめる" : "目印なし";
}
module.exports = { html, load, save, check, view, K };
