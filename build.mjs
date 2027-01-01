// サイトの組み立て。使い方: node build.mjs → dist/ ができる。外部パッケージは使わない。
// 公開用: node build.mjs --public → public/ ができる。院長の確認待ちの印は入らない。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import C from './src/data/clinic.mjs';
import S from './src/data/site.mjs';
import ages from './src/data/ages.mjs';
import guides from './src/data/guides.mjs';
import news from './src/data/news.mjs';
import { mark } from './src/parts/figures.mjs';
import { page } from './src/parts/layout.mjs';
import { homeBody, axis, curve } from './src/parts/home.mjs';
import { pages } from './src/parts/pages.mjs';
import extra from './src/data/extra.mjs';
import details from './src/data/details.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), src = path.join(here, 'src'), PUB = process.argv.includes('--public'), dist = path.join(here, PUB ? 'public' : 'dist'), sozai = [path.join(here, '素材'), path.join(here, '..', '素材')].find(d => fs.existsSync(d));
const rvFile = path.join(src, 'data/review.mjs'), review = !PUB && fs.existsSync(rvFile) ? (await import('./src/data/review.mjs')).default : null;
const out = (p, t) => { const f = path.join(dist, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, review || !p.endsWith('.html') ? t : t.replace(/ data-rv="[^"]*"/g, '')); };
const stop = m => { console.error('中止: ' + m); process.exit(1); };

for (const n of news) if (!/^\d{4}-\d\d-\d\d$/.test(n.start) || !/^\d{4}-\d\d-\d\d$/.test(n.end)) stop(`お知らせ「${n.t}」に掲載開始日か終了日がありません`);
if ((new Date(C.holidaysUntil) - Date.now()) / 864e5 < 90) console.warn(`注意: 祝日のデータは ${C.holidaysUntil} までです。clinic.mjs に翌年分を足してください`);

// 画像。素材フォルダの写真を同じ名前で差し替えて組み立て直せば入れ替わる
// 検索とチャットのデータ。案内のほかに、ページそのものも探せるようにする
const strip = b => [b.h, b.lead, ...(b.p || []), ...(b.ul || []), ...(b.warn || []), ...(b.table || []).flat()].filter(Boolean).join(' ');
const docs = [...Object.entries(guides).map(([id, d]) => ({ id, g: d.g, t: d.t, a: d.a, k: d.k, w: d.w, b: d.b, l: (d.l || []).filter(l => l[0] == '持ち物'), u: d.url, x: [...(d.s || []).flat(), ...(d.l || []).flat(2), d.n || '', ...(Array.isArray(details[id]) ? details[id].map(strip) : [])].join(' ') })), ...extra];
const imgs = { '外観.jpg': 'gaikan.jpg', '外観_昼.jpg': 'gaikan-hiru.jpg', '外観_夜.jpg': 'gaikan-yoru.jpg', '待合室.png': 'machiai.png', '診察室.png': 'shinsatsu.png', '内視鏡室.png': 'naishikyo.png', '渡り廊下.png': 'watari.png', [S.portrait]: 'incho.jpg' };
fs.mkdirSync(path.join(dist, 'assets/img'), { recursive: true });
for (const [a, b] of Object.entries(imgs)) fs.writeFileSync(path.join(dist, 'assets/img', b), fs.readFileSync(path.join(sozai, a)));
for (const f of ['keiji-kakaritsuke.jpg', 'keiji-kinou.jpg']) fs.copyFileSync(path.join(src, 'img', f), path.join(dist, 'assets/img', f));
out('assets/img/mark.svg', mark().replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
out('assets/site.css', fs.readFileSync(path.join(src, 'css/site.css'), 'utf8'));
for (const j of ['site.js', 'find.js']) out('assets/' + j, fs.readFileSync(path.join(src, 'js', j), 'utf8'));
out('assets/docs.js', `// build.mjs が作るファイル。検索とチャットが使う\nwindow.TFC_DOCS=${JSON.stringify(docs)};\n`);
out('assets/data.js', `// build.mjs が作るファイル。直すときは src/data/ を直す\nwindow.TFC=${JSON.stringify({ clinic: C, ages, ...(review && { review }), axis, curve: [...Array(101)].map((_, i) => curve(i / 100)), guides: Object.fromEntries(Object.entries(guides).map(([k, d]) => [k, d.url])), character: S.character })};\n`);

out('index.html', page({ path: 'index.html', cls: 'home', title: `${C.name} | 宇都宮市雀の宮の内科・外科・小児科`, desc: '0歳から100歳以上まで、家族みんなのかかりつけ医。宇都宮市雀の宮の内科・外科・小児科。一般診療は予約不要です。', body: homeBody(news) }));

// トップ以外のページ
// 404 はどの深さの住所でも出るので、公開用ではサイトの一番上を基準にする
for (const [p, h] of pages(news)) out(p, PUB && p === '404.html' ? h.replace(/(href|src)="(?!https?:|tel:|mailto:|#|data:|\/)/g, '$1="/') : h);

// サイト内リンクの点検
let bad = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(dist).filter(f => f.endsWith('.html'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:href|src)="(?!https?:|tel:|#|data:)([^"#?]+)/g)) if (!fs.existsSync(path.join(m[1][0] === '/' ? dist : path.dirname(f), m[1]))) { bad++; console.error('リンク切れ', path.relative(dist, f), m[1]); }
for (const a of ages) if (!guides[a.guide] && a.guide != 'vaccines') stop(`年齢データの案内名 ${a.guide} がありません`);
console.log(`できました: ${walk(dist).filter(f => f.endsWith('.html')).length}ページ、リンク切れ ${bad}件`);
if (bad) process.exit(1);
