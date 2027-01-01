(function () {
  'use strict';
  var T = window.TFC, C = T.clinic, H = document.documentElement, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = $('link[href$="assets/site.css"]').getAttribute('href').replace('assets/site.css', '');
  var Q = new URLSearchParams(location.search), reviewing = Q.get('review') === '1' && !!window.TFC.review;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---- 受付状況(日本時間) ---- */
  var p2 = function (n) { return ('0' + n).slice(-2); }, WD = '日月火水木金土';
  var key = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var min = function (t) { var a = t.split(':'); return a[0] * 60 + +a[1]; };
  var jst = function () {
    // 確認用: ?review=1&now=2027-01-04T11:29 で日時を変えられる
    if (reviewing && Q.get('now')) return new Date(Q.get('now'));
    var d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 6e4);
  };
  var closed = function (d) {
    var k = key(d), w = d.getDay();
    if (C.extraClosed[k]) return C.extraClosed[k];
    for (var i = 0; i < C.seasonClosed.length; i++) { var y = C.seasonClosed[i]; if (k >= y[0] && k <= y[1]) return y[2]; }
    if (C.holidays.indexOf(k) >= 0) return '祝日のお休み';
    return C.weeklyClosed.indexOf(w) >= 0 ? WD[w] + '曜日のお休み' : '';
  };
  // 1日の受付。[開始, 終わり(分), 名前] の並び。カレンダーが読めればそれに合わせ、読めないときは data/clinic.mjs の決まりで出す
  var hm = function (m) { return Math.floor(m / 60) + ':' + p2(m % 60); };
  var cal = null, CAL = C.calendar || {};
  var name = function (m) { return m < 720 ? '午前' : '午後'; };
  // カレンダーの予定を日ごとに分ける。件名は画面に出さず、種類だけを使う
  var sortEvents = function (items) {
    var m = {}, last = '';
    var put = function (k, e) { (m[k] = m[k] || []).push(e); };
    items.forEach(function (x) {
      var s = x.summary || '', a = x.start || {}, b = x.end || {}, off = /休診|休業|休暇|休み/.test(s), on = /営業|診療|受付/.test(s);
      if (x.status === 'cancelled' || /休憩|昼休み/.test(s) || !off && !on) return;
      // 「午後休診」はその半日、「午前のみ診療」は反対の半日を休みにする
      var w = /(午前|午後)[^午、。・]*?(休|のみ|だけ)/.exec(s), half = '';
      if (w && !a.dateTime) { off = true; half = w[2] === '休' ? w[1] : w[1] === '午前' ? '午後' : '午前'; }
      var why = /夏/.test(s) ? '夏季のお休み' : /冬|年末|年始/.test(s) ? '年末年始のお休み' : /休診日/.test(s) ? '' : '臨時休診';
      var e = { off: off, half: half, why: why, extra: /臨時|祝日/.test(s) && !off, rec: /受付/.test(s) };
      var from = (a.date || a.dateTime || '').slice(0, 10), to = (b.date || b.dateTime || '').slice(0, 10), d = new Date(from + 'T00:00'), n = 0;
      if (!from) return;
      for (var k = from; n++ < 40 && (a.date ? k < to : k <= to); d.setDate(d.getDate() + 1), k = key(d)) {
        var o = {}; for (var q in e) o[q] = e[q];
        if (!a.date) { o.a = k === from ? min(a.dateTime.slice(11, 16)) : 0; o.b = k === to ? min(b.dateTime.slice(11, 16)) : 1440; }
        put(k, o); if (!off && k > last) last = k;
      }
    });
    return { m: m, last: last };
  };
  var dayOf = function (d) {
    var k = key(d), why = closed(d), ev = cal && cal.m[k] || [], ons = ev.filter(function (e) { return !e.off && e.a != null; }), offs = ev.filter(function (e) { return e.off; });
    var std = [[min(C.am.uketsuke[0]), min(C.am.uketsuke[1])], [min(C.pm.uketsuke[0]), min(C.pm.uketsuke[1])]];
    var extra = ons.some(function (e) { return e.extra; });
    // お休みの日の「臨時診療」は、毎週の「休診日」より優先する
    if (why && extra) { ons = ons.filter(function (e) { return e.extra; }); offs = offs.filter(function (e) { return e.why; }); }
    if (why && !extra) return { ss: [], why: (offs.filter(function (e) { return e.why && !e.half && e.a == null; })[0] || {}).why || why, exc: !!C.extraClosed[k] || C.seasonClosed.some(function (y) { return k >= y[0] && k <= y[1]; }) };
    // 診療の予定から受付時間を出す。午前は30分前から、終わりはどちらも30分前まで
    var ss = ons.map(function (e) { return e.rec ? [e.a, e.b] : [e.a < 720 ? e.a - 30 : e.a, e.b - 30]; }).sort(function (x, y) { return x[0] - y[0]; });
    var inCal = cal && k < cal.last; if (!ss.length && !inCal) ss = std;
    var exc = JSON.stringify(ss) !== JSON.stringify(std), w = ss.length ? '' : '臨時休診';
    offs.forEach(function (e) {
      var a = e.a, b = e.b; if (a == null) { a = e.half === '午後' ? 720 : 0; b = e.half === '午前' ? 720 : 1440; }
      w = w || e.why || '臨時休診'; exc = true; var r = [];
      ss.forEach(function (s) {
        if (b <= s[0] || a >= s[1] + 30) return r.push(s);
        if (a > s[0] && a - 30 > s[0]) r.push([s[0], Math.min(s[1], a - 30)]);
        if (b < s[1]) r.push([Math.max(b, s[0]), s[1]]);
      }); ss = r;
    });
    return { ss: ss, why: ss.length ? '' : w || '休診', exc: exc, part: exc && ss.length };
  };
  var clinic = function (d) {
    var t = d.getHours() * 60 + d.getMinutes(), D = dayOf(d), ss = D.ss, n = new Date(d), tm = new Date(d), c = 0;
    do n.setDate(n.getDate() + 1); while (!dayOf(n).ss.length && ++c < 60); tm.setDate(tm.getDate() + 1);
    var next = c > 59 ? '次の受付日はお電話でお尋ねください' : '次は' + (key(n) === key(tm) ? '明日、' : '') + (n.getMonth() + 1) + '月' + n.getDate() + '日(' + WD[n.getDay()] + ') ' + hm(dayOf(n).ss[0][0]) + 'から受付';
    if (!ss.length) return { s: 'off', head: '本日は休診です', next: next, why: D.why, night: 1 };
    var am = ss.some(function (s) { return s[0] < 720; }), pm = ss.some(function (s) { return s[1] > 720; });
    for (var i = 0; i < ss.length; i++) {
      var s = ss[i], nm = name(s[0]), rest = nm === '午前' && !pm ? '。午後は休診です' : '';
      if (t < s[0]) return i ? { s: 'wait', head: nm + 'は' + hm(s[0]) + 'から', next: name(ss[i - 1][0]) + 'の受付は終わりました' } : { s: 'wait', head: (am ? '' : '午後') + hm(s[0]) + 'から受付します', next: am ? nm + 'の受付は' + hm(s[1]) + 'まで' + rest : '午前は休診です', night: 1 };
      if (t < s[1]) return { s: 'on', head: 'ただいま受付中', next: nm + 'の受付は' + hm(s[1]) + 'まで' + rest };
    }
    return { s: 'off', head: '本日の受付は終わりました', next: next, night: 1 };
  };
  // 14日先までの、いつもと違う休みや時間。同じ理由が続く日はまとめる
  var soon = function (now) {
    var r = [], d = new Date(now), md = function (x) { return (x.getMonth() + 1) + '月' + x.getDate() + '日(' + WD[x.getDay()] + ')'; };
    for (var i = 0; i < 15; i++, d.setDate(d.getDate() + 1)) {
      var D = dayOf(d), l = r[r.length - 1]; if (!D.exc) continue;
      if (D.part) { r.push({ t: md(d) + 'の受付は ' + D.ss.map(function (s) { return hm(s[0]) + '〜' + hm(s[1]); }).join('、') }); continue; }
      if (l && l.why === D.why && l.i === i - 1) { l.i = i; l.t = l.f + 'から' + md(d) + 'まで ' + l.why; } else r.push({ i: i, why: D.why, f: md(d), t: md(d) + ' ' + D.why });
    }
    return r.slice(0, 2).map(function (x) { return x.t; });
  };
  // アクセスのページの「今月と来月の診療日」
  var drawMonths = function (now) {
    var box = $('#months'); if (!box) return; box.textContent = ''; box.hidden = false;
    for (var m = 0; m < 2; m++) {
      var f = new Date(now.getFullYear(), now.getMonth() + m, 1), tb = document.createElement('table'), cp = tb.createCaption(), h = tb.createTHead().insertRow(), bd = tb.createTBody(), tr = bd.insertRow(), x;
      cp.textContent = f.getFullYear() + '年' + (f.getMonth() + 1) + '月';
      for (x = 0; x < 7; x++) { var th = document.createElement('th'); th.scope = 'col'; th.textContent = WD[x]; h.appendChild(th); }
      for (x = 0; x < f.getDay(); x++) tr.insertCell();
      for (var mo = f.getMonth(); f.getMonth() === mo; f.setDate(f.getDate() + 1)) {
        if (!f.getDay() && tr.cells.length) tr = bd.insertRow();
        var D = dayOf(f), c = tr.insertCell(), sm = document.createElement('small'), on = D.ss.length, amo = on && D.ss.every(function (s) { return s[0] < 720; }), pmo = on && D.ss.every(function (s) { return s[0] >= 720; });
        c.textContent = f.getDate(); sm.textContent = !on ? '休' : amo ? '午前' : pmo ? '午後' : D.part ? '変更' : ''; c.appendChild(sm);
        c.className = (!on ? 'x' : D.part || amo || pmo ? 'h' : '') + (key(f) === key(now) ? ' now' : ''); if (key(f) === key(now)) c.setAttribute('aria-current', 'date');
      }
      box.appendChild(tb);
    }
  };
  // Googleカレンダーを読む。10分ごとに読み直し、読めないときは24時間以内に読んだ内容を使う
  var loadCal = function () {
    if (!CAL.key || !window.fetch) return;
    var a = new Date(Date.now() - 864e5 * 32), b = new Date(Date.now() + 864e5 * 75);
    fetch('https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(CAL.id) + '/events?singleEvents=true&orderBy=startTime&maxResults=1000&timeZone=Asia%2FTokyo&fields=items(summary,status,start,end)&timeMin=' + a.toISOString() + '&timeMax=' + b.toISOString() + '&key=' + CAL.key)
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { cal = sortEvents(j.items || []); drawStatus(); try { localStorage.setItem('tfc-cal', JSON.stringify({ at: Date.now(), c: cal })); } catch (e) { } })
      ['catch'](function () { });
  };
  if (CAL.key) { try { var old = JSON.parse(localStorage.getItem('tfc-cal')); if (old && Date.now() - old.at < 864e5) cal = old.c; } catch (e) { } }
  // #iki のように、たたんである話へ直接来たときは開いておく
  var opened = function () { var e = /^#[a-z]+$/.test(location.hash) && $(location.hash); if (e && e.tagName === 'DETAILS') { e.open = true; e.scrollIntoView(); } };
  opened(); window.addEventListener('hashchange', opened);
  window.tfcStatus = clinic;
  var last = '';
  var drawStatus = function () {
    var ph = $('#outside'), hr = jst().getHours(), night = hr >= 18 || hr < 6;
    if (ph && night !== (ph.dataset.now === 'night')) { ph.dataset.now = night ? 'night' : ''; ph.src = 'assets/img/gaikan-' + (night ? 'yoru' : 'hiru') + '.jpg'; }
    var now = jst(), s = clinic(now), box = $('#status'), td = dayOf(now), up = soon(now), j = JSON.stringify([s, td, up, key(now), cal && cal.m]);
    if (j !== last) {
      last = j; drawMonths(now);
      var inf = box && $('.st-info', box); if (inf) { inf.hidden = !up.length; inf.textContent = up.length ? 'お休みや時間の変更: ' + up.join('、') : ''; }
      if (box) { box.classList.remove('on', 'off', 'wait'); box.classList.add(s.s); $('.st-head', box).textContent = s.head; $('.st-next', box).textContent = s.next; $('.st-night', box).hidden = !s.night; }
    }
    $$('[data-d]').forEach(function (e) { e.classList.toggle('today', +e.dataset.d === now.getDay()); });
    // お知らせなど: 掲載期間の中だけ出す。data-max があれば、その件数まで
    var k = key(now), n = 0, L = $('#news'), max = L && +L.dataset.max || 99;
    $$('[data-start]').forEach(function (e) { var ok = k >= e.dataset.start && k <= e.dataset.end; if (L && L.contains(e)) ok = ok && n++ < max; e.hidden = !ok; });
    var past = $('#past'); if (past && !past.dataset.ok) { past.dataset.ok = 1; $$('#news [data-end]').forEach(function (e) { if (k > e.dataset.end) { var c = e.cloneNode(true); c.removeAttribute('data-start'); c.hidden = false; past.lastElementChild.appendChild(c); past.hidden = false; } }); }
    var nw = $('.news'); if (nw) nw.classList.toggle('none', !n);
    var cm = $('.closed-msg'); if (cm) cm.hidden = !!$('[data-start]:not([hidden])');
  };
  drawStatus(); setInterval(drawStatus, 30000); loadCal(); setInterval(loadCal, 600000);

  /* ---- ヘッダーとメニュー ---- */
  var hd = $('#hd'), nav = $('#nav'), mb = $('.mbtn');
  var onS = function () { hd.classList.toggle('sm', scrollY > 90); }; onS(); addEventListener('scroll', onS, { passive: true });
  var tops = $$('.has > button', nav);
  var closeSubs = function (x) { tops.forEach(function (b) { if (b !== x) { b.setAttribute('aria-expanded', 'false'); } }); };
  tops.forEach(function (b) {
    b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') === 'true'; closeSubs(b); b.setAttribute('aria-expanded', String(!o)); });
    b.parentNode.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !H.classList.contains('burger')) { closeSubs(b); b.parentNode.classList.add('hov'); } });
    b.parentNode.addEventListener('pointerleave', function () { b.parentNode.classList.remove('hov'); });
    b.parentNode.addEventListener('focusout', function (e) { if (!H.classList.contains('burger') && !b.parentNode.contains(e.relatedTarget)) b.setAttribute('aria-expanded', 'false'); });
  });
  var menu = function (o) { mb.setAttribute('aria-expanded', String(o)); H.classList.toggle('open', o); $('span', mb).textContent = o ? '閉じる' : 'メニュー'; };
  mb.addEventListener('click', function () { menu(mb.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) { closeSubs(); if (!mb.contains(e.target)) menu(false); } });
  addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var b = $('.has > button[aria-expanded=true]', nav); $$('.hov').forEach(function (x) { x.classList.remove('hov'); });
    if (b) { closeSubs(); b.focus(); } else if (H.classList.contains('open')) { menu(false); mb.focus(); }
  });
  addEventListener('resize', function () { if (!H.classList.contains('burger')) menu(false); });

  /* ---- 文字の大きさ ---- */
  var sizes = $$('[data-size]'), drawSize = function () { var l = H.classList.contains('lg'); sizes.forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.size === 'l') === l)); }); };
  sizes.forEach(function (b) { b.addEventListener('click', function () { H.classList.toggle('lg', b.dataset.size === 'l'); try { localStorage.setItem('tfc-size', b.dataset.size); } catch (e) { } window.tfcFit(); drawSize(); }); }); drawSize();

  /* ---- 年齢の帯 ---- */
  var at = function (a) { return T.ages.filter(function (x) { return a >= x.from && a <= x.to; }).sort(function (x, y) { return y.p - x.p; }); };
  window.tfcAges = at;
  var track = $('#track');
  if (track) {
    var rg = $('#age'), th = $('.thumb', track), res = $('#result'), men = $$('.man'), chosen = false, sp = matchMedia('(max-width:759px)');
    var ax = function () { return T.axis[sp.matches ? 'sp' : 'pc']; };
    var lerp = function (v, i, o) { var A = ax(), k = 1; if (v <= A[0][i]) return A[0][o]; while (k < A.length - 1 && v > A[k][i]) k++; var p = A[k - 1], q = A[k]; return p[o] + Math.min(1, (v - p[i]) / (q[i] - p[i])) * (q[o] - p[o]); };
    var say = function (a) { return a >= 100 ? '100歳以上' : a + '歳'; };
    var place = function () { var x = lerp(+rg.value, 0, 1); th.style.left = x + '%'; th.style.top = T.curve[Math.round(x)] + 'px'; };
    var draw = function () {
      var a = +rg.value, L = at(a); chosen = true; place();
      rg.setAttribute('aria-valuetext', say(a)); th.classList.add('set'); $('b', th).textContent = a;
      men.forEach(function (m) { m.setAttribute('aria-pressed', String(+m.dataset.age === a)); });
      res.hidden = false;
      var full = 'all' in res.dataset; res.innerHTML = '<div class="res-h"><h3><b>' + say(a) + '</b>が受けられること</h3>' + (full ? '<button type="button" class="btn line" id="to-memo">わが家のメモに足す</button>' : '<a class="more" href="' + root + 'age.html#age=' + a + '">' + (L.length > 3 ? L.length + '件すべて見る' : 'くわしく見る') + '</a>') + '</div><ul>' + L.slice(0, full ? 99 : 3).map(function (x) { return '<li><a href="' + root + (T.guides[x.guide] || x.guide + '.html') + '"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span><i>' + esc(x.way) + '</i></a></li>'; }).join('') + '</ul>';
      if (reviewing) badge(res.querySelector('h3'), 'subsidy');
    };
    var pick = function (e) { var r = track.getBoundingClientRect(), v = Math.round(lerp((e.clientX - r.left) / r.width * 100, 1, 0)); if (!chosen || v !== +rg.value) { rg.value = v; draw(); } };
    track.addEventListener('pointerdown', function (e) { if (e.button) return; track.setPointerCapture(e.pointerId); pick(e); rg.focus({ preventScroll: true }); e.preventDefault(); });
    track.addEventListener('pointermove', function (e) { if (track.hasPointerCapture(e.pointerId)) pick(e); });
    rg.addEventListener('input', draw);
    rg.addEventListener('keydown', function (e) { if (!chosen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); draw(); } });
    men.forEach(function (m) { m.addEventListener('click', function () { rg.value = m.dataset.age; draw(); }); });
    sp.addEventListener('change', place); place();
    var hash = /^#age=(\d+)/.exec(location.hash); if (hash) { rg.value = hash[1]; draw(); }
  }

  /* ---- わが家のメモ。年齢だけを、この端末の中(localStorage)に置く ---- */
  var ml = $('#memo-l');
  if (ml) {
    var KEY = 'tfc-ages', mf = $('#memo-f'), ma = $('#memo-a'), mc = $('#memo-c'), mem = [];
    try { mem = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (n) { return n === (n | 0) && n >= 0 && n <= 120; }); } catch (e) { mem = []; }
    var save = function () { try { mem.length ? localStorage.setItem(KEY, JSON.stringify(mem)) : localStorage.removeItem(KEY); } catch (e) { } };
    var drawM = function () {
      ml.innerHTML = mem.map(function (a, i) { return '<li><b>' + a + '歳</b><span>' + at(Math.min(a, 100)).slice(0, 4).map(function (x) { return '<a href="' + root + (T.guides[x.guide] || x.guide + '.html') + '">' + esc(x.memo) + '</a>'; }).join('') + '</span><button type="button" data-i="' + i + '" aria-label="' + a + '歳を消す">消す</button></li>'; }).join('') || '<li class="empty">まだ入っていません</li>';
      mc.hidden = !mem.length;
    };
    var add = function (a) { mem.push(a); mem.sort(function (x, y) { return y - x; }); if (mem.length > 12) mem.length = 12; save(); drawM(); };
    mf.addEventListener('submit', function (e) { e.preventDefault(); var a = parseInt(ma.value, 10); if (a >= 0 && a <= 120) { add(a); ma.value = ''; ma.focus(); } });
    ml.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { mem.splice(+b.dataset.i, 1); save(); drawM(); ma.focus({ preventScroll: true }); } });
    mc.addEventListener('click', function () { mem = []; save(); drawM(); ma.focus({ preventScroll: true }); });
    $('#result').addEventListener('click', function (e) { if (e.target.id === 'to-memo') { add(+$('#age').value); e.target.textContent = 'メモに足しました'; e.target.disabled = true; } });
    drawM();
  }

  /* ---- 院長の確認待ちの印(?review=1 のときだけ) ---- */
  function badge(e, id) { var s = document.createElement('span'); s.className = 'rv'; s.textContent = '院長に確認: ' + T.review[id]; e.tagName === 'IMG' ? e.insertAdjacentElement('afterend', s) : e.appendChild(s); }
  if (reviewing) $$('[data-rv]').forEach(function (e) { badge(e, e.dataset.rv); });
})();
