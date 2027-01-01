// トップページの本文
import C from '../data/clinic.mjs';
import { people, ic } from './figures.mjs';
import { telUrl, uketsuke } from './layout.mjs';

// 年齢と横位置の対応(帯の左端0〜右端100)。人・丸印・つまみ・札のすべてがこの対応で並ぶ。
// pc は6枚の札の中心に合わせ、sp は8人を等間隔に置く
const six = n => +(n / 6 * 100).toFixed(2);
export const axis = {
  pc: [[0, six(.5)], [3, six(1.2)], [8, six(1.8)], [25, six(2.2)], [40, six(2.8)], [60, six(3.5)], [78, six(4.5)], [90, six(5.5)], [100, six(5.9)]],
  sp: [...people.map((p, i) => [p.age, (i + .5) * 12.5]), [100, 98]],
};
// 帯の曲線。上端からの高さ(60の枠の中)
export const curve = t => +(42 - 24 * Math.sin(Math.PI * Math.min(1, t * .92))).toFixed(2);
const thick = t => t < .9 ? 5 + 9 * Math.sin(Math.PI * t * .9) : Math.max(.5, 5 + 9 * Math.sin(Math.PI * .81) * 1) * (1 - t) / .1 + .5;
const band = (() => { const T = [...Array(41)].map((_, i) => i / 40), p = (t, s) => `${t * 1000} ${(curve(t) + s * thick(t) / 2).toFixed(1)}`; return 'M' + T.map(t => p(t, -1)).join('L') + 'L' + T.reverse().map(t => p(t, 1)).join('L') + 'Z'; })();
const col = ['#3c9b4e', '#33a067', '#239a80', '#1787a8', '#2a7dbd', '#4a7ac4', '#6a76c6', '#7a70c2'];

const cards = [['乳児健診', '4か月・10か月', 'guide/baby.html', 'g'], ['予防接種', '定期・任意', 'vaccines.html', 'g'], ['一般診療', 'かぜ・胃腸・けがなど', 'first.html', 'b'], ['生活習慣病', '高血圧・糖尿病など', 'guide/life.html', 'b'], ['もの忘れ相談', '認知機能の検査・相談', 'guide/memory.html', 'v'], ['訪問診療', 'ご自宅での診療', 'guide/home.html', 'v']];
const needs = [['cal', '今日、受診したい', '何時までに行けばいいか、行き方', 'access.html'], ['paper', '初めて受診する', '来院の前に確かめること、持ち物', 'first.html'], ['family', '家族のもの忘れを相談したい', 'ご家族だけでもどうぞ', 'guide/memory.html'], ['home', '自宅での診療について知りたい', '通院がむずかしい方の訪問診療', 'guide/home.html'], ['syringe', '予防接種・健診を受けたい', 'お子さんから大人まで', 'vaccines.html'], ['check', '健康診断・診断書を頼みたい', '先にフォーム、そのあと電話', 'guide/checkup.html'], ['plane', '渡航前の予防接種を受けたい', '先にフォーム、そのあと電話', 'guide/travel.html'], ['globe', '英文診断書が必要', '先にフォーム、そのあと電話', 'guide/english.html']];
const leaf = (x, y, r, s, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${c}" d="M0 0C10 -16 34 -18 50 -4C36 12 12 14 0 0Z"/>`;
const L = ['#8cc152', '#a9d36f', '#c4e396', '#6eb93c'];
const leaves = `<g>${[[20, 10, 40, 1.1, 0], [60, 4, 70, .9, 1], [2, 50, 20, 1, 2], [40, 48, 60, 1, 3], [8, 92, 35, 1.1, 1], [96, 14, 30, .8, 2], [6, 138, 60, .9, 0], [48, 100, 85, .7, 2], [2, 180, 30, .8, 1]].map(a => leaf(a[0], a[1], a[2], a[3], L[a[4]])).join('')}</g>`;

export const river = `<div class="river" id="river">
<svg class="band" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rv"><stop offset="0" stop-color="#b5d96a"/><stop offset=".3" stop-color="#6cbf6a"/><stop offset=".55" stop-color="#35a9b5"/><stop offset=".75" stop-color="#4d9fdc"/><stop offset="1" stop-color="#9a8fdc"/></linearGradient></defs><path fill="url(#rv)" d="${band}"/></svg>
<div class="track" id="track">
<input type="range" id="age" min="0" max="100" value="50" aria-label="ご家族の年齢" aria-valuetext="まだ選んでいません"><span class="thumb" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg><b></b></span></div>
${people.map((p, i) => { const a = axis.pc.find(x => x[0] == p.age)[1], b = axis.sp[i][1]; return `<button type="button" class="man" data-age="${p.age}" aria-pressed="false" aria-label="${p.name} ${p.age}歳" style="--x:${a};--y:${curve(a / 100)};--sx:${b};--sy:${curve(b / 100)};--w:${p.box[2]};--h:${p.box[3]};color:${col[i]}"><svg viewBox="${p.box.join(' ')}" aria-hidden="true" fill="currentColor">${p.svg}</svg><i></i></button>`; }).join('')}
<p class="ends" aria-hidden="true"><span>0歳</span><span>100歳以上</span></p>
</div>`;

export const homeBody = news => `
<section class="hero">
<div class="photo"><img id="outside" src="assets/img/gaikan-hiru.jpg" width="1593" height="1062" alt="てらだファミリークリニックの外観。紺と白の建物" fetchpriority="high"></div>
<svg class="leaves" viewBox="0 0 160 230" aria-hidden="true">${leaves}</svg>
<div class="w">
<p class="hand"><span>生まれてから、ずっと。</span><span>このまちで、家族の健康を支える</span><svg viewBox="0 0 450 24" aria-hidden="true"><path d="M4 8C30 26 60 20 120 14S330 2 446 8" fill="none" stroke="#6eb93c" stroke-width="3" stroke-linecap="round"/></svg></p>
<h1><span><em><i>0</i>歳</em>から</span><span><em><i>100</i>歳以上</em>まで</span></h1>
<p class="lead"><span>世代をこえて、ひとりの医師が診る</span> <span>かかりつけ医です。</span></p>
<div class="status" id="status" aria-live="polite">
<p class="st-main"><b class="st-head">受付時間のご案内</b><span class="st-next">木曜・日曜・祝日はお休みです</span></p>
<p class="st-time"><b>受付時間</b><span>${uketsuke.split(' / ').map(x => `<span class="nb">${x}</span>`).join('<br><i> / </i>')}</span></p>
<p class="st-tel"><a class="btn" href="${telUrl(C.tel)}">${ic('tel')}<span><small>お電話はこちら</small>${C.tel}</span></a></p>
<p class="st-info" hidden></p>
<p class="st-links"><a href="fever.html">${ic('thermo')}熱・せきのある方へ</a><a href="guide/night.html">${ic('moon')}夜間・休日の相談先</a></p>
<p class="st-night" hidden><b>お急ぎのとき</b><span>${C.night.name}<small>${C.night.hours}</small></span><a href="${telUrl(C.night.tel)}">${ic('tel')}${C.night.tel}</a></p>
</div>
<p class="dept"><b>診療科目</b><span>${C.departments.map((x, i, a) => `<span class="nb">${x}${i < a.length - 1 ? '・' : ''}</span>`).join('')} <small class="nb">${C.departmentsNote}</small></span></p>
</div></section>

<section class="ages" aria-labelledby="ages-h"><svg class="hill" viewBox="0 0 1440 270" preserveAspectRatio="none" aria-hidden="true"><path fill="#f0f7e0" d="M0 170C160 110 330 120 520 190S900 262 1080 210 1330 120 1440 150V270H0Z"/><path fill="#e4f1cb" d="M0 214C140 168 260 190 420 230S700 268 800 270H0Z"/></svg><svg class="tree" viewBox="0 0 130 190" aria-hidden="true"><path d="M62 188L64 96M64 140L46 116M64 126L84 104" stroke="#b79f78" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#a9d36f"><circle cx="64" cy="48" r="34"/><circle cx="34" cy="80" r="27"/><circle cx="95" cy="80" r="27"/></g><g fill="#c4e396"><circle cx="50" cy="58" r="22"/><circle cx="84" cy="54" r="18"/><circle cx="66" cy="86" r="22"/></g></svg><div class="w">
<h2 id="ages-h">ご家族の年齢を選んでください</h2><p class="ages-p">人を押すか、つまみを左右に動かすと、その年齢で受けられることが出ます。</p>
${river}
<div class="result" id="result" aria-live="polite" hidden></div>
<ul class="six">${cards.map(c => `<li><a class="c-${c[3]}" href="${c[2]}"><b>${c[0]}</b><span>${c[1]}</span></a></li>`).join('')}</ul>
</div></section>

<section class="how" aria-label="受け方"><div class="w"><ul>
<li>${ic('tel')}<p>子どもの定期予防接種・乳児健診は<b>お電話でご予約ください</b></p></li>
<li>${ic('family')}<p>一般診療は<b>予約不要です</b><small>受付時間内に直接ご来院ください</small></p></li>
<li>${ic('thermo')}<p>熱・せき・下痢のある方は<b>来院前にご連絡ください</b></p></li>
</ul></div></section>

<section class="needs"><div class="w"><h2>どんなご用件ですか?</h2><ul>${needs.map((n, i) => `<li><a href="${n[3]}">${ic(n[0])}<span><b>${n[1]}</b><small>${n[2]}</small></span>${ic('right')}</a></li>`).join('')}</ul></div></section>

<section class="doctor"><div class="w">
<figure data-rv="photo"><img src="assets/img/incho.jpg" width="900" height="1125" loading="lazy" alt="院長 寺田寛"></figure>
<div><h2>ひとりの医師が、<br>家族を診る</h2>
<blockquote><p>何科を受診すればいいか迷うときも、お気軽にご相談ください。</p><footer>院長 寺田 寛</footer></blockquote>
<div class="doc-t"><p>内科も、外科も、小児科も。赤ちゃんの健診から、親御さんのもの忘れの相談、通院がむずかしくなってからの訪問診療まで、同じ医師が続けて診ます。</p><p>専門の治療が必要なときは、連携する病院へご紹介します。</p></div>
<p><a class="more" href="doctor.html">院長紹介を見る${ic('right')}</a></p></div>
</div></section>

<section class="rooms"><div class="w">
<div class="rooms-t"><h2>靴のまま入れる、<br>新しい院内</h2><p data-rv="moved">2022年11月に新しくなった建物です。熱やせきのある方の入口は、ほかの方と別になっています。</p><p><a class="more" href="clinic.html">院内のようすを見る${ic('right')}</a></p></div>
<ul>${[['machiai.png', '待合室', '木の梁が見える待合室'], ['shinsatsu.png', '診察室', '診察用のベッドと机のある診察室'], ['watari.png', '渡り廊下', '院長の故郷、壱岐の写真が並ぶ渡り廊下']].map(r => `<li><img src="assets/img/${r[0]}" width="317" height="211" loading="lazy" alt="${r[2]}"><p>${r[1]}</p></li>`).join('')}</ul>
</div></section>

<section class="info"><div class="w">
<div class="news"><h2>お知らせ</h2><ul id="news" data-max="3">${news.map(n => `<li data-start="${n.start}" data-end="${n.end}"${n.rv ? ` data-rv="${n.rv}"` : ''}><a href="${n.url}"><time datetime="${n.start}">${n.start.replace(/-0?/g, '.')}</time><b>${n.t}</b><span>${n.d}</span></a></li>`).join('')}</ul><p><a class="more" href="news.html">お知らせ一覧${ic('right')}</a></p></div>
<div class="time"><h2>時間と行き方</h2>
<table><thead><tr><th scope="col">受付</th>${[1, 2, 3, 4, 5, 6, 0].map(d => `<th scope="col" data-d="${d}">${'日月火水木金土'[d]}</th>`).join('')}</tr></thead><tbody>${[C.am, C.pm].map(x => `<tr><th scope="row">${x.uketsuke.join('〜')}</th>${[1, 2, 3, 4, 5, 6, 0].map(d => C.weeklyClosed.includes(d) ? `<td class="x" data-d="${d}">休</td>` : `<td data-d="${d}"><span class="o"></span><span class="vh">受付</span></td>`).join('')}</tr>`).join('')}</tbody></table>
<p class="time-n">診療は <span class="nb">${C.am.shinryo.join('〜')}</span> と <span class="nb">${C.pm.shinryo.join('〜')}</span> です。祝日、夏季、年末年始もお休みです。</p>
<ul class="way" data-rv="parking">${C.access.map(a => `<li>${a}</li>`).join('')}</ul>
<p class="time-b"><a class="btn" href="${C.map}" target="_blank" rel="noopener">${ic('pin')}地図を開く</a><a class="more" href="access.html">くわしい行き方${ic('right')}</a></p></div>
</div></section>`;
