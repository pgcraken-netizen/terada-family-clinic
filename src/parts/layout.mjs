// 全ページ共通の枠(ヘッダー、フッター、スマホ下部のボタン、構造化データ)
import C from '../data/clinic.mjs';
import S from '../data/site.mjs';
import { mark, ic } from './figures.mjs';

export const telUrl = n => 'tel:' + n.replace(/-/g, '');
const span = (a, s = '〜') => a.join(s);
export const uketsuke = `${span(C.am.uketsuke)} / ${span(C.pm.uketsuke)}`;
export const shinryo = `${span(C.am.shinryo)} / ${span(C.pm.shinryo)}`;
const pad = t => t.padStart(5, '0');

const ld = {
  '@context': 'https://schema.org', '@type': 'MedicalClinic', name: `${C.corp} ${C.name}`, alternateName: C.en,
  telephone: '+81-' + C.tel.slice(1), faxNumber: '+81-' + C.fax.slice(1),
  address: { '@type': 'PostalAddress', postalCode: C.zip, addressRegion: C.pref, addressLocality: C.city, streetAddress: C.street, addressCountry: 'JP' },
  openingHoursSpecification: [C.am, C.pm].map(x => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].filter((_, i) => !C.weeklyClosed.includes(i)), opens: pad(x.shinryo[0]), closes: pad(x.shinryo[1]) })),
  sameAs: [C.facebook],
};

export const page = ({ path, title, desc, body, cls = '' }) => {
  const R = path.includes('/') ? '../' : '';
  const nav = S.menu.map(([t, x], i) => typeof x === 'string'
    ? `<li><a class="top" href="${x}">${t}</a></li>`
    : `<li class="has"><button type="button" class="top" aria-expanded="false" aria-controls="sub${i}">${t}${ic('down')}</button><ul id="sub${i}" class="sub">${x.map(([a, b]) => `<li><a href="${b}">${a}</a></li>`).join('')}</ul></li>`).join('');
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">${S.noindex ? '\n<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="assets/img/mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&family=Klee+One:wght@600&display=swap">
<link rel="stylesheet" href="assets/site.css">
<script>(function(h){h.classList.add('js');try{if(localStorage.getItem('tfc-size')=='l')h.classList.add('lg')}catch(e){}(window.tfcFit=function(){h.classList.toggle('burger',innerWidth/(h.classList.contains('lg')?1.18:1)<1260)})();addEventListener('resize',tfcFit)})(document.documentElement)</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="${cls}">
<a class="skip" href="#main">本文へ進む</a>
<header id="hd"><div class="hd-in">
<a class="logo" href="index.html">${mark()}<span><small>${C.corp}</small><b>${C.name}</b><small class="en" lang="en">${C.en}</small></span></a>
<p class="tag">0歳から100歳以上まで<br>家族みんなの「かかりつけ医」</p>
<p class="hd-tel"><a href="${telUrl(C.tel)}">${ic('tel')}${C.tel}</a><small>受付 ${uketsuke}</small></p>
<p class="hd-btn"><a class="pill" href="access.html">${ic('pin')}<span>アクセス</span></a><a class="pill line" href="search.html">${ic('search')}<span>探す</span></a></p>
<button type="button" class="mbtn" aria-expanded="false" aria-controls="nav">${ic('menu')}${ic('close')}<span>メニュー</span></button>
<nav id="nav" aria-label="メニュー"><ul class="menu">${nav}</ul>
<div class="size" role="group" aria-label="文字の大きさ"><span>文字</span><button type="button" data-size="m" aria-pressed="true">標準</button><button type="button" data-size="l" aria-pressed="false">大きく</button></div></nav>
</div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer><svg class="wave" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path fill="#cfe7a6" d="M0 40C260 -20 460 90 760 60S1240 0 1440 50V110H0Z"/><path fill="#a9dcf3" d="M0 76C220 40 420 100 700 84S1180 20 1440 70V110H0Z"/><path fill="#14224d" d="M0 98C300 74 640 112 900 98S1300 74 1440 92V111H0Z"/></svg>
<div class="ft"><div class="w ft-in">
<div><p class="ft-name"><small>${C.corp}</small>${C.name}</p><p>〒${C.zip} ${C.city}${C.street}</p><p>電話 <a href="${telUrl(C.tel)}">${C.tel}</a><br>FAX ${C.fax}</p><p>受付 ${uketsuke}<br>診療 ${shinryo}<br>休診 木曜・日曜・祝日、12/29〜1/3、8/13〜15</p></div>
<div class="ft-night"><h2>休日・夜間に具合が悪いとき</h2><p>${C.night.name}<br>(${C.night.dept})</p><p><a class="big" href="${telUrl(C.night.tel)}">${C.night.tel}</a></p><p>${C.night.hours.replace(' / ', '<br>')}</p><p>意識がない、息が苦しいなど、命に関わるときは <a href="tel:119">119番</a> へ</p></div>
<nav aria-label="主なページ"><h2>主なページ</h2><ul>${[['年齢から探す', 'age.html'], ['熱・せき・下痢のとき', 'fever.html'], ['診療・予防接種の一覧', 'guide/index.html'], ['ワクチン一覧', 'vaccines.html'], ['ご家族の相談', 'family.html'], ['時間・行き方', 'access.html'], ['院内掲示', 'notices/index.html'], ['採用', 'recruit.html'], ['プライバシーポリシー', 'privacy.html'], ['English', 'en.html'], ['Facebook', C.facebook]].map(([a, b]) => `<li><a href="${b}"${/^http/.test(b) ? ' target="_blank" rel="noopener"' : ''}${a == 'English' ? ' lang="en"' : ''}>${a}</a></li>`).join('')}</ul></nav>
</div></div></footer>
<nav class="dock" aria-label="よく使うボタン"><a href="${telUrl(C.tel)}">${ic('tel')}電話</a><a href="access.html">${ic('cal')}時間・地図</a><a href="search.html">${ic('search')}探す</a><a href="search.html#chat">${ic('chat')}質問する</a></nav>
<script src="assets/data.js"></script><script src="assets/site.js"></script><script src="assets/docs.js"></script><script src="assets/find.js"></script>
</body></html>`;
  // 下の階層のページでは、サイト内へのリンクの頭に ../ を付ける
  return R ? html.replace(/(href|src)="(?!https?:|tel:|mailto:|#|data:)/g, `$1="${R}`) : html;
};
