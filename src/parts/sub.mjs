// トップ以外のページの共通の形。頁頭(題名・答え・人のシルエット)、本文、右側の受付状況
import C from '../data/clinic.mjs';
import guides from '../data/guides.mjs';
import { people, ic } from './figures.mjs';
import { page, telUrl, uketsuke } from './layout.mjs';

export const T = t => `${t} | ${C.name}`;
const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
const isForm = u => /docs\.google\.com|forms\.gle|%E8%8B%B1%E6%96%87%E8%A8%BA%E6%96%AD%E6%9B%B8/.test(u);
export const rv = k => k ? ` data-rv="${k}"` : '';
export const link = ([t, u]) => `<a class="more" href="${u}"${ext(u)}>${t}${ic('right')}</a>`;

// ボタン。申し込みフォームがあるときは、押す前に注意を出す
export const btns = b => {
  if (!b || !b.length) return '';
  const f = b.find(x => isForm(x[1]));
  const note = !f ? '' : f[1] == C.forms.fever ? '<p class="fnote">【重要】問診を送っただけでは、受付は終わっていません。当院からの連絡を待たずに、必ずお電話ください。</p>' : '<p class="fnote">【重要】フォームだけでは予約になりません。送ったあと、当院からの連絡を待たずに、お電話ください。</p>' + (f[2] ? `<p class="kind">フォームの種別は<b>「${f[2]}」</b>をお選びください。</p>` : '');
  return `<div class="bs">${note}${b.map(([t, u]) => u.startsWith('tel:') ? `<a class="btn" href="${u}">${ic('tel')}<span>${t.replace('電話 ', '').replace(/(\d+-\d+-\d+)/, '<span class="nb">$1</span>')}</span></a>` : `<a class="btn line" href="${u}"${ext(u)}>${isForm(u) ? ic('paper') : ''}${t}${ic('right')}</a>`).join('')}</div>`;
};
const table = r => `<div class="tb"><table class="data">${r[0].some(Boolean) ? `<thead><tr>${r[0].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead>` : ''}<tbody>${r.slice(1).map(x => `<tr>${x.map((c, i) => i ? `<td>${/^0\d+-\d+-\d+$/.test(c) ? `<a href="${telUrl(c)}">${c}</a>` : c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const ul = l => `<ul class="li">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
export const blk = b => `<section class="bk${b.warn ? ' warn' : ''}"${b.id ? ` id="${b.id}"` : ''}><h2${rv(b.rv)}>${b.h}</h2>${b.warn ? ul(b.warn) : ''}${b.table && b.table.length ? table(b.table) : ''}${b.lead ? `<p>${b.lead}</p>` : ''}${b.ul ? ul(b.ul) : ''}${(b.p || []).map(x => `<p>${x.replace(/(0\d{2,3}-\d{3}-\d{4})/g, m => `<a href="${telUrl(m)}">${m}</a>`)}</p>`).join('')}${b.html || ''}${b.link ? `<p>${link(b.link)}</p>` : ''}</section>`;
export const steps = (s, h = '受診の順番', k) => `<section class="bk"><h2${rv(k)}>${h}</h2><ol class="steps">${s.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol></section>`;
export const cards = ids => `<ul class="cds">${ids.map(id => { const d = guides[id]; return `<li><a href="${d.url}"><b>${d.t}</b><span>${d.a.length > 58 ? d.a.slice(0, 56) + '…' : d.a}</span>${d.w ? `<i>${d.w}</i>` : ''}</a></li>`; }).join('')}</ul>`;
export const related = ids => ids && ids.length ? `<section class="bk"><h2>あわせて見る</h2>${cards(ids)}</section>` : '';

const figure = ids => `<div class="ph-m" aria-hidden="true">${ids.map(i => people.find(p => p.id == i)).map(p => `<svg viewBox="${p.box.join(' ')}" style="height:${(p.box[3] * .82).toFixed()}px;width:${(p.box[2] * .82).toFixed()}px" fill="currentColor">${p.svg}</svg>`).join('')}</div>`;
export const head = o => `<div class="ph"><div class="w ph-in"><div class="ph-t">
<nav class="bc" aria-label="現在の位置"><a href="index.html">トップ</a>${(o.crumb || []).map(c => ` <span>/</span> ${c[1] ? `<a href="${c[1]}">${c[0]}</a>` : c[0]}`).join('')}</nav>
<h1>${o.h1}</h1>${o.tag ? `<p class="tagw">${o.tag}</p>` : ''}${o.ans ? `<p class="ans"${rv(o.rv)}>${o.ans}</p>` : ''}${btns(o.b)}</div>${o.who ? figure(o.who) : ''}</div>
<svg class="ph-r" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24C180 6 330 6 520 18S840 38 1000 16V28C840 46 700 34 520 28S180 18 0 34Z"/></svg></div>`;
export const aside = `<aside class="side"><div id="status" class="status" aria-live="polite"><p class="st-main"><b class="st-head">受付時間のご案内</b><span class="st-next">木曜・日曜・祝日はお休みです</span></p>
<p class="st-info" hidden></p>
<p class="st-tel"><a class="btn" href="${telUrl(C.tel)}">${ic('tel')}${C.tel}</a></p>
<dl><dt>受付時間</dt><dd>${uketsuke.replace(' / ', '<br>')}</dd><dt>休診</dt><dd>木曜・日曜・祝日</dd></dl>
<p class="st-night" hidden><b>お急ぎのとき</b><span>${C.night.name}</span><a href="${telUrl(C.night.tel)}">${ic('tel')}${C.night.tel}</a></p>
<p class="side-l"><a class="more" href="access.html">時間と行き方${ic('right')}</a></p></div></aside>`;
// o.body:本文 o.wide:右側の受付状況を出さない
export const sub = o => page({ path: o.path, title: T(o.title || o.h1), desc: o.desc, cls: 'subp', body: `${head(o)}<div class="w ${o.wide ? 'wide' : 'cols'}"><div class="mainc">${o.body}</div>${o.wide ? '' : aside}</div>` });
