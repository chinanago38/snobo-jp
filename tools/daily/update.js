// スノボ.jp の毎朝の更新（GitHub Actions・Claude は使わない）。node tools/daily/update.js [--dry] [--no-fetch]
// 取るもの：FIS の日程（W杯・世界選手権・日本の大会）と決勝の結果／全日本スキー・スノーボード連盟の RSS／各スキー場の公式のトップ
// 変わった欄だけ HTML を差し替え、変わった面だけ sitemap の lastmod を今日にする。変わった URL は .daily-changed.txt（IndexNow 用）
// 元が変わらない日は何も書き換えない（日付だけの更新はしない）
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..", ".."), D = path.join(ROOT, "data", "daily");
const { sections, renderOne, kindOf, place, GENDER } = require("./render.js");
const OS = require("./open-status.js");
// 機械の読み取りを断った所は開かない（12/25）。PC では一覧（refused-hosts.json）も足す
const REFUSED = new Set(["www.princehotels.co.jp"]); try { for (const h of Object.keys(JSON.parse(fs.readFileSync("E:/claudecode/seo-system/data/refused-hosts.json", "utf8")))) REFUSED.add(h); } catch { }
const refused = (u) => { try { return REFUSED.has(new URL(u).host); } catch { return true; } };
const HOST = "xn--zckzb0b.jp", BASE = "https://" + HOST;
const UA = "chinanago-henshubu-bot/1.0 (snobo-jp; daily update; +https://xn--zckzb0b.jp/about/)";
const DRY = process.argv.includes("--dry"), NOFETCH = process.argv.includes("--no-fetch");
const TODAY = process.env.TODAY || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const S = JSON.parse(fs.readFileSync(path.join(D, "state.json"), "utf8"));
const names = JSON.parse(fs.readFileSync(path.join(D, "names.json"), "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T = (s) => s.replace(/<!--[\s\S]*?-->/g, " ").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const log = (...a) => console.log(...a);
let fetched = 0;
async function get(url) { if (refused(url)) throw new Error("読み取りを断られた所 " + url); await sleep(fetched++ ? 1200 : 0); const r = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "ja,en" }, redirect: "follow", signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(r.status + " " + url); return await r.text(); }
const MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
function parseRange(t) { // "26-28 Nov 2026" / "12 Dec 2026" / "30 Jan-01 Feb 2027" / "30 Dec 2026-02 Jan 2027"
  let m = t.match(/^(\d{1,2})-(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/); if (m) return [iso(m[4], MON[m[3]], m[1]), iso(m[4], MON[m[3]], m[2])];
  m = t.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/); if (m) return [iso(m[3], MON[m[2]], m[1]), iso(m[3], MON[m[2]], m[1])];
  m = t.match(/^(\d{1,2}) ([A-Z][a-z]{2})-(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/); if (m) return [iso(MON[m[2]] > MON[m[4]] ? m[5] - 1 : m[5], MON[m[2]], m[1]), iso(m[5], MON[m[4]], m[3])];
  m = t.match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})-(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/); if (m) return [iso(m[3], MON[m[2]], m[1]), iso(m[6], MON[m[5]], m[4])];
  return null;
}
// ---- FIS の日程
async function calendar() {
  const urls = ["categorycode=WC", "categorycode=WSC", "nationcode=JPN"].map((q) => `https://www.fis-ski.com/DB/snowboard/calendar-results.html?sectorcode=SB&seasoncode=2027&${q}`);
  const ev = new Map();
  for (const u of urls) {
    const h = await get(u); const rows = h.split('<div class="table-row reset-padding"').slice(1);
    for (const r of rows) {
      const id = (r.match(/^[^>]*id="(\d+)"/) || [])[1]; if (!id) continue;
      const dt = (T(r).match(/(\d{1,2}(?:-\d{1,2})? [A-Z][a-z]{2}(?: \d{4})?(?:-\d{1,2} [A-Z][a-z]{2})? \d{4})/) || [])[1]; const rg = dt && parseRange(dt.trim()); if (!rg) continue;
      const placeM = r.match(/<span class="bold clip-xs">([^<]+)<\/span>/), grays = [...r.matchAll(/<span class="gray clip">([^<]+)<\/span>/g)].map((x) => x[1].trim());
      const cat = (grays[0] || "").split("•").map((x) => x.trim()).filter((x) => x && x !== "QUA");
      const disc = [...new Set((grays[1] || "").split(/\s+/).map((x) => x.replace(/^\d+x/, "")).filter(Boolean))];
      const nation = (T(r).match(/ ([A-Z]{3}) SB /) || [])[1] || "";
      const cancelled = /status__item_selected" title="Cancelled"/.test(r);
      ev.set(id, { id, start: rg[0], end: rg[1], place: placeM ? placeM[1].trim() : "", cat, disc, nation, cancelled, url: `https://www.fis-ski.com/DB/general/event-details.html?sectorcode=SB&eventid=${id}&seasoncode=2027` });
    }
  }
  return [...ev.values()].sort((a, b) => a.start.localeCompare(b.start));
}
// ---- 大会の中の決勝（W杯・世界選手権）と結果
async function races(e) {
  const h = await get(e.url); const b = h.slice(h.indexOf('id="eventdetailscontent"')); const out = [];
  for (const r of b.split('<div class="table-row reset-padding').slice(1)) {
    const id = (r.match(/raceid=(\d+)/) || [])[1], d = (r.match(/data-iso-date="(\d{4}-\d\d-\d\d)/) || [])[1]; if (!id || !d) continue;
    const t = T("<" + r); const m = t.match(/\d{4} (.+?) (WC|WSC|OWG|QUA|AC|FIS|NJC|JUN|NC) (M|W|A)\b/); if (!m) continue;
    const title = m[1].replace(/^(.+) \1$/, "$1"); const final = m[2] !== "QUA" && !/Qualification|Training/i.test(title) && /Official results/.test(t) && !/Unofficial/i.test(t); // 公式の結果が出た決勝だけ
    out.push({ id, date: d, title, cat: m[2], gender: m[3], final, place: e.place, url: `https://www.fis-ski.com/DB/general/results.html?sectorcode=SB&raceid=${id}` });
  }
  return out;
}
async function results(race) {
  const h = await get(race.url); const j = h.indexOf('id="events-info-results"'); if (j < 0) return {};
  const ttl = T((h.match(/<title>([\s\S]*?)<\/title>/i) || [, ""])[1]); if (!/Results/i.test(ttl) || /Start ?List/i.test(ttl)) return {}; // 出走表の段階は使わない
  const kind = T((h.match(/event-header__kind[^>]*>([\s\S]*?)<\/div>/) || [, ""])[1]);
  const judged = /Halfpipe|Slopestyle|Big Air/i.test(kind); const rows = [];
  for (const r of h.slice(j).split('class="table-row').slice(1)) {
    const t = T("<" + r).replace(/-->/g, " ").replace(/\s+/g, " ");
    const m = t.match(/^(\d+) (\d+) (\d{6,8}) (.+?) (\d{4}) ([A-Z]{3}) ?([\d:.]+)?/); if (!m) continue;
    rows.push({ rank: +m[1], name: m[4].trim(), nation: m[6], score: judged && m[7] && /^\d+\.\d\d$/.test(m[7]) ? m[7] : "" }); // 得点は採点の種目だけ（タイムは予選の記録のことがあるので出さない）
  }
  if (judged && rows.length && !rows[0].score) return {}; // 採点の種目で得点が無い＝まだ途中
  return { kind, rows: rows.filter((x, i) => i < 3 || (x.nation === "JPN" && x.rank <= 30)) };
}
// ---- 全日本スキー・スノーボード連盟の RSS（スノーボードの話だけ）
async function sajNews() {
  const x = await get("https://www.ski-japan.or.jp/feed/"); const out = [];
  for (const it of x.split("<item>").slice(1)) {
    const title = T((it.match(/<title>([\s\S]*?)<\/title>/) || [, ""])[1].replace(/<!\[CDATA\[|\]\]>/g, "")); const link = (it.match(/<link>([^<]+)<\/link>/) || [])[1]; const pd = (it.match(/<pubDate>([^<]+)<\/pubDate>/) || [])[1];
    const cats = [...it.matchAll(/<category>(?:<!\[CDATA\[)?([^<\]]+)/g)].map((m) => m[1]).join(" ");
    if (!/スノーボード|ハーフパイプ|スロープスタイル|ビッグエア|スノーボードクロス|パラレル/.test(title + " " + cats)) continue;
    const d = pd ? new Date(Date.parse(pd) + 9 * 3600e3).toISOString().slice(0, 10) : TODAY;
    out.push({ date: d, title, url: link, src: "全日本スキー・スノーボード連盟" });
  }
  return out;
}
// ---- スキー場の公式のトップから「今の営業の状況」の1行を選ぶ（公式の文をそのまま使う。選べなければ前のまま）
const KEYW = /延期|オープン|OPEN|営業開始|営業中|開幕|グランドオープン|プレオープン|シーズンイン|クローズ|営業終了|営業を開始/;
function candidates(text) {
  return text.split(/\n+/).map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l.length >= 8 && l.length <= 120 && KEYW.test(l) && !/20(1\d|2[0-5])/.test(l) && !/アルバイト|募集|シーズン券|早割|ロッカー|グリーンシーズン|サマー|夏季/.test(l)).filter((l, i, a) => a.indexOf(l) === i).slice(0, 40);
}
async function geminiPick(name, cands) {
  const key = process.env.GEMINI_API_KEY; if (!key || !cands.length) return null;
  const prompt = `今日は${TODAY}です。次は「${name}」の公式サイトのトップにある行です。2026-27シーズンのスキー場の今のオープン・営業の状況（オープン日・延期・営業中・プレオープンなど）をいちばんよく表す行の番号を1つだけ選び、{"i":番号} の JSON だけを返してください。該当がなければ {"i":-1}。\n` + cands.map((c, i) => `${i}: ${c}`).join("\n");
  for (const model of ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0, responseMimeType: "application/json" } }), signal: AbortSignal.timeout(40000) });
      if (!r.ok) continue; const j = await r.json(); const t = j.candidates?.[0]?.content?.parts?.[0]?.text || ""; const i = JSON.parse(t).i;
      if (Number.isInteger(i) && i >= 0 && i < cands.length) return cands[i]; if (i === -1) return "";
    } catch (e) { log("  gemini", model, e.message); }
  }
  return null;
}
function rulePick(cands) { for (const re of [/延期/, /(グランド|プレ)?オープン(しました|中|！|いたします)|営業中|開幕|営業開始/, /オープン予定|OPEN予定|OPEN|営業を開始/]) { const c = cands.find((l) => re.test(l) && (/延期|オープン中|営業中/.test(l) || /\d{1,2}\s*月\s*\d{1,2}\s*日|\d{1,2}\/\d{1,2}|本日|現在/.test(l))); if (c) return c; } return null; }
// 公式の行の日付に年を入れる（年の無い日付は載せない決まり）。年は今日にいちばん近い年。曜日が書いてあれば合うかを確かめ、合わなければ使わない
const WD = "日月火水木金土";
function withYear(line) {
  let bad = false; const near = (m, d) => { const t = Date.parse(TODAY); let best = null; for (const y of [+TODAY.slice(0, 4) - 1, +TODAY.slice(0, 4), +TODAY.slice(0, 4) + 1]) { const x = Date.parse(iso(y, m, d)); if (best === null || Math.abs(x - t) < Math.abs(best[1] - t)) best = [y, x]; } return best[0]; };
  const chk = (y, m, d, w) => { if (w && WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] !== w) bad = true; };
  let s = line.replace(/(\d{4})[.\/](\d{1,2})[.\/](\d{1,2})/g, (x, y, m, d) => `${y}年${+m}月${+d}日`).replace(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g, (x, y, m, d) => `${y}年${+m}月${+d}日`);
  s = s.replace(/(^|[^\d年])(\d{1,2})\s*月\s*(\d{1,2})\s*日\s*[（(]?\s*([日月火水木金土])?/g, (x, p, m, d, w) => { if (+m < 1 || +m > 12) return x; const y = near(+m, +d); chk(y, +m, +d, w); return `${p}${y}年${+m}月${+d}日${w ? "（" + w : ""}`; });
  s = s.replace(/(^|[^\d年\/.])(\d{1,2})\/(\d{1,2})(?![\d\/])\s*[（(]?\s*([日月火水木金土])?/g, (x, p, m, d, w) => { if (+m < 1 || +m > 12 || +d > 31) return x; const y = near(+m, +d); chk(y, +m, +d, w); return `${p}${y}年${+m}月${+d}日${w ? "（" + w : ""}`; });
  s = s.replace(/（([日月火水木金土])\s*[)）]?/g, "（$1）").replace(/）\s*[)）]/g, "）").replace(/(滑走可能コース)?はコ[チち]ラ|こちら$/g, "").replace(/\(\s*Open[！!‼\s]*\)/gi, "").replace(/[！!‼]+/g, "").replace(/\s+/g, " ").trim();
  return bad ? null : s;
}
async function resortStatus(r) {
  const h = await get(r.official); const text = h.replace(/<!--[\s\S]*?-->/g, " ").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<(br|\/p|\/li|\/h\d|\/tr|\/div|\/dt|\/dd|\/a)[^>]*>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  const c = candidates(text);
  if (r.kind === "公式の表示" && c.some((l) => withYear(l) === r.text)) return r.text; // 前に選んだ行がまだ公式にある＝変わっていない（AI の選び直しで揺らさない）
  let pick = await geminiPick(r.name, c); if (!pick) pick = rulePick(c);
  const out = pick ? withYear(pick) : null; return out && (/\d{4}年\d{1,2}月\d{1,2}日/.test(out) || /延期|オープン中|営業中/.test(out)) ? out : null; // 日付も状況の語も無い見出しは使わない
}
// ---- 本体
(async () => {
  const notes = [];
  if (!NOFETCH) {
    try {
      const ev = await calendar(); if (ev.length) S.events = ev; log("日程", ev.length);
      S.races = S.races || {};
      for (const e of S.events.filter((e) => !e.cancelled && (e.cat.includes("WC") || e.cat.includes("WSC")) && e.start <= TODAY && e.end >= isoAdd(TODAY, -10))) {
        for (const rc of await races(e)) {
          const old = S.races[rc.id]; if (!rc.final || rc.date > TODAY) continue;
          if (old && old.rows && old.rows.length && old.date < isoAdd(TODAY, -2)) continue; // 2日より前の結果は取り直さない
          const res = await results(rc); if (!res.rows || !res.rows.length) continue;
          const rec = Object.assign({}, rc, { kind: res.kind || rc.title, rows: res.rows });
          if (!old || JSON.stringify(old.rows) !== JSON.stringify(rec.rows)) { if (!old || !old.rows || !old.rows.length) notes.push({ date: TODAY, title: `${rc.date.slice(0, 4)}年${+rc.date.slice(5, 7)}月${+rc.date.slice(8)}日の${place(rc.place)}のW杯 ${(GENDER[rc.gender] || "") + kindOf(res.kind || rc.title).ja}の結果を載せました`, url: "/world-cup/" + (kindOf(res.kind || rc.title).slug ? kindOf(res.kind || rc.title).slug + "/" : ""), src: "FIS" }); S.races[rc.id] = rec; }
        }
      }
    } catch (e) { log("★FIS で失敗", e.message); process.exitCode = 2; }
    try { const n = await sajNews(); const have = new Set((S.news || []).map((x) => x.url)); for (const x of n) if (!have.has(x.url)) notes.push(x); log("SAJ", n.length); } catch (e) { log("★SAJ の RSS で失敗", e.message); }
    for (const r of S.resorts) {
      if (refused(r.official)) { log("  開かない（断られた所）", r.slug); continue; }
      try {
        const line = await resortStatus(r); if (!line) { log("  変わらず（行なし）", r.slug); continue; }
        if (line !== r.text) { const first = r.kind !== "公式の表示"; r.text = line; r.kind = "公式の表示"; r.since = TODAY; log("  更新", r.slug, line); if (!first) notes.push({ date: TODAY, title: `${r.name}の公式の営業案内が変わりました：${line}`, url: r.official, src: r.name }); }
      } catch (e) { log("  ★", r.slug, e.message); }
    }
  }
  // ---- 「いま滑れるか」のカード：公式に、確かめた時の言葉がまだあるかだけを見る（無ければ書き換えず、日付が古くなる）
  if (!NOFETCH) {
    const O = OS.load();
    for (const r of O.resorts) { if (r.refused || refused(r.url) || !(r.proof || r.count)) continue; try { log("  カード", r.slug, OS.check(r, T((await get(r.url)).replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/gi, " $1 ")), TODAY)); } catch (e) { log("  ★カード", r.slug, e.message); } }
    if (!DRY) OS.save(O);
  }
  if (notes.length) S.news = notes.concat(S.news || []).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
  // ---- 欄の差し替え
  const changedFiles = new Set(); S.changed = S.changed || {};
  for (const s of sections(S, names, TODAY)) {
    const f = path.join(ROOT, s.file); if (!fs.existsSync(f)) continue;
    const { key, body } = renderOne(s, S); const hsh = crypto.createHash("md5").update(body.replace(/<time class="rs-at"[\s\S]*?<\/time>/g, "")).digest("hex").slice(0, 12);
    const moved = !S.changed[key] || S.changed[key].hash !== hsh; if (moved) S.changed[key] = { hash: hsh, date: TODAY };
    const html = renderOne(s, S).html; const cur = fs.readFileSync(f, "utf8"); const re = new RegExp(`<section class="daily" id="${s.id}">[\\s\\S]*?</section>`);
    if (!re.test(cur)) { log("  欄が無い", s.file, s.id); continue; }
    const nx = cur.replace(re, () => html); if (nx !== cur) { if (!DRY) fs.writeFileSync(f, nx); if (moved) changedFiles.add(s.file); } // 確かめた日だけの違いは lastmod を動かさない
  }
  // ---- sitemap の lastmod（変わった面だけ）と IndexNow の一覧
  const urls = [...changedFiles].map((f) => BASE + "/" + f.replace(/index\.html$/, ""));
  if (urls.length && !DRY) {
    const sm = path.join(ROOT, "sitemap.xml"); let x = fs.readFileSync(sm, "utf8");
    for (const u of urls) x = x.replace(new RegExp(`(<loc>${u.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc><lastmod>)[^<]*(</lastmod>)`), `$1${TODAY}$2`);
    fs.writeFileSync(sm, x); fs.writeFileSync(path.join(ROOT, ".daily-changed.txt"), urls.join("\n") + "\n");
  }
  if (!DRY) fs.writeFileSync(path.join(D, "state.json"), JSON.stringify(S, null, 1) + "\n");
  log("変わった面", urls.length, urls.join(" "));
})().catch((e) => { console.error("★失敗", e); process.exit(1); });
function isoAdd(d, n) { return new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10); }
