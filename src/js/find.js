/* 検索とチャット。どちらも assets/docs.js の案内だけを使い、AIや外部への送信は使わない。C案の find() を引き継いだもの */
(function () {
  'use strict';
  var T = window.TFC, C = T.clinic, D = window.TFC_DOCS, H = document.documentElement, BY = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = $('link[href$="assets/site.css"]').getAttribute('href').replace('assets/site.css', '');
  var TEL = ['tel:' + C.tel.replace(/-/g, ''), C.tel];
  // 要素を作る。文字は textContent で入れるので、入力された言葉がタグとして働くことはない
  var el = function (tag, p) {
    var e = document.createElement(tag), k;
    for (k in p || {}) k === 'text' ? e.textContent = p[k] : k === 'on' ? e.addEventListener('click', p[k]) : e.setAttribute(k, p[k]);
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) e.appendChild(typeof arguments[i] === 'string' ? document.createTextNode(arguments[i]) : arguments[i]);
    return e;
  };
  // ひらがなとカタカナ、全角と半角の違いをそろえる
  var nz = function (s) { return s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt() - 96); }).replace(/[\s、。?!・「」()〜ー\-]/g, ''); };
  D.forEach(function (d) { BY[d.id] = d; d._t = nz(d.t); d._k = d.k.split(' ').map(nz).filter(Boolean); d._b = nz(d.a + d.x); });
  var EMG = /胸が(痛|苦|締)|胸の痛|意識|けいれん|痙攣|ひきつけ|ろれつ|呂律|まひ|麻痺|息が(でき|苦し|止)|息苦し|呼吸(困難|が苦|が止)|血が止まら|大量に?(の)?(血|出血)|倒れ|アナフィラキシー|激しい頭痛|ぐったり/;
  var SOS = /死にたい|自殺|消えたい|しにたい|死のう|生きていたくない|自分を傷つけ|リストカット/;
  // 意識・まひなどの言葉があっても、急病ではない使い方
  var SAFE = /ポリオ|小児まひ|無呼吸/;
  var FILL = /(について|教えて|ください|下さい|したい|ですか|ますか|のですが|んですけど|どうしたら|どうすれば|いいですか|知りたい|お願い(します)?)/g;
  // 言い回しごとの決まり。[言葉の形, 先に出す案内]
  var RULE = [
    [/夜中|深夜|真夜中|夜間/, 'night'], [/(休日|日曜|祝日|休み|夜|時間外).*(熱|痛|具合|急|けが|吐|受診|診て)/, 'night'],
    [/(家|自宅|うち)(まで|に)?.*(来て|きて|往診|訪問)/, 'home'], [/検便/, 'checkup'],
    [/(仕事|会社|通勤|職場).*(けが|怪我|ケガ|切っ|転)/, 'rousai'],
    [/(接種|注射|ワクチン)(の|した)?(あと|後|日)/, 'aftervac'],
    [/(親|母|父|祖母|祖父|おばあ|おじい).*(忘れ|認知|ぼけ)/, 'memory'],
    [/(子|こども|赤ちゃん|あかちゃん|娘|息子|孫).*(熱|吐|せき|咳|発疹|下痢)/, 'kid']
  ];
  var find = function (q) {
    var s = nz(q), f = nz(q.replace(FILL, '')) || s, bg = [], i;
    if (!f) return [];
    var ok = f.length > 2 || f.length > 1 && /[^ぁ-ん]/.test(f), Q = q.normalize('NFKC');
    for (i = 0; i < f.length - 1; i++) if (/[^ぁ-ん]/.test(f.slice(i, i + 2))) bg.push(f.slice(i, i + 2));
    var hit = RULE.filter(function (r) { return r[0].test(Q); }).map(function (r) { return r[1]; });
    return D.map(function (d) {
      var n = 0;
      d._k.forEach(function (k) { if (s.indexOf(k) >= 0) n += k.length * 3 + (k === f ? 6 : 0); else if (ok && k.indexOf(f) >= 0) n += f.length * 2; });
      if (ok && d._t.indexOf(f) >= 0) n += f.length * 4;
      if (ok && d._b.indexOf(f) >= 0) n += f.length * 1.5;
      if (bg.length) n += bg.filter(function (b) { return d._t.indexOf(b) >= 0 || d._k.some(function (k) { return k.indexOf(b) >= 0; }); }).length / f.length * 4;
      if (hit.indexOf(d.id) >= 0) n += 60 - hit.indexOf(d.id) * 15;
      return { d: d, n: n };
    }).filter(function (x) { return x.n >= 2; }).sort(function (a, b) { return b.n - a.n; });
  };
  window.tfcFind = function (q) { return find(q).map(function (x) { return x.d.id; }); };

  var isForm = function (u) { return /docs\.google\.com|%E8%8B%B1%E6%96%87%E8%A8%BA%E6%96%AD%E6%9B%B8/.test(u); };
  var btn = function (t, u, line) {
    var a = el('a', { 'class': 'btn' + (line ? ' line' : ''), href: /^(https?:|tel:)/.test(u) ? u : root + u, text: t.replace(/^電話 /, '電話する ') });
    if (/^http/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; } return a;
  };
  var fnote = function (b) { return b && isForm(b[1]) ? el('p', { 'class': 'fnote', text: b[1] === C.forms.fever ? '問診を送ったあと、当院からの連絡を待たずに、必ずお電話ください。' : (b[2] ? '種別は「' + b[2] + '」を選びます。' : '') + 'フォームを送ったあと、当院からの連絡を待たずに、お電話ください。' }) : null; };
  var emg = function (q) {
    var s = q.normalize('NFKC');
    if (SOS.test(s)) return el('div', { 'class': 'emg', role: 'alert' }, el('b', { text: 'つらい気持ちを、ひとりで抱えないでください' }), el('p', { text: 'よりそいホットラインは24時間、無料で話を聞いてくれます。命の危険がせまっているときは119番へ。' }), el('div', { 'class': 'bs' }, btn('0120-279-338 に電話する', 'tel:0120279338'), btn('119番に電話する', 'tel:119', 1)));
    if (EMG.test(s) && !SAFE.test(s)) return el('div', { 'class': 'emg', role: 'alert' }, el('b', { text: '急に始まった、強い、ふだんと違う。そんなときは119番へ' }), el('p', { text: '落ち着いている場合も、来院の前にお電話ください。' }), el('div', { 'class': 'bs' }, btn('119番に電話する', 'tel:119'), btn(TEL[1], TEL[0], 1)));
    return null;
  };
  var status = function () { var s = window.tfcStatus(new Date(Date.now() + (new Date().getTimezoneOffset() + 540) * 6e4)); return s.head + '。' + s.next + '。'; };

  /* ---- 検索ページ ---- */
  var out = $('#out');
  if (out) {
    var inp = $('#q'), all = $('#all'), url = new URL(location.href);
    var card = function (d) { return el('li', {}, el('a', { href: root + d.u }, el('b', { text: d.t }), el('span', { text: d.a.length > 58 ? d.a.slice(0, 56) + '…' : d.a }), d.w ? el('i', { text: d.w }) : null)); };
    var grid = function (L) { var u = el('ul', { 'class': 'cds' }); L.forEach(function (x) { u.appendChild(card(x.d)); }); return u; };
    var go = function () {
      var q = inp.value.trim(), h = q ? find(q) : [], e = q ? emg(q) : null;
      out.textContent = ''; all.hidden = !!q;
      if (!q) return;
      if (e) { out.appendChild(e); if (SOS.test(q)) return; h = h.filter(function (x) { return x.d.id !== 'first'; }); }
      if (!h.length) {
        if (e) return;
        out.appendChild(el('div', { 'class': 'none' }, el('h2', { text: '「' + q + '」に合う案内は見つかりませんでした' }), el('p', { text: '別の言葉で探すか、お電話でお尋ねください。何科か迷う症状は、そのままお越しいただいてかまいません。' }), el('div', { 'class': 'bs' }, btn(TEL[1], TEL[0]))));
        all.hidden = false; return;
      }
      var t = h[0], d = t.d, b = (d.b || [])[0], rest = h.slice(1).filter(function (x) { return x.n >= Math.max(3, Math.min(t.n, 40) * .18); }).slice(0, 7);
      out.appendChild(el('div', { 'class': 'top1' }, el('p', { 'class': 'lb', text: 'いちばん近い案内' }), el('h2', {}, el('a', { href: root + d.u, text: d.t })), d.w ? el('p', { 'class': 'tagw', text: d.w }) : null, el('p', { text: (d.id === 'time' ? status() : '') + d.a }), fnote(b), el('div', { 'class': 'bs' }, btn('くわしく見る', d.u), b ? btn(b[0], b[1], 1) : null)));
      if (rest.length) { out.appendChild(el('h2', { 'class': 'rest', text: 'ほかの候補' })); out.appendChild(grid(rest)); }
      out.appendChild(el('p', { 'class': 'askb' }, el('button', { type: 'button', 'class': 'btn line', text: 'チャットで続けて聞く', on: function () { ask(q); } })));
    };
    var tm; inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { go(); try { history.replaceState(null, '', inp.value.trim() ? '?q=' + encodeURIComponent(inp.value.trim()) : location.pathname); } catch (e) { } }, 150); });
    $('.sf').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(tm); go(); });
    [].forEach.call(document.querySelectorAll('.pop a'), function (a) { a.addEventListener('click', function (e) { e.preventDefault(); inp.value = a.textContent; inp.dispatchEvent(new Event('input')); }); });
    inp.value = url.searchParams.get('q') || ''; go();
  }

  /* ---- チャット ---- */
  var WHO = {
    '赤ちゃん': [['熱がある、機嫌が悪い', 'kid'], ['予防接種', 'kidvac'], ['乳児健診', 'baby'], ['予防接種のあとの過ごし方', 'aftervac']],
    '子ども': [['熱・せき・下痢', 'kid'], ['けが・やけど', 'wound'], ['予防接種', 'kidvac'], ['学校を休む期間', 'absence']],
    '自分': [['熱・せき・下痢', 'fever'], ['からだの不調', 'first'], ['血圧・血糖・コレステロール', 'life'], ['胃カメラ・検査', 'egd'], ['健康診断・診断書', 'checkup'], ['ワクチン', 'vaccines']],
    '親': [['もの忘れ', 'memory'], ['通院がむずかしい', 'home'], ['帯状疱疹ワクチン', 'shingles'], ['肺炎球菌ワクチン', 'pneumo'], ['家族だけで相談したい', 'family']]
  };
  var box, log, ci, opener, fab, name = 'ご案内';
  var say = function (who) { var m = el('div', { 'class': 'm ' + who }), i; for (i = 1; i < arguments.length; i++) if (arguments[i]) m.appendChild(typeof arguments[i] === 'string' ? el('p', { text: arguments[i] }) : arguments[i]); log.appendChild(m); log.scrollTop = who === 'u' ? log.scrollHeight : m.offsetTop - 12; };
  var chips = function (L) {
    [].forEach.call(log.querySelectorAll('.qs'), function (x) { x.remove(); });
    var c = el('div', { 'class': 'qs' });
    L.forEach(function (x) { c.appendChild(el('button', { type: 'button', text: x[0], on: function () { say('u', x[0]); c.remove(); x[1](); focus(); } })); });
    log.appendChild(c); var b = log.querySelectorAll('.m.b'); b = b[b.length - 1]; if (b) log.scrollTop = b.offsetTop - 12;
  };
  var end = function () { return [['ほかのことを聞く', askWho], ['いま受付していますか', function () { docSay('time'); }]]; };
  var askWho = function () { say('b', 'どなたのことですか?'); chips(Object.keys(WHO).map(function (w) { return [w, function () { say('b', w === '自分' ? 'どんなご用件ですか?' : w + 'のことですね。どんなご用件ですか?'); chips(WHO[w].map(function (x) { return [x[0], function () { docSay(x[1]); }]; }).concat([['選び直す', askWho]])); }]; })); };
  var docSay = function (id, rest) {
    var d = BY[id], b = (d.b || [])[0], bring = (d.l || [])[0];
    say('b', el('b', { text: d.t }), d.w ? el('p', { 'class': 'tagw', text: d.w }) : null, (id === 'time' ? status() : '') + d.a, fnote(b), el('div', { 'class': 'bs' }, btn('くわしく見る', d.u), b ? btn(b[0], b[1], 1) : null));
    chips((rest || []).map(function (x) { return [BY[x].t, function () { docSay(x); }]; }).concat(bring ? [['持ち物は?', function () { var u = el('ul', { 'class': 'li' }); bring[1].forEach(function (t) { u.appendChild(el('li', { text: t })); }); say('b', 'お持ちいただくものです。', u); chips(end()); }]] : [], end()));
  };
  var reply = function (q) {
    var e = emg(q), h;
    if (e) { say('b', e); return chips(end()); }
    h = find(q);
    if (!h.length) {
      if (/今日|きょう|明日|あした|いま|今/.test(q)) return docSay('time');
      say('b', 'ぴったりの案内が見つかりませんでした。別の言葉で聞いていただくか、お電話でお尋ねください。', el('div', { 'class': 'bs' }, btn(TEL[1], TEL[0]), btn('案内の一覧を見る', 'guide/index.html', 1)));
      return chips(end());
    }
    if ((h[0].n < 5 || /^(わくちん|予防接種|注射|検査|健診|検診|書類|肺炎球菌)$/.test(nz(q))) && h.length > 1) { say('b', 'どれが近いですか?'); return chips(h.slice(0, 5).map(function (x) { return [x.d.t, function () { docSay(x.d.id); }]; }).concat([['選び直す', askWho]])); }
    docSay(h[0].d.id, h.slice(1, 3).filter(function (x) { return x.n >= h[0].n * .45; }).map(function (x) { return x.d.id; }));
  };
  // スマホでは入力欄に自動で入らない(キーボードが画面をふさぐため)
  var focus = function () { (matchMedia('(pointer:fine)').matches ? ci : log).focus({ preventScroll: true }); };
  var open = function (from) {
    opener = from || fab; H.classList.remove('open'); box.hidden = false; H.classList.add('chat'); fab.setAttribute('aria-expanded', 'true');
    if (!log.firstChild) { say('b', '受診や予防接種のご案内をします。' + status()); askWho(); }
    focus();
  };
  var shut = function (back) { if (box.hidden) return; box.hidden = true; H.classList.remove('chat'); fab.setAttribute('aria-expanded', 'false'); if (back) (opener && opener.offsetParent ? opener : $('.dock a:last-child').offsetParent ? $('.dock a:last-child') : fab).focus(); };
  var ask = function (q) { open(document.activeElement); say('u', q); [].forEach.call(log.querySelectorAll('.qs'), function (x) { x.remove(); }); reply(q); };
  var svg = function (sel) { return $(sel).cloneNode(true); };
  log = el('div', { 'class': 'log', role: 'log', 'aria-live': 'polite', tabindex: '0', 'aria-label': 'やりとり' });
  ci = el('input', { type: 'text', placeholder: '例: 熱がある', autocomplete: 'off', maxlength: '120', 'aria-label': '質問を入力' });
  var f = el('form', { 'class': 'cf' }, ci, el('button', { 'class': 'btn', text: '送る' }));
  f.addEventListener('submit', function (e) { e.preventDefault(); var q = ci.value.trim(); if (q) { ci.value = ''; ask(q); } });
  box = el('section', { id: 'bot', role: 'dialog', 'aria-label': name, hidden: '' },
    el('div', { 'class': 'bh' }, svg(T.character === 'trio' ? '.logo .mark' : '.dock a:last-child .ic'), el('b', { text: name }), el('button', { type: 'button', text: '閉じる', on: function () { shut(1); } })),
    log, f, el('p', { 'class': 'pv', text: '自動の案内です。診断はしません。お名前や生年月日は入れないでください。' }));
  fab = el('button', { type: 'button', 'class': 'fab', 'aria-expanded': 'false', 'aria-controls': 'bot', on: function () { box.hidden ? open(fab) : shut(1); } }, svg('.dock a:last-child .ic'), el('span', { text: '質問する' }));
  document.body.appendChild(box); document.body.appendChild(fab);
  // 受付状況の電話番号に「質問する」が重なるときは、横へよける
  var tick, dodge = function () {
    tick = 0; fab.style.right = ''; if (!fab.offsetParent && getComputedStyle(fab).display === 'none') return;
    var f = fab.getBoundingClientRect(), side = $('.side .status'), c = side || $('.status'); if (!c) return;
    var s = c.getBoundingClientRect();
    if (s.bottom < f.top - 8 || s.top > f.bottom + 8 || s.right < f.left) return;
    if (side) fab.style.right = Math.round(innerWidth - s.left + 12) + 'px'; else { var L = innerWidth; [].forEach.call(c.querySelectorAll('.st-night a'), function (n) { var q = n.getBoundingClientRect(); if (q.width && q.bottom > f.top - 8 && q.top < f.bottom + 8) { L = Math.min(L, q.left); fab.style.right = Math.round(innerWidth - L + 12) + 'px'; } }); }
  };
  var later = function () { if (!tick) tick = requestAnimationFrame(dodge); };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); setTimeout(dodge, 0); addEventListener('load', later); if (document.fonts) document.fonts.ready.then(later);
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href$="#chat"]'); if (a) { e.preventDefault(); box.hidden ? open(a) : shut(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { shut(1); e.stopPropagation(); } }, true);
  if (location.hash === '#chat') open(fab);
})();
