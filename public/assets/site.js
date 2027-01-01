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
  var clinic = function (d) {
    var a = C.am.uketsuke, b = C.pm.uketsuke, t = d.getHours() * 60 + d.getMinutes(), why = closed(d), n = new Date(d), tm = new Date(d);
    do n.setDate(n.getDate() + 1); while (closed(n)); tm.setDate(tm.getDate() + 1);
    var next = '次は' + (key(n) === key(tm) ? '明日、' : '') + (n.getMonth() + 1) + '月' + n.getDate() + '日(' + WD[n.getDay()] + ') ' + a[0] + 'から受付';
    if (why) return { s: 'off', head: '本日は休診です', next: next, why: why, night: 1 };
    if (t < min(a[0])) return { s: 'wait', head: a[0] + 'から受付します', next: '午前の受付は' + a[1] + 'まで', night: 1 };
    if (t < min(a[1])) return { s: 'on', head: 'ただいま受付中', next: '午前の受付は' + a[1] + 'まで' };
    if (t < min(b[0])) return { s: 'wait', head: '午後は' + b[0] + 'から', next: '午前の受付は終わりました' };
    if (t < min(b[1])) return { s: 'on', head: 'ただいま受付中', next: '午後の受付は' + b[1] + 'まで' };
    return { s: 'off', head: '本日の受付は終わりました', next: next, night: 1 };
  };
  // #iki のように、たたんである話へ直接来たときは開いておく
  var opened = function () { var e = /^#[a-z]+$/.test(location.hash) && $(location.hash); if (e && e.tagName === 'DETAILS') { e.open = true; e.scrollIntoView(); } };
  opened(); window.addEventListener('hashchange', opened);
  window.tfcStatus = clinic;
  var last = '';
  var drawStatus = function () {
    var ph = $('#outside'), hr = jst().getHours(), night = hr >= 18 || hr < 6;
    if (ph && night !== (ph.dataset.now === 'night')) { ph.dataset.now = night ? 'night' : ''; ph.src = 'assets/img/gaikan-' + (night ? 'yoru' : 'hiru') + '.jpg'; }
    var now = jst(), s = clinic(now), box = $('#status'), j = JSON.stringify(s);
    if (j !== last) {
      last = j;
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
  drawStatus(); setInterval(drawStatus, 30000);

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
