
(function (G) {
  if (typeof document === 'undefined' || G.__jkKeep) return;
  var D = document, R = D.documentElement, lastS = 0, touch = 0, Q = [], tq = 0, mine = -1;
  /* 1) 変わった所だけ直す。ほかの部品が入れた物（FOR）・開いた details・光っている印は触らない */
  var FOR = {};
  function key(n) { return n.nodeType === 1 ? n.getAttribute('data-k') || n.id || '' : ''; }
  function own(n) { while (n && n.nodeType === 1 && (FOR[n.id] || n.classList.contains('cnsh'))) n = n.nextSibling; return n; }
  function kin(a, b) { return a.nodeType === b.nodeType && a.nodeName === b.nodeName && !key(a) && (a.nodeType !== 1 || String(a.className).split(' ')[0] === String(b.className).split(' ')[0]); }
  function attr(a, b) {
    var i, n, A = a.attributes, B = b.attributes, nw = a.classList && a.classList.contains('jk-new');
    for (i = A.length - 1; i >= 0; i--) { n = A[i].name; if (!b.hasAttribute(n) && !/^(open|style|data-bp)$/.test(n) && !(n === 'class' && nw)) a.removeAttribute(n); }
    for (i = 0; i < B.length; i++) { n = B[i].name; var v = B[i].value + (n === 'class' && nw ? ' jk-new' : ''); if (n !== 'open' && a.getAttribute(n) !== v) a.setAttribute(n, v); }
  }
  function kids(a, b, M) {
    var c = own(a.firstChild), n = b.firstChild, x, k, nx;
    for (; n; n = n.nextSibling) {
      k = key(n); x = k ? M[k] : c && kin(c, n) ? c : null;
      if (x && (x.nodeName !== n.nodeName || x.contains(a))) x = null;
      if (x) { if (k) delete M[k]; if (x === c) c = own(c.nextSibling); else a.insertBefore(x, c); if (x.nodeType === 1) { attr(x, n); kids(x, n, M); } else if (x.data !== n.data) x.data = n.data; }
      else { x = D.importNode(n, false); a.insertBefore(x, c); if (x.nodeType === 1) kids(x, n, M); }
      if (c && c.parentNode !== a) c = own(x.nextSibling); /* 12/21 次の行が中へ移された時に止まらない */
    }
    for (; c; c = nx) { nx = own(c.nextSibling); a.removeChild(c); }
  }
  G.__jkMorph = function (el, html) {
    var t = D.createElement('template'), M = {}; t.innerHTML = html;
    [].forEach.call(el.querySelectorAll('[data-k],[id]'), function (e) { var k = key(e), p = e; while (p !== el) { if (FOR[p.id]) return; p = p.parentNode; } if (!M[k]) M[k] = e; });
    kids(el, t.content, M);
  };
  /* 2) 画面に見えている物の位置を覚え、替えた後に同じ高さへ戻す。ブラウザ任せにしない（iPhone の Safari は自分で直さない） */
  function mark() {
    var a = [], y, i, e, L, m = D.querySelector('main') || D.body; if (!(G.pageYOffset > 0)) return a;
    // 実況の行が画面の上半分に見えていれば、その行（すぐ上に新しい行が入っても動かない）
    [].forEach.call(D.querySelectorAll('.jkc-log li'), function (e) { var r; if (a.length < 4 && !e.closest('details:not([open])') && (r = e.getBoundingClientRect()).height && r.bottom > 110 && r.top < G.innerHeight / 2) a.push([e, r.top]); });
    if (a.length) return a;
    for (y = 130; y < G.innerHeight && !a.length; y += 60) { L = D.elementsFromPoint(G.innerWidth / 2, y); for (i = 0; i < L.length; i++) if (m.contains(L[i]) && L[i] !== m && getComputedStyle(L[i]).position !== 'fixed') { for (e = L[i]; e && e !== m; e = e.parentNode) a.push([e, e.getBoundingClientRect().top]); break; } }
    return a;
  }
  function run(f) {
    var a = mark(), go = 0, my;
    function fix() {
      if (go && (touch || Math.abs(G.pageYOffset - my) > 2)) return; go = 1;
      for (var k = 0; k < a.length; k++) if (a[k][0].isConnected && a[k][0].getClientRects().length) { var m = a[k][0].getBoundingClientRect().top - a[k][1]; if (Math.abs(m) >= .5) { G.scrollTo({ top: G.pageYOffset + m, behavior: 'instant' }); mine = G.pageYOffset; } break; }
      my = G.pageYOffset;
    }
    R.style.overflowAnchor = 'none'; try { f(); } finally { fix(); }
    setTimeout(function () { fix(); R.style.overflowAnchor = ''; }, 0); setTimeout(fix, 60); setTimeout(fix, 300); setTimeout(fix, 800);
  }
  /* 3) 指で動かしている間は待ち、止まってから替える（長くても20秒） */
  function calm() { return !touch && Date.now() - lastS > 180; }
  function flush() { clearTimeout(tq); if (!Q.length) return; if (!calm() && Date.now() - Q[0].t < 20000) { tq = setTimeout(flush, 100); return; } var q = Q; Q = []; run(function () { q.forEach(function (x) { x.f(); }); }); }
  G.__jkKeep = function (f) { if (!Q.length && calm()) run(f); else { Q.push({ f: f, t: Date.now() }); flush(); } };
  addEventListener('scroll', function () { if (Math.abs(G.pageYOffset - mine) < 1) { mine = -1; return; } lastS = Date.now(); }, { passive: true });
  addEventListener('touchstart', function () { touch = 1; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { addEventListener(n, function (e) { if (!e.touches.length) { touch = 0; lastS = Date.now(); } }, { passive: true }); });
})(typeof window === 'undefined' ? this : window);
/*KEEP:end*/
/*JKSKIN:start*/(function () {
  'use strict'; if (window.__jks) return; window.__jks = 1; var D = document, H = D.documentElement;
  /* v2（12/22）：.jv の中にある面。色と形は /jikkyo/v2.css。ここは、あとから入る箱を決まった所へ移す・畳む・開くだけ */
  var J = D.querySelector('.jv'); if (J) { (function () {
    var $ = function (i) { return D.getElementById(i); }, busy = 0;
    function mk(t, c, x) { var e = D.createElement(t); e.className = c; e.textContent = x; return e; }
    function cut() { [].forEach.call(D.querySelectorAll('.jv .jkc-x:not(:has(+.jkc-vs)),.jv .jkc-fl-x,.jv .jkc-w.on .jkc-wt'), function (x) { if (x.hasAttribute('open') || !x.clientHeight) return; var c = x.scrollHeight > x.clientHeight + 4; if (c === x.hasAttribute('data-cut')) return; if (c) { x.setAttribute('data-cut', ''); x.setAttribute('role', 'button'); x.tabIndex = 0; } else { x.removeAttribute('data-cut'); x.removeAttribute('role'); x.removeAttribute('tabindex'); } }); }
    function tidy() {
      var v = $('jkv'), p = $('jk-push'), s = $('jk-share'), sv = $('jv-vote'), sb = $('jv-bell'), w, d, b;
      if (v && sv && v.parentNode !== sv) sv.appendChild(v);
      if (v && !v.querySelector('.jv-cm') && (w = v.querySelector('form'))) { d = D.createElement('details'); d.className = 'jv-cm'; d.appendChild(mk('summary', '', 'コメントを書く')); w.parentNode.insertBefore(d, w); d.appendChild(w); }
      if (p && sb && p.parentNode !== sb && !p.classList.contains('big')) sb.insertBefore(p, sb.firstChild);
      if (p && !p.querySelector('.jv-i') && !p.classList.contains('cnt') && p.querySelector('small')) { b = mk('button', 's jv-i', '通知の説明'); b.type = 'button'; b.setAttribute('aria-expanded', p.classList.contains('op')); b.addEventListener('click', function () { this.setAttribute('aria-expanded', p.classList.toggle('op')); }); p.insertBefore(b, p.querySelector(':scope>small')); }
      if (s && sb && s.parentNode !== sb) sb.appendChild(s);
      if (sv) [].forEach.call(J.querySelectorAll('.jv-hero .jkc>:not(style):not(.jkc-fl):not(#jk-push):not(#jk-share):not(#jkv),.jv-hero>div:not(.jv-cap):not(.jkc):not(.google-auto-placed):not([class*=ap_]):not(#jk-push):not(#jk-share):not(#jkv)'), function (x) { sv.parentNode.insertBefore(x, sv.parentNode.firstChild); }); /* 札の下へ後から入る箱（ライブの録画など）は右の列へ */
    }
    function flip(x) { if (x.hasAttribute('open')) x.removeAttribute('open'); else x.setAttribute('open', ''); }
    J.addEventListener('click', function (e) { var t = e.target, x = t.closest('[data-cut]'), b = t.closest('.jkc-mv'), m = t.closest('.jv-more button'); if (t.closest('a')) return; if (b) { flip(b.previousElementSibling); b.setAttribute('data-x', ''); } else if (m) { m.closest('.jv-l').classList.add('op'); m.setAttribute('aria-expanded', 'true'); cut(); } else if (x && !String(getSelection())) flip(x); });
    J.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.hasAttribute('data-cut')) { e.preventDefault(); flip(e.target); } });
    J.addEventListener('toggle', cut, true); addEventListener('resize', cut);
    new MutationObserver(function () { if (busy) return; busy = 1; tidy(); cut(); busy = 0; }).observe(J, { childList: true, subtree: true });
    /* 投票・通知・共有は、はじめは舞台の外へ入る面がある。そろうまで（長くて20秒）面全体を見る */
    var wb = new MutationObserver(function () { tidy(); if ($('jkv') && $('jk-share')) wb.disconnect(); }); wb.observe(D.body, { childList: true, subtree: true }); setTimeout(function () { wb.disconnect(); }, 20000);
    tidy(); cut(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(cut);
    if (/^#jk-log/.test(location.hash) || location.hash === '#jkv') setTimeout(function () { var e = D.querySelector(location.hash); if (e) e.scrollIntoView({ block: 'start' }); }, 400);
  })(); return; }
  var f = D.querySelector('.jkc-fl'); if (!f) return;
  if (!getComputedStyle(H).getPropertyValue('--jkf').trim()) { var c = getComputedStyle(f).backgroundColor; if (c && !/, 0\)|transparent/.test(c)) H.style.setProperty('--jkf', c); var s = D.createElement('style'); s.id = 'jk-skin'; s.textContent = '.jkc,#jkv,.jkp{--jf:var(--jkf,var(--b,#0f4c81));--jd:color-mix(in srgb,var(--jf) 62%,#050b16);--jt:color-mix(in srgb,var(--jf) 8%,#fff);--jl:color-mix(in srgb,var(--jf) 20%,#fff);--jo:#c2410c;--js:0 1px 2px rgba(12,24,44,.06),0 10px 28px -12px rgba(12,24,44,.28)}#jikkyo.jkc{border:0;border-radius:20px;background:#fff;box-shadow:var(--js);padding:14px 14px 18px}.jkc h2{border:0!important;padding:0!important;background:none!important;display:flex;align-items:center;gap:10px;margin:26px 0 12px;font-size:1.28rem;font-weight:900;line-height:1.4}.jkc h2:before{content:""!important;position:static!important;flex:none;width:8px;height:1.25em;border-radius:9px;background:linear-gradient(var(--jf),color-mix(in srgb,var(--jf) 45%,#fff))}.jkc .jkc-fl.jkc-fl{position:relative;overflow:hidden;margin:6px 0 12px;padding:16px 16px 15px;border-radius:18px;background:radial-gradient(120% 90% at 100% 0,color-mix(in srgb,var(--jf) 70%,#fff) 0,transparent 46%),linear-gradient(140deg,var(--jd),var(--jf));box-shadow:0 14px 30px -14px var(--jd)}.jkc .jkc-fl:after{content:"";position:absolute;right:-46px;bottom:-70px;width:190px;height:190px;border-radius:50%;border:26px solid rgba(255,255,255,.07);pointer-events:none}.jkc .jkc-fl>*{position:relative;z-index:1}.jkc .jkc-fl-l{align-items:center;gap:4px 10px;font-size:1.02rem}.jkc .jkc-fl-l:before{content:"実況";display:inline-flex;align-items:center;padding:2px 11px 2px 25px;border-radius:99px;background:radial-gradient(circle at 14px 50%,#fff 0 4px,transparent 4.6px),#d92d20;color:#fff;font-size:.84rem;font-weight:900;letter-spacing:.08em;line-height:1.7}.jkc .jkc-fl-l small{opacity:.92;font-variant-numeric:tabular-nums}.jkc .jkc-fl .jkc-fl-x{margin:10px 0 0;font-size:clamp(1.16rem,4.7vw,1.6rem);line-height:1.55;text-wrap:pretty}.jkc .jkc-fl .jkc-fl-n{margin:14px 0 0;padding:11px 14px 11px 18px;border-radius:12px;box-shadow:inset 6px 0 0 #f5b800;font-size:1rem}.jkc .jkc-fl .jkc-fl-n>b:first-child{display:inline-block;margin-right:6px;padding:0 9px;border-radius:6px;background:#f5b800;color:#16202c!important;font-size:.88rem}.jkc .jkc-cd{font-size:1.3rem;font-weight:900}.jkd{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 14px;padding:6px;border-radius:16px;background:var(--jt,#eef3f8)}.jkd.jkd a{flex:1 1 calc(25% - 6px);min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:58px;border-radius:12px;background:#fff;color:#16202c!important;font-size:.8rem;font-weight:800;line-height:1.2;text-align:center;text-decoration:none;box-shadow:0 1px 2px rgba(12,24,44,.1)}.jkd.jkd a:active{transform:translateY(1px)}.jkd.jkd:has(a:nth-child(5)) a{flex-basis:calc(33.3% - 6px)}@media(min-width:600px){.jkd.jkd a,.jkd.jkd:has(a:nth-child(5)) a{flex:1 1 0}}.jkd svg{display:block;width:22px;height:22px;fill:none;stroke:var(--jf,#0f4c81);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.jkc [data-part="log"] h3{display:table;margin:16px 0 10px;padding:4px 14px;border-radius:99px;background:var(--jt);color:var(--jd);font-size:1rem;font-weight:900;font-variant-numeric:tabular-nums}.jkc .jkc-log{position:relative;padding:0 0 0 4px}.jkc .jkc-log li{position:relative;margin:0;padding:2px 0 20px 25px;border:0;background:none;--c:#46566a}.jkc .jkc-log li:before{content:"";position:absolute;left:0;top:8px;width:14px;height:14px;border-radius:50%;border:3px solid #fff;background:var(--c);box-shadow:0 0 0 2px var(--c)}.jkc .jkc-log li:after{content:"";position:absolute;left:6px;top:28px;bottom:-4px;width:2px;border-radius:2px;background:var(--jl)}.jkc .jkc-log li:last-child{padding-bottom:6px}.jkc .jkc-log li:last-child:after{display:none}.jkc .jkc-log li:has(>.jkc-k),.jkc .jkc-log li:has(>.jkc-r),.jkc .jkc-log li:has(>.jkc-a){--c:#b42318}.jkc .jkc-log li:has(>.jkc-h){--c:#17633a}.jkc .jkc-log li:has(>.jkc-m){--c:var(--jo)}.jkc .jkc-log li .jkc-t{min-width:0;margin-right:10px;color:#16202c;font-size:1.12rem;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:.01em}.jkc .jkc-log li .jkc-p{margin-right:8px;color:#16202c;font-size:.98rem}.jkc .jkc-log li .jkc-s{padding:1px 10px;border-radius:99px;background:color-mix(in srgb,var(--c) 11%,#fff);color:var(--c);font-size:.8rem;font-weight:800}.jkc .jkc-log li .jkc-x{margin:5px 0 0;line-height:1.75}.jkc .jkc-log li.big{padding:14px 14px 14px 25px;margin:0 0 14px;border-radius:14px;background:linear-gradient(90deg,transparent 20px,#fff4d6 20px)}.jkc .jkc-log li.big .jkc-x{font-size:1.16rem;font-weight:900}.jkc .jkc-u{display:inline-block;margin-top:5px;font-size:.88rem}.jkc .jkc-vs{display:block;margin:4px 0 0}.jkc .jkc-v{display:block;position:relative;width:fit-content;max-width:100%;margin:9px 0 0;padding:9px 14px;border-radius:4px 16px 16px 16px;background:#fff3e6;color:#16202c;line-height:1.6;white-space:normal}.jkc .jkc-v:nth-of-type(even){margin-left:auto;border-radius:16px 4px 16px 16px;background:var(--jt)}.jkc details{border:0;border-radius:14px;background:var(--jt);padding:0 14px;margin:8px 0}.jkc summary{color:var(--jd);padding:13px 0}.jkc details[open]{padding-bottom:12px}.jkc details .jkc-log li:before{border-color:var(--jt)}.jkc details .jkc-v:nth-of-type(even){background:#fff}.jkc .jkc-tb{border-collapse:separate;border-spacing:0;border:1px solid var(--jl);border-radius:14px;overflow:hidden}.jkc .jkc-tb th,.jkc .jkc-tb td{border:0;border-top:1px solid var(--jl);padding:11px 10px}.jkc .jkc-tb thead th{border-top:0;background:var(--jd);color:#fff;font-size:.9rem}.jkc .jkc-tb:not(:has(thead)) tr:first-child td{border-top:0}.jkc .jkc-tb tbody tr:nth-child(even) td{background:color-mix(in srgb,var(--jt) 55%,#fff)}.jkc .jkc-tb tbody tr.on td{background:#fff1cf}.jkc .jkc-tb tbody tr.on td:first-child{box-shadow:inset 5px 0 0 #f5b800}.jkc .jkc-go a{border-radius:14px;padding:15px;background:linear-gradient(140deg,var(--jd),var(--jf));box-shadow:0 10px 22px -12px var(--jd)}.jkc .jkc-nt,.jkc .jkc-src{line-height:1.65}#jkv#jkv{margin:16px auto;padding:16px;border:0;border-radius:18px;background:linear-gradient(180deg,var(--jt),#fff 70%);box-shadow:inset 0 0 0 1px var(--jl)}#jkv#jkv .v-tag{background:var(--jf);padding:2px 14px}#jkv#jkv .v-q{color:#16202c;font-size:1.3rem}#jkv#jkv .v-b{min-height:66px;padding:10px;border:0;border-radius:14px;color:#16202c;box-shadow:0 0 0 1px var(--jl),0 6px 14px -8px rgba(12,24,44,.35);z-index:0}#jkv#jkv .v-b[aria-pressed=true]{background:#fff;box-shadow:0 0 0 3px var(--jf)}#jkv#jkv .v-b i{z-index:-1;height:100%;background:color-mix(in srgb,var(--jf) 20%,#fff);transition:width .7s cubic-bezier(.2,.8,.2,1)}#jkv#jkv form{border:0;border-radius:14px;box-shadow:0 0 0 1px var(--jl);padding:14px}#jkv#jkv .v-h{color:#16202c}#jkv#jkv textarea,#jkv#jkv input[type=text],#jkv#jkv select{border:1.5px solid #8a97a8;border-radius:12px;background:#fff}#jkv#jkv textarea:focus-visible,#jkv#jkv input:focus-visible{outline:3px solid color-mix(in srgb,var(--jf) 40%,#fff);border-color:var(--jf)}#jkv#jkv .v-go{border-radius:12px;background:linear-gradient(140deg,var(--jd),var(--jf))}#jkv#jkv .v-c li{border:0;border-radius:4px 16px 16px 16px;background:#fff3e6;padding:10px 14px}#jkv#jkv .v-c li:nth-child(even){background:var(--jt)}#jkv#jkv .v-more{border:0;border-radius:12px;box-shadow:inset 0 0 0 2px var(--jf);color:var(--jd)}.jkp.jkp{padding:14px;border:0;border-radius:18px;background:#fffaf0;box-shadow:inset 0 0 0 1px #f0d48a}.jkp.jkp button:not(.s){border-radius:14px;background:linear-gradient(180deg,#ffd65c,#f5b800);color:#16202c;box-shadow:0 8px 18px -10px #a87b00}.jkp.jkp button.s{border-radius:12px}@media(max-width:600px){#jikkyo.jkc{padding:12px 12px 16px;border-radius:18px}}@media(min-width:760px){.jkc-v{max-width:78%}}@media(prefers-reduced-motion:no-preference){.jkc .jkc-fl-l:before{animation:jkb 1.8s ease-in-out infinite}@keyframes jkb{50%{box-shadow:0 0 0 5px rgba(217,45,32,.28)}}}.jkc [data-part="today"] .jkc-tb td:last-child,.jkc [data-part="today"] .jkc-tb th:last-child{white-space:nowrap}.jkc-w{display:block}.jkc .jkc-w>b:first-child:not(.jkc-cd){display:inline-block;margin-right:6px;padding:0 9px;border-radius:6px;background:#f5b800;color:#16202c!important;font-size:.88rem}.jkc-mv{display:none}.jkc .jkc-log li .jkc-t small{font-size:.92rem;font-weight:800}'; D.body.appendChild(s); }
  var P = { log: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>', vote: '<path d="M5 20V11M12 20V4M19 20v-6"/>', say: '<path d="M4 5h16v11H9l-5 4z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', play: '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M10.5 9v6l4-3z"/>', src: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>' };
  function dock() {
    if (D.querySelector('.jkd')) return; var vis = function (e) { return e && e.offsetHeight ? e : null; }, q = function (x) { return vis(D.querySelector(x)); };
    var sh = [].filter.call(D.querySelectorAll('h2,h3'), function (h) { return /ショート/.test(h.textContent) && h.offsetHeight; })[0], src = [].filter.call(D.querySelectorAll('.jkc-src'), vis).pop();
    var L = [['log', '実況', q('[data-part="log"]') || q('[data-part="top"] .jkc-log')], ['vote', '投票', q('#jkv .v-g') && q('#jkv')], ['say', 'コメント', q('#jkv form')], ['bell', '通知', q('.jkp')], ['play', 'ショート', sh], ['src', '出典', src]].filter(function (x) { return x[2]; });
    if (L.length < 3) return; var n = D.createElement('nav'); n.className = 'jkd google-anno-skip'; n.setAttribute('aria-label', 'このページの実況の中身');
    L.forEach(function (x) { var a = D.createElement('a'); if (!x[2].id) x[2].id = 'jkd-' + x[0]; a.href = '#' + x[2].id; a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[x[0]] + '</svg>' + x[1]; a.addEventListener('click', function (e) { e.preventDefault(); var hd = [].filter.call(D.querySelectorAll('header,body>nav'), function (z) { return /sticky|fixed/.test(getComputedStyle(z).position); })[0]; x[2].style.scrollMarginTop = (hd ? Math.min(hd.offsetHeight, 220) : 0) + 12 + 'px'; x[2].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }); n.appendChild(a); });
    var o = f.closest('.jkc-fl') || f; o.parentNode.insertBefore(n, o.nextSibling);
  }
  /* みんなの声の「・」の行を、1つずつ吹き出しにする（文は変えない） */
  function say() { [].forEach.call(D.querySelectorAll('.jkc-log .jkc-x:not([data-v])'), function (x) { x.setAttribute('data-v', 1); if (!x.parentNode.querySelector(':scope>.jkc-m')) return; var p = x.textContent.split('\n'), v = p.filter(function (z) { return /^\s*・/.test(z); }); if (!v.length) return; x.textContent = p.filter(function (z) { return !/^\s*・/.test(z); }).join('\n'); var w = D.createElement('div'); w.className = 'jkc-vs'; v.forEach(function (z) { var b = D.createElement('p'); b.className = 'jkc-v'; b.textContent = z.replace(/^\s*・\s*/, ''); w.appendChild(b); }); x.parentNode.insertBefore(w, x.nextSibling); }); }
  say(); if (window.MutationObserver) [].forEach.call(D.querySelectorAll('[data-jk]'), function (e) { new MutationObserver(say).observe(e, { childList: true, subtree: true }); });
  if (D.readyState === 'complete') dock(); else { addEventListener('load', dock); setTimeout(dock, 1500); }
})();/*JKSKIN:end*/
;/* JKUP 12/25 右下の「上へ」ボタン。広告に重なる間は出さない */
(function (W) { 'use strict'; if (!W || !W.document || W.__jkUp) return; W.__jkUp = 1; var D = W.document, b, tk = 0;
  function mk() { if (b || !D.body || D.querySelector('#jkup,.pagetop,.page-top,#pagetop,#page-top,.back-to-top,#back-to-top,.to-top,#totop')) return;
    var s = D.createElement('style'); s.textContent = '#jkup{position:fixed;z-index:900;right:max(14px,calc(50vw - 552px + 14px));bottom:230px;width:54px;height:54px;margin:0;padding:0;border:2px solid rgba(15,35,70,.14);border-radius:50%;background:#fff;color:#12305c;box-shadow:0 6px 18px rgba(0,0,0,.28);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:800 11px/1 system-ui,sans-serif;cursor:pointer;opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .2s,transform .2s,visibility .2s;-webkit-tap-highlight-color:transparent}#jkup.on{opacity:1;visibility:visible;transform:none}#jkup:hover{background:#eef4ff}#jkup:focus-visible{outline:3px solid #ff9d2e;outline-offset:2px}#jkup svg{display:block;width:20px;height:16px}@media print{#jkup{display:none}}@media(prefers-reduced-motion:reduce){#jkup{transition:none}}';
    D.head.appendChild(s); b = D.createElement('button'); b.id = 'jkup'; b.type = 'button'; b.setAttribute('aria-label', 'Top'); b.innerHTML = '<svg viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l7-7 7 7"/></svg><span></span>';
    var ja = /^ja|^$/i.test(D.documentElement.lang || ''); b.lastChild.textContent = ja ? '上へ' : 'TOP'; if (ja) b.setAttribute('aria-label', 'ページの先頭へ');
    b.addEventListener('click', function () { var r = W.matchMedia && W.matchMedia('(prefers-reduced-motion:reduce)').matches; W.scrollTo({ top: 0, behavior: r || W.scrollY > 9000 ? 'auto' : 'smooth' }); });
    D.body.appendChild(b); see(); }
  function see() { tk = 0; if (!b) return; var h = W.innerHeight, an = 0, hit = false, L = D.querySelectorAll('ins.adsbygoogle'), i, r, q, f;
    for (i = 0; i < L.length; i++) if (L[i].getAttribute('data-anchor-status') === 'displayed' && W.getComputedStyle(L[i]).position === 'fixed') { r = L[i].getBoundingClientRect(); if (r.height && r.top > h / 2 && r.top < h) an = Math.max(an, h - r.top); }
    b.style.bottom = Math.min(Math.round(h * .55), an ? an + 130 : 230) + 'px'; q = b.getBoundingClientRect();
    for (i = 0; i < L.length && !hit; i++) { r = L[i].getBoundingClientRect(); hit = r.height > 20 && r.width > 20 && r.left < q.right + 6 && r.right > q.left - 6 && r.top < q.bottom + 16 && r.bottom > q.top - 16; }
    b.classList.toggle('on', W.scrollY > h * 1.2 && !hit); }
  function on() { if (!tk) tk = W.setTimeout(see, 120); }
  if (D.body) mk(); else D.addEventListener('DOMContentLoaded', mk); W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', on); W.setInterval(see, 3000);
})(typeof window === 'undefined' ? null : window);

(function (G) {
  var SIX = 1; /* 1＝静的なサイト用（年つきの日付・X の声の札）。six.js がここだけを 1 に替えて six/core.js を作る */
  var LB = { k: '公式の発表', r: '公式の結果', h: '編集部が確認', m: SIX ? 'X の投稿から' : '見た人の投稿', t: '放送・配信', a: '公式の結果から自動' };
  var WD = '日月火水木金土';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function P(iso) { return Date.parse(iso); }
  function jst(ms) { return new Date(ms + 324e5); }
  function ymd(ms) { return jst(ms).toISOString().slice(0, 10); }
  function dl(d) { var x = new Date(d + 'T00:00:00Z'); return (SIX ? x.getUTCFullYear() + '年' : '') + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日（' + WD[x.getUTCDay()] + '）'; }
  /* 12/24 行の日付：今年でない行は「2025年」を付ける（去年の結果を今年の事と間違えないように） */
  function dy(d) { return (!SIX && +d.slice(0, 4) !== jst(Date.now()).getUTCFullYear() ? d.slice(0, 4) + '年' : '') + dl(d); }
  function hm(iso) { return +iso.slice(11, 13) + ':' + iso.slice(14, 16); }
  /* 時刻が公式に無い日付だけの予定（0:00〜23:59）は、0:00 と出さず日にちだけ */
  function ad(p) { return p.s.slice(11, 16) === '00:00' && p.e.slice(11, 16) === '23:59'; }
  /* 数字だけを大きく見せるための印（字は同じ） */
  function nm(s) { return String(s).replace(/\d+/g, '<span class="n">$&</span>'); }
  function dyi(i) { var s = dy(i.d); return i.yr && !/^\d{4}年/.test(s) ? i.d.slice(0, 4) + '年' + s : s; } /* 12/27 過去の記録の行（yr:1）は年を付ける */
  function dh(x, a) { var s = dy(x); if (a && a.some(function (i) { return i.yr; }) && !/^\d{4}年/.test(s)) s = x.slice(0, 4) + '年' + s; return nm(s).replace(/^(<span class="n">\d{4}<\/span>年)/, '<small>$1</small>'); }
  function tm(t) { return +t.slice(0, 2) + '時' + t.slice(3) + '分'; }
  function rest(ms, n) { var m = Math.ceil(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); if (d >= 2 && n) d = Math.floor((n + ms + 324e5) / 864e5) - Math.floor((n + 324e5) / 864e5); /* 何日あとかは暦の日で数える */ return d >= 2 ? d + '日' : d ? d + '日' + (h ? h + '時間' : '') : (h ? h + '時間' : '') + (m % 60 || !h ? m % 60 + '分' : ''); }
  function last(d) { return (d.items || []).slice().sort(function (a, b) { var x = a.d + a.t, y = b.d + b.t; return x < y ? 1 : x > y ? -1 : 0; }); }
  /* 1つのデータを種類 c で分ける（年越し：joya・hatsu など）。d.views[c] の設定を重ね、行・場所・予定はその種類だけ */
  function view(d, c) {
    if (!c) return d; var o = {}, k, v = (d.views || {})[c] || {}, f = function (x) { return x.c === c; };
    for (k in d) o[k] = d[k]; for (k in v) o[k] = v[k];
    o.items = (d.items || []).filter(f); o.spots = (d.spots || []).filter(f); o.program = (d.program || []).filter(f); o.flash = v.flash; return o;
  }
  /* いま・次（予定表から。now=0 は HTML に残す分＝残り時間を書かない） */
  function cur(d, now) { var P0 = d.program || [], c = P0.filter(function (p) { return now && P(p.s) <= now && now < P(p.e) && !p.x; }), n = P0.filter(function (p) { return !p.x && (now ? P(p.s) > now : 1) && p.k !== 'p'; }); return { c: c, n: n[0] }; }
  /* ふだんの札の文。[[この時刻から, 文], …] なら、過ぎた物の一番新しい文 */
  function bef(d, now) { var b = d.before; if (!Array.isArray(b)) return b; var x = b[0][1]; b.forEach(function (y) { if (now && y[0] && P(y[0]) <= now) x = y[1]; }); return x; }
  function flash(d, now) {
    var L = last(d), f = null, i, over = now && d.until && now > P(d.until), q = cur(d, now), h = '', w = [];
    for (i = 0; i < L.length; i++) if (L[i].big) { f = L[i]; break; }
    if (d.flash && d.flash.x) f = { x: d.flash.x, t: d.flash.t, d: d.flash.d, s: d.flash.s || 'h' };
    if (f && now && !over && now - P(f.d + 'T' + f.t + ':00+09:00') > 20 * 36e5) f = null;
    h += '<p class="jkc-fl-l">' + esc(over || d.done ? d.overL || '結果' : d.flashL || '速報') + '<small>' + (f ? dl(f.d) + ' ' + tm(f.t) + '・' + (f.sl || LB[f.s]) : esc(!SIX || /^\d{4}年/.test(d.updated || '') ? d.updated : new Date(Date.now() + 324e5).getUTCFullYear() + '年' + (d.updated || '')) + ' 現在') + '</small></p>';
    h += '<p class="jkc-fl-x">' + esc(f ? f.x : bef(d, now)) + '</p>';
    if (!over && !d.done) {
      if (q.c.length) { var A = q.c.slice().reverse(); w.push('<span class="jkc-w on"><b class="jkc-on">いまの時間の予定</b> <span class="jkc-wt">' + A.slice(0, 4).map(function (p) { return esc(p.n) + (ad(p) ? '' : '（' + hm(p.s) + '〜' + (p.o ? '' : hm(p.e)) + '）'); }).join('、') + (A.length > 4 ? '、ほか' + (A.length - 4) + 'か所' : '') + '</span></span>'); }
      if (q.n) w.push('<span class="jkc-w nx"><b class="jkc-nxl">次</b> <span class="jkc-wt"><span class="jkc-wd">' + dl(q.n.s.slice(0, 10)) + (ad(q.n) ? '' : ' ' + hm(q.n.s)) + '</span> ' + esc(q.n.n) + '</span>' + (now ? ' <b class="jkc-cd">あと' + nm(rest(P(q.n.s) - now, now)) + '</b>' : '') + '</span>');
    }
    return h + (w.length ? '<p class="jkc-fl-n">' + w.join('') + '</p>' : '');
  }
  /* 12/25 p.h（馬の名前など）がある行は2行に分け、名前の途中で折らない */
  function nm2(p) { var h = p.h; if (!h || p.n.slice(-h.length) !== h) return esc(p.n); return '<span style="display:block;word-break:keep-all">' + esc(p.n.slice(0, -h.length)) + '</span><span style="display:block;white-space:nowrap">' + esc(h) + '</span>'; }
  function today(d, now) {
    var days = [], by = {}, t = now ? ymd(now) : '', o = '', k;
    (d.program || []).forEach(function (p) { var x = p.s.slice(0, 10); if (!by[x]) { by[x] = []; days.push(x); } by[x].push(p); });
    if (!days.length) return '<p class="jkc-say">予定の時刻は、公式の発表待ちです。</p>'; /* 12/25 予定が1件も無い日（年末年始など）で止まらない */
    k = days.indexOf(t) >= 0 ? t : days.filter(function (x) { return x > t; })[0] || days[days.length - 1];
    if (!now) k = days[0]; if (d.main && by[d.main] && (!now || t < d.main)) k = d.main;
    function tb(x, go) {
      return '<table class="jkc-tb"><thead><tr><th scope="col">時刻</th><th scope="col">内容</th><th scope="col">いま</th></tr></thead><tbody>' + by[x].filter(function (p) { return !go || P(p.e) > now; }).map(function (p) {
        var s = P(p.s), e = P(p.e), st = p.x ? p.x : !now ? '予定' : now < s ? (s - now < 864e5 ? 'あと' + rest(s - now, now) : '予定') : now < e ? '予定の時間' : p.r ? '終了' : '予定の時間が過ぎた';
        return '<tr class="' + (now && s <= now && now < e ? 'on' : now && now >= e ? 'ok' : '') + (p.k === 'p' ? ' pr' : '') + '"><td>' + (ad(p) ? '終日' : hm(p.s) + (p.o ? '〜' : '〜' + hm(p.e))) + '</td><td><b>' + nm2(p) + '</b>' + (p.m ? '<small>' + esc(p.m) + '</small>' : '') + '</td><td>' + esc(st) + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    /* 12/25 d.openAll＝どの日も折らない。今日より前の日は下に回す */
    if (d.openAll) return days.filter(function (x) { return !(t && x < t); }).concat(days.filter(function (x) { return t && x < t; })).map(function (x) { return '<h3>' + dl(x) + (x === t ? '＝今日' : t && x < t ? '（終わった日）' : '') + '</h3>' + tb(x); }).join('');
    var y = now && k === t ? days.filter(function (x) { return x < t && by[x].some(function (p) { return P(p.e) > now; }); }).pop() : ''; /* 夜中：前の日の続きも開いておく */
    if (y) o += '<h3>' + dl(y) + ' から続いている予定</h3>' + tb(y, 1);
    o += '<h3>' + dl(k) + (k === t ? '＝今日' : '') + '</h3>' + tb(k);
    days.forEach(function (x) { if (x !== k) o += '<details data-k="pd' + x + '"><summary>' + dl(x) + ' の予定' + (t && x < t ? '（終わった日）' : '') + '</summary>' + tb(x) + '</details>'; });
    return o;
  }
  /* 12/25 行の写真（12点目）：行に ph がある時だけ出す。印は class="jk-ph"。写真を付けるのは photo/ph.js */
  var PCSS = '<style>.jk-ph{margin:8px 0 6px;padding:0;max-width:520px}.jk-ph>a{display:block;border-radius:8px;overflow:hidden;cursor:zoom-in;text-decoration:none}.jk-ph img{display:block;width:100%;height:auto;margin:0;border:0;border-radius:0;aspect-ratio:16/9;object-fit:cover}.jk-ph figcaption{margin:5px 0 0;padding:0;background:none;color:inherit;font-size:.8rem!important;font-weight:400;line-height:1.5!important;text-align:left}.jk-ph small{display:block;font-size:.72rem!important;font-weight:400;line-height:1.5!important;overflow-wrap:anywhere}.jk-ph small a{color:inherit;text-decoration:underline}@media(min-width:760px){li.jk-hp{display:flow-root!important}.jk-ph{float:right;width:220px;margin:2px 0 4px 18px}.jk-ph img{aspect-ratio:3/2}li.jk-hp .jkc-x,li.jk-hp .jkc-vs{overflow:hidden}li.jk-hp>.jkc-u{display:inline!important;margin-right:.8em}}</style>';
  function pho(p) { return p && p.src ? '<figure class="jk-ph"><a href="' + esc(p.src) + '"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" width="' + +p.w + '" height="' + +p.h + '" loading="lazy" decoding="async"></a><figcaption>' + esc(p.alt) + '<small>写真：' + esc(p.cr) + (p.lic ? '・' + (p.url ? '<a href="' + esc(p.url) + '" rel="noopener">' + esc(p.lic) + '</a>' : esc(p.lic)) : '') + '</small></figcaption></figure>' : ''; }
  /* 1行。みんなの声（・で始まる行）は1つずつ吹き出しに分ける（12/22 まで画面の部品がやっていた事を、Google が読む形でも同じに） */
  /* 12/25 行の左を、時刻の代わりに「種類の言葉と小さな線の絵」にする（行に ic がある時だけ・神社の初詣の編集部の行） */
  var RIC = {"clock":"<circle cx=\"12\" cy=\"12\" r=\"9\" class=\"f\"/><path d=\"M12 7v5l3.5 2.2\"/>","train":"<rect x=\"5\" y=\"3\" width=\"14\" height=\"14\" rx=\"3\"/><rect x=\"5\" y=\"6\" width=\"14\" height=\"5\" rx=\"0\" class=\"f\"/><path d=\"M8.5 14h.01M15.5 14h.01M8 17l-2.5 4M16 17l2.5 4M7 19h10\"/>","bus":"<rect x=\"4\" y=\"4\" width=\"16\" height=\"13\" rx=\"2.5\"/><rect x=\"4\" y=\"7\" width=\"16\" height=\"5\" rx=\"0\" class=\"f\"/><path d=\"M7.5 14.5h.01M16.5 14.5h.01M7 17v2.5M17 17v2.5\"/>","car":"<path d=\"M3 17v-4l2-5a2.2 2.2 0 0 1 2-1.4h10A2.2 2.2 0 0 1 19 8l2 5v4z\" class=\"f\"/><path d=\"M3.6 12.5h16.8M7 14.8h.01M17 14.8h.01M6 17v2M18 17v2\"/>","road":"<path d=\"M8 4L3 21h18L16 4z\" class=\"f\"/><path d=\"M12 5v2.5M12 11v3M12 17.5V21\"/>","walk":"<circle cx=\"13\" cy=\"4.3\" r=\"1.9\" class=\"f\"/><path d=\"M12.5 8.5L10 14l3.5 2.5L15 21.5M10 14l-1.5 3.5L6 21M12.5 8.5L8.5 10 7.5 13M12.5 8.5L15 11.5l3 .8\"/>","toilet":"<circle cx=\"6.5\" cy=\"5\" r=\"2\"/><circle cx=\"17.5\" cy=\"5\" r=\"2\"/><path d=\"M4 10h5v5.5H8V21H5v-5.5H4z\" class=\"f\"/><path d=\"M17.5 9.5l3.2 7H19V21h-3v-4.5h-1.7zM12 3v18\"/>","yen":"<circle cx=\"12\" cy=\"12\" r=\"9\" class=\"f\"/><path d=\"M8.5 7l3.5 5 3.5-5M12 12v5.5M9 12.5h6M9 15h6\"/>","gift":"<rect x=\"4\" y=\"11\" width=\"16\" height=\"10\" rx=\"1\" class=\"f\"/><path d=\"M3 7.5h18V11H3zM12 7.5V21M12 7.5C10 7.5 7 6.5 7.5 4.5S11 3.5 12 7.5c1-4 4-5 4.5-3S14 7.5 12 7.5z\"/>","bell":"<path d=\"M6 17V11a6 6 0 0 1 12 0v6z\" class=\"f\"/><path d=\"M4.5 17h15M12 5V2.5M12 17v3.5M10 20.5h4\"/>","torii":"<path d=\"M2.5 4.5c6 1.3 13 1.3 19 0l-.5 3c-6 1-12 1-18 0z\" class=\"f\"/><path d=\"M4.5 11h15M7 7.9V21M17 7.9V21M12 8.3V11\"/>","pen":"<path d=\"M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z\" class=\"f\"/><path d=\"M14 6.5L17.5 10\"/>","cal":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2.5\"/><rect x=\"3\" y=\"5\" width=\"18\" height=\"5\" rx=\"2.5\" class=\"f\"/><path d=\"M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17.5h2\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"9\" class=\"f\"/><path d=\"M12 11v6M12 7.5v.01\"/>","pine":"<path d=\"M8 21V9l3-3v15zM13 21V11l3-3v13z\" class=\"f\"/><path d=\"M4 21h16M5 17c-1.5-2-1.5-4 0-6M19 17c1.5-2 1.5-4 0-6\"/>","fire":"<path d=\"M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.5-6 1.5 1 2 2 2 3.5C12 10 12.500 7 12 3z\" class=\"f\"/>","omamori":"<path d=\"M8 8h8l1.500 3v10h-11V11z\" class=\"f\"/><path d=\"M10 8c-2-6 6-6 4 0M9.500 14h5M9.500 17h5\"/>","ofuda":"<path d=\"M8 3h8l1 3v15H7V6z\" class=\"f\"/><path d=\"M12 8v9M10 10h4\"/>"};
  var ICSS = '<style>.jkc .jkc-log li b.jkc-t.jk-icb{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}.jk-ic{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.jk-ic .f{fill:currentColor;fill-opacity:.18}.jk-icb small{font-size:.72rem;line-height:1.3}</style>';
  function row(i, D) {
    var x = String(i.x), v = [], a;
    if (i.s === 'm' && /(^|\n)\s*・/.test(x)) { a = x.split('\n'); v = a.filter(function (z) { return /^\s*・/.test(z); }); x = a.filter(function (z) { return !/^\s*・/.test(z); }).join('\n'); }
    return '<li data-k="' + esc(i.d + i.t + i.s + String(i.x).slice(0, 12)) + '" class="i-' + esc(i.s) + (i.big ? ' big' : '') + (i.ph ? ' jk-hp' : '') + '">' + (i.ic && RIC[i.ic] ? '<b class="jkc-t jk-icb"><svg class="jk-ic" viewBox="0 0 24 24" aria-hidden="true">' + RIC[i.ic] + '</svg><small>' + esc(i.tl) + '</small>' : '<b class="jkc-t">' + (i.tl ? (D === true ? '<small>' + dyi(i) + '</small> ' : '') + esc(i.tl) : i.nt && !i.sh ? (D === true ? '<small>' + dyi(i) + '</small> ' : '') + (i.nt === 2 ? '確認日' : '公表日') : (D === true ? '<small>' + dyi(i) + '</small> ' : '') + (i.about ? nm(+i.t.slice(0, 2)) + '時ごろ' : nm(tm(i.t))))) + '</b>' + (i.p ? '<b class="jkc-p">' + esc(i.p) + '</b>' : '') + '<span class="jkc-s jkc-' + esc(i.s) + '">' + (i.ic || LB[i.s] === i.p ? '' : i.p === '予想の時刻' ? 'ファンの予想サイトから' : i.sl || LB[i.s] || '') + '</span>' + pho(i.ph) + (x ? '<span class="jkc-x' + (v.length && x.trim() === 'X に書かれた声です。' ? ' x0' : '') + '">' + esc(x) + '</span>' : '') + (v.length ? '<span class="jkc-vs">' + v.map(function (z) { return '<span class="jkc-v">' + esc(z.replace(/^\s*・\s*/, '')) + '</span>'; }).join('') + '</span>' + (v.length > 3 ? '<button type="button" class="jkc-mv" hidden>ほかの声を見る（あと' + (v.length - 3) + '）</button>' : '') : '') + (i.u ? '<a class="jkc-u" href="' + esc(i.u) + '" rel="noopener">' + esc(i.un || '元の公式ページ') + '</a>' : '') + (i.l && !(typeof location === 'object' && location.pathname === i.l[0]) ? '<a class="jkc-u jkc-in" href="' + esc(i.l[0]) + '">' + esc(i.l[1]) + '</a>' : '') + '</li>';
  }
  function log(d, now, N) { var h = log0(d, now, N); if (h.indexOf('class="jk-ic"') > -1) h += ICSS; return h.indexOf('class="jk-ph"') < 0 ? h : h + PCSS; }
  function log0(d, now, N) {
    var L = last(d), o = '';
    /* 12/22 声を確かめたが足す物が無かった時も、いつ見たかを出す（止まって見えないように） */
    var v = L.filter(function (i) { return i.s === 'm'; })[0], k = d.chk;
    if (!N && k && !(d.until && now > P(d.until)) && v && k.d + k.t > v.d + v.t && !/^(kk-(?!jieitai|kouka)|cn-hatsumode-|hb-)/.test(d.id)) o = '<p class="jkc-nt">みんなの声は、' + dl(k.d) + ' ' + tm(k.t) + 'に確かめました。それより後に足せる新しい声は、まだありません。</p>';
    /* 12/25 運営者「トップの実況は10行以上」：N 行を全部見える形で出し、N が10以上（トップ）の時は、その後の30行を折りたたみ1つに入れる */
    if (N) { var one = function (i) { return row(i, i.d !== ymd(now || Date.now())); }, rest = N < 10 ? [] : L.slice(N, N + 30); return (N < 10 ? '' : '<style>.jv.jv.jv.jv-t [data-part=top] ol.jkc-log>li:nth-child(n){display:list-item}.jv.jv.jv.jv-t [data-part=top] ol.jkc-log>li:nth-child(n+4):not(:last-child):after{display:block}</style>') + '<ol class="jkc-log">' + L.slice(0, N).map(one).join('') + '</ol>' + (rest.length ? '<details class="jkc-old" data-k="old10"><summary>前の記録を見る（あと' + rest.length + '件）</summary><ol class="jkc-log">' + rest.map(one).join('') + '</ol></details>' : ''); }
    /* 会社の公演の一覧（12/23）：d.next＝これからの公演（近い順・先の日付なので行とは別に持つ）、行の sh＝これまでの公演（新しい順・はじめは12件）。ほかの行は下に日ごと */
    if (d.next || L.some(function (i) { return i.sh; })) {
      var t0 = ymd(now || Date.now()), t1 = ymd((now || Date.now()) + 864e5), nx = (d.next || []).filter(function (i) { return (i.e || i.d) >= t0; }), ps = L.filter(function (i) { return i.sh; }), li = function (i) { return row(i, true); }; L = L.filter(function (i) { return !i.sh; });
      if (nx.length) o += '<h3 class="jkc-d">これからの公演（近い順）</h3><ol class="jkc-log">' + nx.map(function (i) { var y = {}, k; for (k in i) y[k] = i[k]; y.tl = i.d === t0 ? 'きょう' : i.d < t0 ? '期間中' : i.d === t1 ? 'あす' : 'これから'; return row(y); }).join('') + '</ol>';
      if (ps.length) o += '<h3 class="jkc-d">これまでの公演（新しい順・' + ps.length + '件）</h3><ol class="jkc-log">' + ps.slice(0, 10).map(li).join('') + '</ol>' + (ps.length > 10 ? '<details data-k="shmore"><summary>これまでの公演を全部見る（あと' + (ps.length - 10) + '件）</summary><ol class="jkc-log">' + ps.slice(10).map(li).join('') + '</ol></details>' : '');
      if (L.length) o += '<h3 class="jkc-d">お知らせとみんなの声（新しい順）</h3>'; else return o;
    }
    /* 12/24 18:36 運営者「10個ぐらいを表示・それ以上は折りたたむ（ロボットからは見える）・ほかのサイトも同じ」：新しい10行だけ見せ、残りは1つの折りたたみに入れる。行は HTML に全部残す（前の「当日は全部表示」「all:1」は、この決まりで終わり） */
    var TEN = 10;
    function days2(A) {
      var by = {}, ds = [], z = ''; A.forEach(function (i) { if (!by[i.d]) { by[i.d] = []; ds.push(i.d); } by[i.d].push(i); });
      ds.forEach(function (x) { z += '<h3 class="jkc-d">' + dh(x, by[x]) + '</h3>' + all(by[x]); }); return z;
    }
    function all(A) {
      var g = [], hr = A.length > 11, z = ''; A.forEach(function (i) { var h = !hr || i.nt || i.tl ? '' : +i.t.slice(0, 2) + '時台', w = g[g.length - 1]; if (!w || w[0] !== h) g.push(w = [h, []]); w[1].push(i); });
      g.forEach(function (w) { z += (w[0] ? '<h4 class="jkc-jd">' + nm(w[0]) + '</h4>' : '') + '<ol class="jkc-log jkc-all">' + w[1].map(function (i) { return row(i); }).join('') + '</ol>'; }); return z;
    }
    o += days2(L.slice(0, TEN)) + (L.length > TEN ? '<details class="jkc-old" data-k="old10"><summary>前の記録を見る（あと' + (L.length - TEN) + '件）</summary>' + days2(L.slice(TEN)) + '</details>' : '');
    return L.length ? o : '<p>まだ行はありません。</p>';
  }
  /* 表の1マスが自分のサイトへのリンク1つだけの時は、リンクとして出す（12/22 まで <a href…> の字がそのまま見えていた） */
  function lnk(c) { var m = /^<a href="(\/[^"<>]*)">([^<>]+)<\/a>$/.exec(String(c)); return m ? '<a href="' + esc(m[1]) + '">' + esc(m[2]) + '</a>' : esc(c); }
  function tables(d) {
    return (d.tables || []).map(function (g) {
      var seg = (g.segs || []).filter(function (s) { return s.rows && s.rows.length; });
      var o = '<section class="jkc-g" data-k="g' + esc(g.id) + '"><h3 id="jk-' + esc(g.id) + '">' + esc(g.n) + '</h3>';
      if (!seg.length) return o + '<p class="jkc-wait">' + esc(g.wait) + '</p></section>';
      seg.forEach(function (s, k) {
        var t = '<p class="jkc-cap"><b>' + esc(s.n) + '</b> <span class="jkc-st ' + esc(s.st) + '">' + esc(s.lb || { order: '滑走順', live: '途中の順位', done: '結果' }[s.st] || '') + '</span><small>' + esc(s.at || '') + ' 確認</small></p><table class="jkc-tb jkc-rs"><thead><tr>' + s.cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
        function tr(r) { return '<tr data-k="' + esc(g.id + s.id + r[1]) + '">' + r.map(function (c, j) { return '<td>' + (j === 1 ? (s.href && s.href[c] ? '<a href="' + esc(s.href[c]) + '">' + esc(c) + '</a>' : '<b>' + lnk(c) + '</b>') : lnk(c)) + '</td>'; }).join('') + '</tr>'; }
        var top = s.rows.slice(0, g.top || 12), old = s.rows.slice(g.top || 12);
        t += top.map(tr).join('') + '</tbody></table>' + (old.length ? '<details data-k="' + esc(g.id + s.id) + 'old"><summary>13番目から全部見る（あと' + old.length + '）</summary><table class="jkc-tb jkc-rs"><tbody>' + old.map(tr).join('') + '</tbody></table></details>' : '');
        o += k ? '<details data-k="' + esc(g.id + s.id) + '"><summary>' + esc(s.n) + 'を見る</summary>' + t + '</details>' : t;
      });
      return o + (g.u ? '<p class="jkc-src">出典：<a href="' + esc(g.u) + '" rel="noopener">' + esc(g.un) + '</a></p>' : '') + '</section>';
    }).join('');
  }
  function tv(d, now) {
    var A = d.tv || [], on = A.filter(function (x) { return now && P(x.s) <= now && now < P(x.e); }), nx = A.filter(function (x) { return !now || P(x.s) > now; }), o = '';
    function li(x) { return '<li><b>' + dl(x.s.slice(0, 10)) + ' ' + (ad(x) ? '終日' : hm(x.s) + '〜' + (x.o ? '' : hm(x.e))) + '</b> <span class="jkc-ch">' + esc(x.ch) + '</span> ' + esc(x.n) + '</li>'; }
    if (on.length) o += '<p class="jkc-cap"><b class="jkc-on">いま放送・配信の時間</b></p><ul class="jkc-tv">' + on.map(li).join('') + '</ul>';
    if (nx.length) o += '<p class="jkc-cap"><b>これからの放送・配信</b></p><ul class="jkc-tv">' + nx.slice(0, 6).map(li).join('') + '</ul>' + (nx.length > 6 ? '<details data-k="tvmore"><summary>このあとも全部見る（あと' + (nx.length - 6) + '件）</summary><ul class="jkc-tv">' + nx.slice(6).map(li).join('') + '</ul></details>' : '');
    return o || '<p>予定していた放送・配信の時間は終わりました。</p>';
  }
  /* 場所ごとの今：開いている時間（hours は上から順に当てはまる物）と、公式の混み具合（now） */
  function hol(x) { var w = new Date(x + 'T00:00:00Z').getUTCDay(); return w === 0 || w === 6 ? 'h' : 'w'; }
  function hrs(s, x, m) { return (s.hours || []).filter(function (h) { return x >= h.f && x <= h.t && (!h.w || h.w === hol(x)) && (!h.a || m >= +h.a.slice(0, 2) * 60 + +h.a.slice(3)); })[0]; }
  function spots(d, now) {
    var x = now ? ymd(now) : (d.at || '').slice(0, 10) || d.from.slice(0, 10), m = now && jst(now).getUTCHours() * 60 + jst(now).getUTCMinutes(), pre = d.spotsFrom && x < d.spotsFrom; if (pre) { x = d.spotsFrom; m = 0; }
    function mn(t) { return +t.slice(0, 2) * 60 + +t.slice(3); }
    function t2(t) { return +t.slice(0, 2) + ':' + t.slice(3); }
    function cell(h) { return h ? '<b>' + (h.x ? esc(h.x) : h.all ? '一日中' : h.z ? t2(h.c) + 'まで' : h.s ? t2(h.o) + 'から' : t2(h.o) + '〜' + (h.n ? '夜どおし' : h.c > '24:00' ? '翌' + (+h.c.slice(0, 2) - 24) + ':' + h.c.slice(3) : t2(h.c))) + '</b>' + (h.m ? '<small>' + esc(h.m) + '</small>' : '') : '—'; }
    var x2 = pre && new Date(Date.parse(x + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);
    return (d.groups || [{ id: '', n: '' }]).map(function (g) {
      var A = (d.spots || []).filter(function (s) { return !g.id || s.g === g.id; });
      return (g.n ? '<h3>' + esc(g.n) + '</h3>' : '') + '<table class="jkc-tb jkc-sp' + (pre ? ' jkc-sp2' : '') + '"><thead><tr><th scope="col">場所</th><th scope="col">' + (now && !pre ? '今日の時間' : dl(x)) + '</th><th scope="col">' + (pre ? dl(x2) : 'いま') + '</th></tr></thead><tbody>' + A.map(function (s) {
        var h = hrs(s, x, m), on = g.on || '開いている時間', st, c = '', v = s.now, gone = s.last && x > s.last;
        if (pre) st = s.stop ? esc(s.stop) : cell(hrs(s, x2, 0));
        else if (s.stop) { st = esc(s.stop); c = 'ng'; }
        else if (!h) st = gone ? '終わりました' : '今日は予定なし';
        else if (h.x || !now) st = '—';
        else if (h.all) { st = on; c = 'on'; }
        else if (h.z) { if (m < mn(h.c)) st = t2(h.c) + 'に閉まる'; else st = '今日は終わった時間'; }
        else { var o = mn(h.o), e = mn(h.c); if (m < o) st = 'あと' + rest((o - m) * 6e4) + (h.v || g.v || 'で開く'); else if (h.s) st = '開く時刻は過ぎた'; else if (m < e) { st = on; c = 'on'; if (h.e && m >= mn(h.e)) st = '入場は終わった時間'; else if (e - m <= 60 && !h.n) st = 'あと' + (e - m) + '分で終わり'; } else st = '今日は終わった時間'; }
        if (v && now && now - P(v.at) < 2 * 36e5 && now >= P(v.at)) st += '<span class="jkc-lv">' + esc(v.x) + '<small>公式・' + hm(v.at) + '更新</small></span>';
        return '<tr class="' + c + '" data-k="sp' + esc(s.id) + '"><td><a href="' + esc(s.u) + '" rel="noopener">' + esc(s.n) + '</a><small>' + esc(s.a) + '</small></td><td>' + cell(h) + (s.last ? '<small>最後の日 ' + dl(s.last) + '</small>' : '') + '</td><td>' + st + '</td></tr>';
      }).join('') + '</tbody></table>';
    }).join('') + '<p class="jkc-nt">' + (pre ? '' : '「いま」は、公式に出ている時間とくらべた目安です。') + '時間は' + esc(d.spotsAt) + 'に、' + esc(d.spotsBy || '各会場') + 'の公式ページで確かめました（場所の名前から公式へ進めます）。</p>';
  }
  function mini(d, now) { return '<div class="jkc-fl">' + flash(d, now) + '</div>' + log(d, now, 2) + '<p class="jkc-go"><a href="' + esc(d.url) + '">▶ ' + esc(d.go || '実況と結果を全部見る') + '</a></p>'; }
  function top(d, now) { return '<div class="jkc-fl">' + flash(d, now) + '</div>' + log(d, now, d.topN || 10); }
  var R = { top: top, flash: flash, today: today, log: log, tables: tables, tv: tv, spots: spots, mini: mini };
  if (typeof module !== 'undefined' && module.exports) { module.exports = { R: R, view: view, hrs: hrs, LB: LB, dl: dl, last: last }; return; }
  /* 画面：data-jk="行事の id" の箱。data-part が無い物は小さい入口 */
  var box = [].slice.call(document.querySelectorAll('[data-jk]')), D = {}, ids = [], was = {}, REV = {}; /* 12/24 rev＝作りを直した時だけ変える数。開いたままの画面が読み直す */
  if (!box.length || G.__jkc) return; G.__jkc = 1;
  box.forEach(function (b) { var i = b.getAttribute('data-jk'); if (ids.indexOf(i) < 0) ids.push(i); });
  function draw() {
    var now = Date.now();
    box.forEach(function (b, n) {
      var d = D[b.getAttribute('data-jk')], p = b.getAttribute('data-part') || 'mini'; if (!d) return; d = view(d, b.getAttribute('data-c'));
      if (p === 'mini' && d.from && (now < P(d.from) || now > P(d.until) + (d.tail || 0) * 864e5)) { b.hidden = true; return; } b.hidden = false;
      var h = R[p](d, now); if (h !== was[n]) { if (G.__jkMorph) G.__jkMorph(b, h); else b.innerHTML = h; was[n] = h; }
    });
  }
  function say(ok, d) { var e = document.getElementById('jkc-say'), j = jst(Date.now()), z = function (x) { return (x < 10 ? '0' : '') + x; }; if (e) e.textContent = ok ? '最後に直した時刻 ' + d.updated + '（' + j.getUTCHours() + ':' + z(j.getUTCMinutes()) + ' に読み直しました・開いたままで自動で新しくなります）' : 'つながりません。自動でやり直します'; }
  function load() {
    if (document.hidden) return;
    ids.forEach(function (i) {
      fetch('/jikkyo/' + i + '.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (!j || j.id !== i) throw 0; if (REV[i] === undefined) REV[i] = j.rev || 0; else if ((j.rev || 0) !== REV[i] && !/^(TEXTAREA|INPUT)$/.test((document.activeElement || {}).tagName || '')) { location.reload(); return; } D[i] = j; (G.__jkKeep || function (f) { f(); })(function () { draw(); say(1, j); }); }).catch(function () { say(0); });
    });
  }
  /* 12/24 PC の2列：10行に折りたたんで左の列が短くなった時、投票の箱を左の下へ移して空きをなくす（スマホはそのまま） */
  function bal() {
    var l = document.querySelector('.jv-w>.jv-l'), r = document.querySelector('.jv-w>.jv-r'), v = document.getElementById('jv-vote'); if (!l || !r || !v || v.parentNode !== r || innerWidth < 900) return;
    var b = function (e) { var k = [].filter.call(e.children, function (x) { return x.offsetHeight; }), z = k[k.length - 1]; return z ? z.getBoundingClientRect().bottom : 0; }, a = r.getBoundingClientRect(), q = l.getBoundingClientRect();
    if (Math.abs(a.top - q.top) > 60 || b(r) - b(l) < 260) return;
    l.appendChild(v); v.style.marginTop = '26px';
  }
  /* 12/25 行の写真を押すと大きく（JS が無い時は写真だけが開く） */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.jk-ph>a'), g, f, c; if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !G.HTMLDialogElement) return; e.preventDefault();
    f = a.parentNode; g = document.createElement('dialog'); g.setAttribute('aria-label', '写真'); g.style.cssText = 'box-sizing:border-box;width:min(94vw,900px);max-width:none;max-height:94vh;margin:auto;padding:12px;border:0;border-radius:12px;overflow:auto;background:#fff;color:#16202c;font-size:15px;line-height:1.6';
    g.innerHTML = '<img src="' + esc(a.getAttribute('href')) + '" alt="" style="display:block;width:100%;max-height:72vh;object-fit:contain;border-radius:8px"><p style="margin:10px 0;color:#16202c"></p><button type="button" style="display:block;width:100%;min-height:46px;border:0;border-radius:8px;background:#16202c;color:#fff;font:inherit;font-weight:700;cursor:pointer">閉じる</button>';
    c = f.querySelector('figcaption'); g.children[1].innerHTML = c ? c.innerHTML : ''; [].forEach.call(g.querySelectorAll('p a'), function (z) { z.style.color = '#0f4c81'; }); g.addEventListener('click', function (x) { if (x.target === g || x.target.nodeName !== 'A') g.close(); }); g.addEventListener('close', function () { g.remove(); }); document.body.appendChild(g); g.showModal(); g.children[2].focus();
  });
  setTimeout(bal, 1500); setTimeout(bal, 4000);
  load(); setInterval(load, 60000); setInterval(function () { (G.__jkKeep || function (f) { f(); })(draw); }, 30000); document.addEventListener('visibilitychange', load);
})(typeof window === 'undefined' ? this : window);
