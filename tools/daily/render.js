// スノボ.jp の「毎日変わる欄」を data/daily/state.json から描く（ビルドと毎朝の更新の両方が使う）
// 欄は <section class="daily" id="d-…"> … </section>。中に section を入れない（差し替えは最初の </section> まで）
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jd = (d) => { const m = String(d || "").match(/(\d{4})-(\d\d)-(\d\d)/); return m ? `${+m[1]}年${+m[2]}月${+m[3]}日` : ""; };
const jdRange = (a, b) => { if (!b || a === b) return jd(a); const x = a.split("-"), y = b.split("-"); return x[0] === y[0] ? (x[1] === y[1] ? `${jd(a)}〜${+y[2]}日` : `${jd(a)}〜${+y[1]}月${+y[2]}日`) : `${jd(a)}〜${jd(b)}`; };
const PLACE = { Innsbruck: "インスブルック（オーストリア）", "Snow Ruyi": "スノールーイー（中国）", Beijing: "北京（中国）", Mylin: "Mylin（中国）", "Secret Garden": "シークレットガーデン（中国）", Breckenridge: "ブリッケンリッジ（アメリカ）", Cervinia: "チェルビニア（イタリア）", "Cortina d'Ampezzo": "コルティナ・ダンペッツォ（イタリア）", Carezza: "カレッツァ（イタリア）", Copper: "コッパー（アメリカ）", Davos: "ダボス（スイス）", Kreischberg: "クライシュベルク（オーストリア）", Scuol: "スクオル（スイス）", Laax: "ラークス（スイス）", Bansko: "バンスコ（ブルガリア）", Tignes: "ティーニュ（フランス）", Rogla: "ログラ（スロベニア）", "Bad Gastein": "バートガスタイン（オーストリア）", Ratschings: "ラッチングス（イタリア）", Jahorina: "ヤホリナ（ボスニア・ヘルツェゴビナ）", Calgary: "カルガリー（カナダ）", Erzurum: "エルズルム（トルコ）", Aspen: "アスペン（アメリカ）", Krynica: "クリニツァ（ポーランド）", Winterberg: "ヴィンターベルク（ドイツ）", "Mt. St. Anne": "モンサンタンヌ（カナダ）", Silvaplana: "シルヴァプラーナ（スイス）", Montafon: "モンタフォン（オーストリア）", Yuzawamachi: "湯沢町（新潟県）", "Fukushima Yama": "福島（FISの表記 Fukushima Yama）", Tsugaike: "栂池（長野県）", "Sapporo Bankei": "札幌ばんけい（北海道）", Sapporo: "札幌（北海道）", Zao: "蔵王（山形県）", "Hkuba Norikura": "白馬乗鞍（長野県）", "Gujo/Takasu": "郡上・高鷲（岐阜県）", Niseko: "ニセコ（北海道）", "Tokamachi Matsunoyama": "十日町 松之山（新潟県）" };
const NATION = { JPN: "日本", USA: "アメリカ", CAN: "カナダ", AUS: "オーストラリア", NZL: "ニュージーランド", CHN: "中国", KOR: "韓国", AUT: "オーストリア", SUI: "スイス", ITA: "イタリア", FRA: "フランス", GER: "ドイツ", GBR: "イギリス", CZE: "チェコ", BUL: "ブルガリア", SLO: "スロベニア", POL: "ポーランド", NOR: "ノルウェー", SWE: "スウェーデン", FIN: "フィンランド", NED: "オランダ", ESP: "スペイン", BIH: "ボスニア・ヘルツェゴビナ", TUR: "トルコ", UKR: "ウクライナ", SVK: "スロバキア", BEL: "ベルギー", AIN: "個人の中立選手（AIN）", ARG: "アルゼンチン", LAT: "ラトビア", RUS: "ロシア" };
const CAT = { WC: "W杯", WSC: "世界選手権", OWG: "五輪", AC: "アジアカップ", FIS: "FIS公認", NJC: "全日本選手権", JUN: "ジュニア", NC: "国内選手権" };
const DISC = { HP: "ハーフパイプ", SS: "スロープスタイル", BA: "ビッグエア", SBX: "スノーボードクロス", BXT: "クロス団体", PGS: "パラレル大回転", PSL: "パラレル回転", PRT: "パラレル団体", GS: "大回転", SL: "回転" };
const KIND = [[/Snowboard Cross Team|Team Snowboard Cross/i, "スノーボードクロス団体", "snowboard-cross"], [/Snowboard Cross/i, "スノーボードクロス", "snowboard-cross"], [/Parallel Team/i, "パラレル団体", "alpine"], [/Parallel Giant Slalom/i, "パラレル大回転", "alpine"], [/Parallel Slalom/i, "パラレル回転", "alpine"], [/Halfpipe/i, "ハーフパイプ", "halfpipe"], [/Slopestyle/i, "スロープスタイル", "slopestyle"], [/Big Air/i, "ビッグエア", "big-air"]];
const kindOf = (t) => { for (const [re, ja, slug] of KIND) if (re.test(t)) return { ja, slug }; return { ja: t, slug: "" }; };
const GENDER = { M: "男子", W: "女子", A: "混合" };
const place = (p) => PLACE[p] || p;
const nat = (n) => NATION[n] || n;
function person(r, names) { const kj = names[r.name]; return kj ? `${esc(kj)}` : `${esc(r.name)}`; }
const sec = (id, title, inner, date, note) => `<section class="daily" id="${id}"><h2>${esc(title)}</h2>${inner}<p class="src">${note || ""}${date ? `この欄を更新した日：${jd(date)}` : ""}</p></section>`;
const tbl = (head, rows, cap) => `<div class="tbl"><table>${cap ? `<caption>${esc(cap)}</caption>` : ""}<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const FISCAL = "https://www.fis-ski.com/DB/snowboard/calendar-results.html?sectorcode=SB&amp;seasoncode=2027";
const fisLink = `出典：<a href="${FISCAL}" rel="nofollow noopener" target="_blank">FIS スノーボード Calendar &amp; Results</a>（日程は現地の日付）・`;
function finals(S) { return Object.values(S.races || {}).filter((r) => r.final && r.rows && r.rows.length).sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id)); }
function eventLink(e) { const d = (e.disc || []).map((x) => ({ HP: "halfpipe", SS: "slopestyle", BA: "big-air", SBX: "snowboard-cross", BXT: "snowboard-cross", PGS: "alpine", PSL: "alpine", PRT: "alpine" }[x])).filter(Boolean)[0]; if (e.cat.includes("WSC")) return "/world-championships-2027/"; if (/JPN/.test(e.nation)) return "/japan-events/"; return d ? `/world-cup/${d}/` : "/world-cup/"; }
// ---- 欄ごと
function week(S, today) {
  const end = new Date(Date.parse(today) + 7 * 864e5).toISOString().slice(0, 10);
  const ev = (S.events || []).filter((e) => !e.cancelled && e.start <= end && e.end >= today).sort((a, b) => a.start.localeCompare(b.start));
  const rows = ev.map((e) => [`<b>${jdRange(e.start, e.end)}</b>${e.start <= today && e.end >= today ? ' <span class="badge">開催中</span>' : ""}`, `<a href="${eventLink(e)}">${esc(place(e.place))}</a>`, esc(e.cat.map((c) => CAT[c] || c).join("・")), esc(e.disc.map((d) => DISC[d] || d).join("・"))]);
  const inner = rows.length ? tbl(["日程", "会場", "区分", "種目"], rows) : `<p>${jd(today)}から7日のあいだに、FISの日程に載っているスノーボードの大会はありません。次の大会は大会の日程のページで確かめられます。</p>`;
  return inner;
}
function latest(S, names) {
  const L = finals(S).filter((r) => /WC|WSC/.test(r.cat)).slice(0, 8);
  if (!L.length) return `<p>2026-27年のW杯の結果は、FISの公式の結果が出たらここに載せます。</p>`;
  return tbl(["日付・会場", "種目", "1位", "日本勢の最上位"], L.map((r) => { const k = kindOf(r.kind), w = r.rows[0], j = r.rows.find((x) => x.nation === "JPN"); return [`${jd(r.date)}<br><small>${esc(place(r.place))}</small>`, `<a href="/world-cup/${k.slug}/">${esc((GENDER[r.gender] || "") + k.ja)}</a>`, `${person(w, names)}<br><small>${esc(nat(w.nation))}</small>`, j ? `${j.rank}位 ${person(j, names)}` : "—"]; }));
}
function resByDisc(S, names, slug) {
  const L = finals(S).filter((r) => /WC/.test(r.cat) && (!slug || kindOf(r.kind).slug === slug));
  if (!L.length) return `<p>この種目の2026-27年のW杯の結果は、FISの公式の結果が出たらここに載せます。</p>`;
  return tbl(["日付・会場", "種別", "1〜3位", "日本勢の最上位"], L.map((r) => { const t = (i) => r.rows[i] ? `${i + 1}位 ${person(r.rows[i], names)}（${esc(nat(r.rows[i].nation))}）${r.rows[i].score ? " " + esc(r.rows[i].score) : ""}` : ""; const j = r.rows.find((x) => x.nation === "JPN"); return [`${jd(r.date)}<br><small>${esc(place(r.place))}</small>`, esc((GENDER[r.gender] || "") + (slug ? "" : kindOf(r.kind).ja)), [0, 1, 2].map(t).filter(Boolean).join("<br>"), j ? `${j.rank}位 ${person(j, names)}${j.score ? " " + esc(j.score) : ""}` : "—"]; }));
}
function jpn(S, names) {
  const rows = []; for (const r of finals(S).filter((r) => /WC|WSC/.test(r.cat))) for (const x of r.rows.filter((x) => x.nation === "JPN" && x.rank <= 10)) rows.push([`${jd(r.date)}<br><small>${esc(place(r.place))}</small>`, esc((GENDER[r.gender] || "") + kindOf(r.kind).ja), `${x.rank}位`, person(x, names)]);
  if (!rows.length) return `<p>2026-27年のW杯で日本の選手が10位以内に入った結果は、FISの公式の結果が出たらここに載せます。</p>`;
  return tbl(["日付・会場", "種目", "順位", "選手"], rows.slice(0, 20));
}
const REGION = { "resorts/hokkaido": ["sapporo-kokusai", "furano", "grand-hirafu", "rusutsu"], "resorts/tohoku": ["appi", "geto", "zao"], "resorts/kanto": ["marunuma", "tambara", "hunter"], "resorts/niigata": ["kagura", "naeba", "gala", "ishiuchi"], "resorts/nagano": ["karuizawa", "happo", "nozawa", "yakebitai"], "resorts/west": ["yeti", "winghills", "dynaland", "jam-katsuyama", "rokko", "megahira"] };
const OS = require("./open-status.js");
const status = (S, slug, today) => OS.html(REGION, slug, today); // カードと地図（中身は data/daily/open-status.json）
// スキー場の知らせは、公式の見出しを写さず「滑れるかどうか」だけを自分の言葉で。形のはっきりしない物・関係のない物は出さない
const CHG = /^(.+?)の公式の営業案内が変わりました：(.+)$/;
function say(title) {
  const m = CHG.exec(title), q = m[2].normalize("NFKC"), nm = m[1].replace(/（スキー場）$| スキー場$/, ""), D = (/\d{4}年\d+月\d+日/.exec(q) || [])[0];
  if (/キッズゲレンデ ?OPEN/.test(q) && D) return `${nm}は、キッズゲレンデを${D}に開く予定です`;
  if (/キッズ|ランド|温泉|レストラン|ラウンジ|Lounge|イベント|スクール|レンタル|早割|シーズン券/i.test(q)) return "";
  if (/オープンを延期|オープン延期|営業再開延期/.test(q)) return `${nm}は、営業を始める日を延ばしています`;
  if (/中央ゲレンデ 営業中/.test(q)) return `${nm}は、中央ゲレンデだけ滑れます`;
  if (/営業再開|再オープン/.test(q) && D) return `${nm}は、${D}に営業を再開する案内を出しています`;
  if (/営業中$/.test(q)) return `${nm}は、営業中です`;
  if (/OPEN$|オープン$/.test(q) && D) return `${nm}は、${D}に開く案内を出しています`;
  return "";
}
function news(S) {
  const seen = new Set(), N = (S.news || []).map((n) => { if (!CHG.test(n.title)) return n; const t = say(n.title); return t && !seen.has(t) && seen.add(t) ? { ...n, title: t, src: "" } : null; }).filter(Boolean).slice(0, 10);
  if (!N.length) return `<p>お知らせはまだありません。</p>`;
  return `<ul class="chk">${N.map((n) => `<li><b>${jd(n.date)}</b> ${n.url ? `<a href="${esc(n.url)}"${/^https?:/.test(n.url) ? ' rel="nofollow noopener" target="_blank"' : ""}>${esc(n.title)}</a>` : esc(n.title)}${n.src ? `（${esc(n.src)}）` : ""}</li>`).join("")}</ul>`;
}
// 面ごとの欄の一覧：[ファイル, 欄id, 見出し, 中身の関数, 出典の前置き]
function sections(S, names, today) {
  const out = [];
  const add = (file, id, title, fn, note) => out.push({ file, id, title, fn, note });
  add("index.html", "d-week", "今日・今週の大会", () => week(S, today), fisLink);
  add("index.html", "d-latest", "最新の結果", () => latest(S, names), fisLink);
  add("index.html", "d-resorts", "スキー場のオープン情報", () => status(S, "top", today), "出典：各スキー場の公式・");
  add("index.html", "d-news", "お知らせ", () => news(S), "出典：全日本スキー・スノーボード連盟・FIS・各スキー場の公式・");
  add("world-cup/index.html", "d-res-all", "2026-27年のW杯の結果", () => resByDisc(S, names, ""), fisLink);
  for (const d of ["halfpipe", "slopestyle", "big-air", "alpine", "snowboard-cross"]) add(`world-cup/${d}/index.html`, "d-res-" + d, "今季のW杯の結果", () => resByDisc(S, names, d), fisLink);
  add("japan-team/index.html", "d-jpn", "日本の選手の最近の成績（W杯・世界選手権）", () => jpn(S, names), fisLink);
  for (const r of Object.keys(REGION)) add(`${r}/index.html`, "d-status", "今季のオープンの状況", () => status(S, r, today), "出典：各スキー場の公式・");
  add("resorts/index.html", "d-status", "今季のオープンの状況", () => status(S, "all", today), "出典：各スキー場の公式・");
  add("parks/index.html", "d-status", "今季のオープンの状況", () => status(S, "all", today), "出典：各スキー場の公式・");
  return out;
}
// 欄の HTML（確かめた日は、その欄の中身が最後に変わった日）
function renderOne(s, S) { const body = s.fn(); const key = s.file + "#" + s.id; const ch = (S.changed || {})[key]; return { key, body, html: sec(s.id, s.title, body, ch ? ch.date : null, s.note) }; }
module.exports = { sections, renderOne, esc, jd, kindOf, place, GENDER };
