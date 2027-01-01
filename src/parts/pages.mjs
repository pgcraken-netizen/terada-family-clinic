// 各ページの中身。path と html の組を返す
import C from '../data/clinic.mjs';
import ages from '../data/ages.mjs';
import guides from '../data/guides.mjs';
import details from '../data/details.mjs';
import official from '../data/official.mjs';
import vaccines from '../data/vaccines.mjs';
import notices from '../data/notices.mjs';
import { ic } from './figures.mjs';
import { telUrl, uketsuke, shinryo, page } from './layout.mjs';
import { river } from './home.mjs';
import { T, sub, head, aside, btns, blk, steps, ul, cards, related, link, rv } from './sub.mjs';

const G = guides, tel = ['電話 ' + C.tel, telUrl(C.tel)];
const cut = s => s.length > 110 ? s.slice(0, 108) + '…' : s;
const img = (f, w, h, alt, cap, k) => `<figure class="ph1"${rv(k)}><img src="assets/img/${f}" width="${w}" height="${h}" loading="lazy" alt="${alt}">${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const doors = `<figure class="doors"><div><img src="assets/img/gaikan.jpg" width="1479" height="1109" loading="lazy" alt="玄関の写真。ガラスの引き戸が2つ並び、左に「発熱等外来専用入り口」、右に「外来入り口」と書かれている"></div><figcaption><span><b>左の入口</b>熱・せき・下痢などがある方</span><span><b>右の入口</b>そのほかの方、健診・予防接種の方</span></figcaption></figure>`;
const hours = `<table class="wk"><thead><tr><th scope="col">受付</th>${[1, 2, 3, 4, 5, 6, 0].map(d => `<th scope="col" data-d="${d}">${'日月火水木金土'[d]}</th>`).join('')}</tr></thead><tbody>${[C.am, C.pm].map(x => `<tr><th scope="row">${x.uketsuke.join('〜')}</th>${[1, 2, 3, 4, 5, 6, 0].map(d => C.weeklyClosed.includes(d) ? `<td class="x" data-d="${d}">休</td>` : `<td data-d="${d}"><span class="o"></span><span class="vh">受付</span></td>`).join('')}</tr>`).join('')}</tbody></table>`;
const gUrl = g => G[g] ? G[g].url : g + '.html';

/* ---- 案内ページ(guides.mjs の1件から1ページ) ---- */
const who = { wound: ['school'], kid: ['toddler', 'school'], night: ['woman', 'baby'], bring: ['worker'], contact: ['woman'], life: ['middle'], allergy: ['worker'], epipen: ['worker'], hip: ['middle'], lump: ['woman'], egd: ['middle'], exam: ['worker'], sleep: ['middle'], memory: ['cane', 'middle'], home: ['wheel'], baby: ['baby'], kidvac: ['baby', 'toddler', 'school'], aftervac: ['toddler'], pneumo: ['middle', 'cane'], rsv: ['woman', 'baby'], flu: ['toddler', 'woman', 'cane'], hpv: ['school', 'woman'], shingles: ['middle'], tokutei: ['woman', 'middle', 'cane'], cancer: ['middle'], checkup: ['worker'], travel: ['worker', 'woman'], english: ['worker'], rousai: ['worker'], absence: ['school'] };
const crumbs = { 'guide/': ['診療・予防接種の一覧', 'guide/index.html'] };
const guide = (id, d) => {
  const D = details[id] || [], warn = D.filter(b => b.warn), rest = D.filter(b => !b.warn);
  const bring = (d.l || []).find(l => l[0] == '持ち物'), lists = (d.l || []).filter(l => l != bring);
  const body = [...warn.map(blk),
    d.s ? steps(d.s, id == 'epipen' ? '受診から処方まで' : /予約|フォーム/.test(d.w) ? '申し込みから受診まで' : '受診の順番') : '',
    bring ? blk({ h: '持ち物', ul: bring[1] }) : '',
    ...lists.map(l => blk({ h: l[0], ul: l[1] })),
    d.n ? `<p class="note">${d.n}</p>` : '', ...rest.map(blk),
    official[id] ? `<section class="bk"><h2>宇都宮市のページ</h2><ul class="off">${official[id].map(x => `<li>${link(x)}</li>`).join('')}</ul></section>` : '',
    details.asof.ids.includes(id) ? `<p class="asof"${rv('subsidy')}>${details.asof.text}</p>` : '',
    related(d.r)].join('');
  return sub({ path: d.url, h1: d.t, desc: cut(d.a), crumb: [crumbs['guide/'], [d.g]], tag: d.w, ans: d.a, b: d.b, who: who[id], body });
};
const own = Object.entries(G).filter(([, d]) => d.url.startsWith('guide/')).map(([id, d]) => [d.url, guide(id, d)]);

/* ---- 一覧 ---- */
const groups = [['受診', '受診のしかた'], ['診療', '診療'], ['予防接種・健診', '予防接種・健診'], ['書類・渡航', '書類・渡航']];
const list = groups.map(([g, t], i) => `<section class="bk" id="g${i + 1}"><h2>${t}</h2>${cards(Object.keys(G).filter(k => G[k].g == g))}</section>`).join('');
export const sform = (q = '') => `<form class="sf" action="search.html" role="search"><label for="q">ふだんの言葉で探す</label><div><input type="search" id="q" name="q" placeholder="例: 熱がある、診断書、駐車場" autocomplete="off" maxlength="60" value="${q}"><button class="btn">${ic('search')}探す</button></div></form>`;

/* ---- 発熱 ---- */
const f = G.fever, fever = sub({
  path: 'fever.html', h1: f.t, desc: cut(f.a), crumb: [['診療のご案内', 'guide/index.html']], tag: f.w, ans: f.a, who: ['woman', 'toddler'],
  b: [['ウェブ問診を開く', C.forms.fever], tel], body: [
    blk({ h: 'すぐに119番へ', warn: ['息が苦しい、息ができない', '意識がぼんやりする、呼びかけへの返事がおかしい', 'けいれんが続く、顔色や唇の色が悪い'], p: ['3か月以下の赤ちゃんの38度以上の熱は、急いで受診してください。'] }),
    steps(f.s, '受診の順番'),
    `<section class="bk"><h2>入口は2つあります</h2><p>熱などがある方は、ご案内があるまで車の中でお待ちください。付き添いの方も、右の入口からは入らないでください。</p>${doors}</section>`,
    blk({ h: '徒歩や自転車で来られる方', p: ['来院の前に、ウェブ問診とお電話をお願いします。お電話で「車ではありません」とお伝えください。', '屋外の待機所でお待ちいただきます。寒い日は、暖かい服装でお越しください。'] }),
    blk({ h: '先にお電話をいただいたとき', p: ['ウェブ問診の入力がまだの方には、このページの「ウェブ問診を開く」からの登録をお願いしています。', '入力がむずかしい方は、そのことをお電話でお伝えください。'] }),
    blk({ h: '持ち物', ul: f.l[0][1] }),
    blk({ h: 'こんな症状も、先にお電話を', ul: ['熱、寒気、体のだるさ', 'せき、たん、のどの痛み、息苦しさ', '下痢、吐き気', '味やにおいが分からない'] }),
    blk({ h: '診療時間の外に具合が悪くなったら', html: cards(['night']) }), related(['kid', 'absence'])].join('') });

/* ---- はじめての方 ---- */
const f1 = G.first, first = sub({
  path: 'first.html', h1: 'はじめての方へ', desc: cut(f1.a), crumb: [['診療のご案内', 'guide/index.html']], tag: '一般診療は予約不要', ans: f1.a, who: ['toddler', 'woman', 'cane'],
  b: [['時間と行き方を見る', 'access.html'], tel], body: [
    `<section class="bk"><h2>来院の前に確かめること</h2><ul class="ask">${[['熱・せき・下痢のある方の手順', '見る', 'fever.html'], ['受付時間・休診日', '見る', 'access.html'], ['持ち物・事前の問診', '見る', 'first.html#bring'], ['地図と駐車場', '見る', 'access.html#map'], ['院長とスタッフの紹介', '見る', 'doctor.html']].map(x => `<li><a href="${x[2]}"><span>${x[0]}</span><b>${x[1]}${ic('right')}</b></a></li>`).join('')}</ul></section>`,
    `<section class="bk"><h2>院内のようす</h2><p>JR雀宮駅の西口から、歩いて7分です。靴のまま入れます。</p><div class="gal g3">${img('machiai.png', 317, 211, '木の梁が見える待合室', '<b>待合室</b>')}${img('shinsatsu.png', 317, 211, '診察用のベッドと机のある診察室', '<b>診察室</b>')}${img('watari.png', 317, 211, '壱岐の写真が並ぶ渡り廊下', '<b>渡り廊下</b>')}</div><p><a class="more" href="clinic.html">院内をもっと見る${ic('right')}</a></p></section>`,
    steps(f1.s, '来院からの流れ'),
    blk({ id: 'bring', h: '持ち物', ul: ['マイナンバーカードか資格確認書', 'お薬手帳(飲んでいる薬がある方)', 'こども医療費の受給資格者証(お子さん)', '紹介状、健診の結果(あれば)'], link: ['用件ごとの持ち物とお支払い', 'guide/bring.html'] }),
    `<section class="bk"><h2>予約がいるもの、いらないもの</h2><div class="two"><div><h3>そのままどうぞ</h3>${ul(['かぜ以外の体調不良、けが', '高血圧、糖尿病などの通院', 'インフルエンザの予防接種(数に限りあり)'])}</div><div><h3>先にお電話を</h3>${ul(['熱、せき、下痢があるとき', '予防接種、乳児健診', '胃カメラ、もの忘れの相談', '健康診断、診断書、渡航前の予防接種(フォームも先にお送りください)'])}</div></div></section>`,
    blk({ h: 'こんな症状を診ています', ul: ['頭痛、めまい、疲れ、眠れない', 'お腹の痛み、胸やけ、便秘、下痢', '腰、肩、関節の痛み、しびれ', '膀胱炎、頻尿、血尿', '湿疹、じんましん、水いぼ', 'しこり、痔、更年期の不調'], p: ['何科か迷うときも、そのままお越しください。漢方薬の処方も行っています。'] }),
    `<p class="note">${f1.n}</p>`,
    blk({ h: '院内でのお願い', ul: ['順番は、症状や検査の内容で前後することがあります', 'つらいときは、すぐに受付へお知らせください', '外で待ちたいときは、受付に電話番号をお伝えください。順番が近くなったらお電話します'] }), related(['fever', 'exam', 'contact'])].join('') });

/* ---- 時間・行き方 ---- */
const access = page({
  path: 'access.html', title: T('時間・行き方'), desc: `受付は${uketsuke}。木曜・日曜・祝日は休診。JR雀宮駅の西口から歩いて7分、駐車場があります。`, cls: 'subp',
  body: `${head({ h1: '時間・行き方', crumb: [['クリニックについて']], ans: '月・火・水・金・土に診療しています。木曜・日曜・祝日はお休みです。', who: ['cane', 'worker'] })}<div class="w cols acc"><div class="mainc">
<section class="bk"><h2>何時までに行けばいい?</h2><p class="lim-h">受付の締め切り</p><p class="lim"><span>午前<b>${C.am.uketsuke[1]}</b></span><span>午後<b>${C.pm.uketsuke[1]}</b></span></p><p>一般の診療に予約はいりません。<a href="fever.html">熱・せき・下痢のある方</a>は、来院の前にウェブ問診とお電話をお願いします。</p></section>
<section class="bk"><h2>受付時間と診療時間</h2>${hours}<p class="time-n">診療時間は <span class="nb">${C.am.shinryo.join('〜')}</span> と <span class="nb">${C.pm.shinryo.join('〜')}</span> です。午後の受付は、診療が終わる30分前に締め切ります。</p>${ul(['祝日、夏季、年末年始もお休みです。日程は下の診療日カレンダーでご確認ください', '診察時間の予約はできません。予防接種などの予約の方も、お待ちいただくことがあります', '検査をご希望の方は、早い時間にお越しください'])}</section>
<section class="bk"><h2>診療日カレンダー</h2><p>「休」はお休み、「午前」はその時間だけの診療です。急なお休みもここに出ます。</p><div id="months" hidden></div><noscript><p>木曜・日曜・祝日はお休みです。</p></noscript></section>
<section class="bk" id="map"><h2>場所</h2><p class="addr">〒${C.zip}<br>${C.pref}${C.city}${C.street}</p><p>雀宮中央小学校の運動場の向かい側です。</p><p class="bs"><a class="btn" href="${C.map}" target="_blank" rel="noopener">${ic('pin')}Googleマップで開く</a></p>${img('gaikan-hiru.jpg', 1593, 1062, 'クリニックの外観。紺と白の建物で、壁に TERADA FAMILY CLINIC の文字がある', '紺と白の建物が目印です')}</section>
<section class="bk"><h2>行き方</h2><div class="go"><div><h3>電車</h3><p>${C.access[0]}</p></div><div${rv('parking')}><h3>車</h3><p>国道4号「安塚街道入口」交差点を東へ約200m、右側です。駐車場があります。</p></div><div><h3>バス</h3><p>${C.access[2]}</p></div></div></section>
${blk({ h: '診療時間の外に具合が悪くなったら', html: cards(['night']) })}</div>${aside}</div>` });

/* ---- 年齢から探す ---- */
const bands = [['赤ちゃん', '0歳', 0, 0], ['小さなお子さん', '1〜6歳', 1, 6], ['小学生・中学生', '7〜15歳', 7, 15], ['若い方', '16〜39歳', 16, 39], ['働きざかりの方', '40〜64歳', 40, 64], ['65歳からの方', '65歳以上', 65, 100]];
const age = page({
  path: 'age.html', title: T('年齢から探す'), desc: '0歳から100歳以上まで、年齢ごとに受けられる健診、予防接種、診療の一覧です。家族の年齢を並べて見ることもできます。', cls: 'subp agep',
  body: `${head({ h1: '年齢から探す', ans: '年齢を選ぶと、その年齢で受けられることがすべて出ます。' })}
<section class="ages"><div class="w"><h2 class="vh">年齢を選ぶ</h2><p class="ages-p">人を押すか、つまみを左右に動かしてください。</p>${river}<div class="result all" id="result" aria-live="polite" data-all hidden></div></div></section>
<section class="memo" id="memo"><div class="w"><div class="memo-t"><h2>わが家のメモ</h2><p>ご家族の年齢を足すと、それぞれが受けられることを並べて見られます。</p><form id="memo-f"><label for="memo-a">年齢</label><input id="memo-a" type="number" inputmode="numeric" min="0" max="120" required><span>歳</span><button class="btn">足す</button></form><p class="memo-n">この端末の中だけに保存されます。お名前や病気のことは入れません。年齢は自動では増えないので、お誕生日のあとに入れ直してください。</p><noscript><p class="note">このメモを使うには、ブラウザの設定でJavaScriptを有効にしてください。下の一覧はそのままご覧いただけます。</p></noscript></div><div><ul id="memo-l"></ul><p><button type="button" class="btn line" id="memo-c" hidden>すべて消す</button></p></div></div></section>
<div class="w wide"><section class="bk"><h2${rv('subsidy')}>年齢別の一覧</h2><div class="bands">${bands.map(([t, r, a, b]) => `<details${a == 0 ? ' open' : ''}><summary><b>${t}</b><span>${r}</span></summary><ul>${ages.filter(x => x.from <= b && x.to >= a).sort((x, y) => y.p - x.p).map(x => `<li><a href="${gUrl(x.guide)}"><b>${x.t}</b><span>${x.d}</span><i>${x.way}</i></a></li>`).join('')}</ul></details>`).join('')}</div><p class="asof">${details.asof.text}</p></section></div>` });

/* ---- ご家族の相談 ---- */
const family = sub({
  path: 'family.html', h1: 'ご家族の相談', desc: '親御さんのもの忘れや通院のこと、訪問診療のこと。ご本人が来られなくても、ご家族だけでご相談いただけます。', crumb: [['診療のご案内', 'guide/index.html']], tag: '電話で予約', who: ['cane', 'woman', 'wheel'],
  ans: '親御さんのこと、ご家族のこと。ご本人が来られなくても、ご家族だけでご相談いただけます。', b: [tel], body: [
    `<section class="bk"><h2>こんなことが気になったら</h2><ul class="ask">${[['同じことを何度も聞く、薬を飲み忘れる', 'もの忘れの相談', 'guide/memory.html'], ['足腰が弱って、通院がつらくなってきた', '訪問診療', 'guide/home.html'], ['退院が決まったが、家で過ごせるか心配', '訪問診療', 'guide/home.html'], ['介護保険を使いたい。意見書が必要', 'もの忘れの相談', 'guide/memory.html'], ['血圧や糖尿病の薬を、近くで続けたい', '生活習慣病', 'guide/life.html'], ['健診やがん検診を、何年も受けていない', '特定健診', 'guide/tokutei.html'], ['どこに相談したらよいか分からない', 'まずはお電話を', telUrl(C.tel)]].map(x => `<li><a href="${x[2]}"><span>${x[0]}</span><b>${x[1]}${ic(x[2][0] == 't' ? 'tel' : 'right')}</b></a></li>`).join('')}</ul></section>`,
    steps([['電話で予約', '「家族のことで相談したい」とお伝えください。来られる方と、困っていることをお聞きします。'], ['ご家族がお話しに来院', 'ふだんの様子をうかがいます。ご本人が一緒でなくてもかまいません。'], ['これからのことを相談', '受診のしかた、検査、訪問診療、介護サービスなど、次にできることをお伝えします。']], '相談の流れ'),
    blk({ h: 'あるとよいもの', ul: ['いつから、どんなことに困っているかのメモ', 'ご本人のお薬手帳', '介護保険証(お持ちの方)', '紹介状や検査の結果(あれば)'], p: ['相談だけの場合の費用は、予約のときにお尋ねください。'] }),
    `<section class="bk"><h2>同じ医師が、続けて診ます</h2><p>院長は栃木県の「もの忘れ・認知症相談医」(とちぎオレンジドクター)です。元気なうちの健診から、もの忘れの相談、通院がむずかしくなってからの訪問診療まで、かかりつけとして続けて関わります。訪問看護、薬局、ケアマネジャーとも連携しています。</p></section>`,
    related(['memory', 'home', 'pneumo'])].join('') });

/* ---- ワクチン一覧 ---- */
const ST = { ok: '受けられます', ask: 'お問い合わせください', no: '行っていません' };
const vac = sub({
  path: 'vaccines.html', h1: 'ワクチン一覧', desc: '子ども、大人、海外渡航のワクチンの対象と、受け方、取り扱いの状況をまとめています。', crumb: [crumbs['guide/']], who: ['baby', 'school', 'middle'], rv: 'vaccine',
  ans: '予防接種は電話でのご予約制です。インフルエンザだけは予約なしで受けられます。', b: [tel], wide: true, body: [
    `<p class="jump">${vaccines.map(v => `<a href="#${v.id}">${v.t}${ic('down')}</a>`).join('')}</p>`,
    ...vaccines.map(v => `<section class="bk" id="${v.id}"><h2>${v.t}</h2><p class="tagw">${v.way}</p><table class="vt"><thead><tr><th scope="col">ワクチン</th><th scope="col">防ぐ病気</th><th scope="col">対象</th><th scope="col">取り扱い</th></tr></thead><tbody>${v.rows.map(r => `<tr><th scope="row">${r[5] ? `<a href="${gUrl(r[5])}">${r[0]}</a>` : r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td><b class="s-${r[3]}">${ST[r[3]]}</b>${r[4] ? `<small>${r[4]}</small>` : ''}</td></tr>`).join('')}</tbody></table>${v.id == 'child' ? `<p>${link(['子どもの予防接種の受け方と時期', 'guide/kidvac.html'])}</p>` : v.id == 'travel' ? `<p>${link(['海外へ行く前のワクチンの申し込み方', 'guide/travel.html'])}</p>` : ''}</section>`),
    blk({ h: '費用と副反応', p: ['定期接種の対象の方は、無料か、市町の助成があります。任意接種と渡航のワクチンは自費です。金額はお電話でお尋ねください。', '受けたところの痛み、赤み、腫れや、熱、だるさ、頭痛などが出ることがあります。多くは数日でおさまります。まれに、強いアレルギー反応が起こります。'], rv: 'jihi', link: ['予防接種のあとの過ごし方', 'guide/aftervac.html'] }),
    `<p class="asof">2026年12月時点の当院の案内をもとにしています。在庫や対象年齢は変わることがあるため、予約のときにご確認ください。</p>`].join('') });

/* ---- 院長紹介 ---- */
const bio = ['自治医科大学 卒業(1992年)', '長崎医療センター(初期研修。NICU・小児科・総合診療科・内科・外科・麻酔科・放射線科)', '対馬いづはら病院', '自治医科大学附属大宮医療センター 第2総合診療科(後期研修)', '生月町立生月病院(現 平戸市立生月病院)', '自治医科大学 消化器一般・消化器外科', '小山市民病院 外科', '国際医療福祉大学病院 外科部長・准教授', '2009年10月 てらだファミリークリニック開院'];
const cert = ['日本プライマリ・ケア連合学会 認定医・指導医', '日本外科学会 認定医', '日本旅行医学会 認定医', '麻酔標榜医', '日本医師会 認定産業医', '日本医師会 健康スポーツ医', '身体障がい者福祉法15条指定医(肢体不自由、膀胱・直腸機能障害、小腸機能不全、そしゃく機能障害、肝機能障害)', '難病指定医(栃木県)', '小児慢性特定疾病指定医(栃木県)', '栃木県もの忘れ・認知症相談医(とちぎオレンジドクター)', '認知症サポート医', '栃木県医師会認定かかりつけ医', '厚生労働省認定臨床研修指導医', '在宅医療インテグレーター(日本在宅医療連合学会)', '留学安全管理者(日本旅行医学会)', 'エピペン処方登録医師', 'ネフィー処方登録医師', 'シルガード9接種医', '肝疾患コーディネーター'];
const more = ['がん診療に携わる医師に対する緩和ケア研修 修了(栃木県)', 'かかりつけ医等発達障害対応力向上研修 修了(栃木県)', '小児かかりつけ医のための発達障害スキルアップ講習(小児保健協会)', '多職種協働による在宅チーム医療を担う人材研修会 修了(宇都宮市)', 'かかりつけ医認知症対応力向上研修 修了(平成25年度 栃木県)', 'うつ病アプローチ強化研修 修了(平成26年度 栃木県)', 'かかりつけ医機能強化研修 修了(平成27年度・平成31年度 栃木県医師会)', '栃木県肝炎専門医講習 修了', '日本糖尿病学会 リアルタイムCGM研修 修了', '厚生労働省指定 オンライン診療研修 修了', '厚生労働省指定 緊急避妊薬の処方にかかるオンライン診療研修 修了', '海外勤務者担当産業医向け研修 修了(日本渡航医学会)', '栃木県がん教育研修会(外部講師向け) 受講(令和6年度)', '医療安全推進者養成講座 修了(平成27年度 日本医師会)', '医療情報セキュリティ研修 修了', 'メディカルICTリーダー養成講座(中級) 修了', 'JPTECプロバイダー(栃木県プレホスピタル外傷研究会)', '湘南ACLSコース 受講(2003年 日本ACLS協会)', 'JMAT研修(基本編・統括編) 修了', '死体検案研修 修了(日本医師会)', '化学災害、生物テロ、核災害、爆発物災害の対策担当者養成講習 修了(NBCR対策推進機構)', 'メサペイン、デュロテップMTパッチ、ワンデュロパッチ 処方可能登録医師', 'ANA Doctor on board', '医療政策アカデミー第10期生(日本医療政策機構)'];
const soc = ['日本内科学会', '日本小児科学会', '日本外科学会', '日本プライマリ・ケア連合学会', '日本産業衛生学会', '日本在宅医学会', '日本救急医学会', '日本渡航医学会', '日本旅行医学会', '日本臨床内科医会', '栃木プライマリ・ケア研究会', 'JAMSNET東京', '日本ADHD学会', '日本外来小児科学会', '日本医師会', '栃木県医師会', '栃木県内科医会', '栃木県外科医会', '宇都宮市外科医会', '栃木県保険医協会'];
const doctor = page({
  path: 'doctor.html', title: T('院長 寺田 寛'), desc: '院長 寺田寛の紹介。長崎県壱岐の島の出身。内科、外科、小児科を経験し、2009年10月に雀宮で開院しました。', cls: 'subp',
  body: `<div class="ph"><div class="w ph-in docp"><div class="ph-t"><nav class="bc" aria-label="現在の位置"><a href="index.html">トップ</a> <span>/</span> クリニックについて</nav><h1><small>院長</small>寺田 寛<i>てらだ ひろし</i></h1><blockquote>何科を受診すればいいか迷うときも、お気軽にご相談ください。</blockquote><p>長崎県の壱岐の出身です。2009年10月、雀の宮に開院しました。</p></div>
<figure${rv('photo')}><img src="assets/img/incho.jpg" width="900" height="1125" alt="院長 寺田寛"></figure></div>
<svg class="ph-r" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24C180 6 330 6 520 18S840 38 1000 16V28C840 46 700 34 520 28S180 18 0 34Z"/></svg></div>
<div class="w cols"><div class="mainc">
<section class="bk"><h2${rv('greeting')}>ごあいさつ</h2><p>これまでに得た知識や技術を、地域のみなさまの健康の維持と、健康づくりのお役に立てたいと思っています。</p><p>みなさまにとって、気軽に受診できる、親しみやすい医療機関を目指しています。スタッフ一同、誠心誠意努めてまいります。どうぞよろしくお願いいたします。</p></section>
<section class="bk ddt"><h2>もっと知る</h2><details class="dt" id="iki"><summary>院長の故郷、壱岐の話</summary><div class="iki"><p>長崎県の壱岐は、福岡から高速船で1時間ほどの、玄界灘に浮かぶ島です。私はこの島で生まれ、高校を卒業するまで、海と山に囲まれて育ちました。</p><p>生まれて50日ほどのころ、島の先生方のおかげで福岡の大学病院に入院し、手術を受けました。小学校に入るまでに、入院は合わせて3年半ほどになります。両親は船を乗り継いで、病院へ通ってくれました。</p><p>同じ病棟のお兄さんたちに、よく遊んでもらったことを覚えています。医師を志したきっかけは、こうした幼いころの経験にあったのかもしれません。</p>${img('watari.png', 317, 211, '壱岐の海の写真が並ぶ渡り廊下', '院内の渡り廊下に、壱岐の写真を飾っています')}</div></details><details class="dt" id="career"><summary>診療方針と経歴</summary><h3>診療で大切にしていること</h3>${ul(['患者さんとご家族の求めに応えられるよう、質の高い安全な医療に努めます', '地域の福祉と、健康づくりに役立つよう努めます', '職員が互いを尊重し、安心して働けるよう努めます'])}<h3>経歴</h3><ol class="bio">${bio.map(x => `<li>${x}</li>`).join('')}</ol></details><details class="dt" id="staff"><summary>スタッフの紹介</summary><p>患者さんのお気持ちになって、親切、丁寧な対応を心がけています。待ち時間をできるだけ快適に過ごしていただけるよう努めます。気になることがあれば、お気軽にスタッフへお声をかけてください。</p></details></section>
<section class="bk"><h2>資格・指定</h2>${ul(cert)}<details class="dt"><summary>研修・講習など</summary>${ul(more)}</details><details class="dt"><summary>所属学会・研究会など</summary>${ul(soc)}</details></section>
</div>${aside}</div>` });

/* ---- 院内 ---- */
const place = sub({
  path: 'clinic.html', h1: '院内のようす', desc: '2022年11月に新しくなった建物です。靴のまま入れます。熱やせきのある方の入口は分かれています。', crumb: [['クリニックについて']], who: ['wheel', 'toddler'], rv: 'moved',
  ans: '2022年11月に新しくなった建物です。靴のまま入れます。', body: [
    `<div class="gal g2">${img('gaikan-hiru.jpg', 1593, 1062, '昼の外観。紺と白の建物と、建物の前の駐車場', '<b>昼の外観</b>紺と白の建物です')}${img('gaikan-yoru.jpg', 1600, 1067, '夜の外観。看板と玄関に明かりがついている', '<b>夜の外観</b>暗くなると、看板に明かりがつきます')}</div>`,
    `<section class="bk"><h2>入口は2つあります</h2><p>熱、せき、下痢などのある方と、そのほかの方の入口を分けています。</p>${doors}</section>`,
    `<section class="bk"><h2>院内</h2><div class="gal">${img('machiai.png', 317, 211, '木の梁が見える待合室', '<b>待合室</b>木の梁が見える、明るい待合室です')}${img('shinsatsu.png', 317, 211, '診察用のベッドと机のある診察室', '<b>診察室</b>エコー検査を行うこともあります')}${img('naishikyo.png', 317, 211, '胃カメラの機器とベッドのある内視鏡室', '<b>内視鏡室</b>胃カメラの検査を行います')}${img('watari.png', 317, 211, '壱岐の写真が並ぶ渡り廊下', '<b>渡り廊下</b>院長の故郷、壱岐の島の写真を飾っています')}</div></section>`,
    `<section class="bk"><h2>マークの意味</h2><p>3つの丸い顔は「家族」「世代」「仲間」を表しています。</p></section>`, related(['fever', 'first', 'exam'].filter(x => G[x]))].join('') });

/* ---- お知らせ・採用 ---- */
export const newsPage = news => sub({
  path: 'news.html', h1: 'お知らせ', desc: '休診日、予防接種、採用など、当院からのお知らせです。', crumb: [['クリニックについて']], body: `<div class="news"><ul id="news">${news.map(n => `<li data-start="${n.start}" data-end="${n.end}"><a href="${n.url}"><time datetime="${n.start}">${n.start.replace(/-0?/g, '.')}</time><b>${n.t}</b><span>${n.d}</span></a></li>`).join('')}</ul><p class="news-0">いま、お知らせはありません。</p><details class="dt" id="past" hidden><summary>過去のお知らせ</summary><ul></ul></details></div><section class="bk"><h2>Facebook</h2><p>${link(['当院のFacebookページ', C.facebook])}</p></section>` });
const dl = r => `<dl class="dl">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
export const recruit = news => {
  const n = news.find(x => x.url == 'recruit.html');
  return sub({
    path: 'recruit.html', h1: '採用', desc: '事務職員(常勤)1名を募集しています。仕事の内容、勤務時間、待遇、応募の方法をご案内します。', crumb: [['クリニックについて']], who: ['worker', 'woman'],
    b: [tel], ans: '一緒に働いてくださる方を募集しています。見学やご質問も、お気軽にお電話ください。', body: `<div${n ? ` data-start="${n.start}" data-end="${n.end}"` : ' hidden'}><section class="bk"><h2${rv('recruit')}>事務職員(常勤) 1名</h2>${dl([
      ['仕事の内容', '患者さんの受付、電話の応対、診療報酬の請求、備品の補充や発注、カルテの整理、薬剤の準備などの事務、院内の軽い管理の仕事など'],
      ['必要な資格・経験', '普通自動車運転免許、医療事務の資格、医療事務の経験'],
      ['勤務時間', '9:00〜18:00、または8:30〜17:30。早出と遅出は相談して選べます'],
      ['休日', '日曜、木曜、祝日、年末年始、お盆'],
      ['給与', '当院の給与規定に準じます。昇給 年1回(5月)、賞与 年2回(7月、12月)'],
      ['待遇', '医師国保、厚生年金、雇用保険、労災保険、交通費(規定支給)、臨時手当、ベースアップ評価料、退職金制度(勤続3年以上)、財形貯蓄制度(希望者)'],
      ['定年', '60歳(65歳まで再雇用制度あり)'], ['試用期間', '3か月'],
      ['勤務地', `${C.city}${C.street}(雀宮中央小学校の南側)`]])}<p class="asof">2026年9月26日時点の募集内容です。</p></section>
<section class="bk"><h2>応募の方法</h2><p>ハローワークに求人を出しています。ご質問や施設見学のご希望は、お電話でご連絡ください。</p></section></div>
<p class="note closed-msg" hidden>いま、このページでご案内している募集はありません。採用については、お電話でお尋ねください。</p>` }); };

/* ---- 院内掲示(原文のまま) ---- */
const nPath = n => `notices/${n.s}.html`;
const nl = g => `<ul class="nl">${notices.filter(n => n.g == g).map(n => `<li><a href="${nPath(n)}">${n.t}${ic('right')}</a></li>`).join('')}</ul>`;
const scans = { kakaritsuke: ['keiji-kakaritsuke.jpg', 657, 951, '院内掲示の画像。機能強化加算に係る院内掲示。内容は「機能強化加算について」のページと同じ'], 'kakaritsuke-kinou': ['keiji-kinou.jpg', 647, 983, '院内掲示の画像。当院におけるかかりつけ医機能について(2026年1月1日)。研修の修了者1名、一次診療に対応できる領域と疾患の一覧'] };
const nIndex = sub({ path: 'notices/index.html', h1: '院内掲示', desc: '施設基準、加算、連携医療機関など、院内に掲示している内容です。', ans: '施設基準や加算など、院内に掲示している内容です。', body: `<section class="bk"><h2${rv('notice')}>施設基準・加算、連携医療機関</h2>${nl(0)}</section><section class="bk"><h2>そのほかの掲示</h2>${nl(1)}</section>` });
const nPages = notices.map(n => [nPath(n), sub({ path: nPath(n), h1: n.t, desc: `院内掲示「${n.t}」の全文です。`, crumb: [['院内掲示', 'notices/index.html']], body: `<div class="org">${n.h.replace(/^<h2>.*?<\/h2>/, m => m.replace(/<[^>]+>/g, '').trim() == n.t ? '' : m)}${scans[n.s] ? img(...scans[n.s]) : ''}</div><p>${link(['院内掲示の一覧へ戻る', 'notices/index.html'])}</p>` })]);

/* ---- プライバシーポリシー(原文どおり) ---- */
const privacy = sub({ path: 'privacy.html', h1: 'プライバシーポリシーについて', title: 'プライバシーポリシー', desc: '医療法人生寿会てらだファミリークリニックの個人情報の取り扱いについて。', body: `<div class="org"><p>医療法人生寿会てらだファミリークリニック(以下「当法人」という。）は、個人情報に関し下記を厳守いたします。</p><p>１．当法人は、当サイトに対するお問合せ、ご質問等により提供された個人情報を、その回答以外に使用することはありません。業務のご依頼等があった場合は、業務遂行のため提供された個人情報をご連絡等に使用いたします。</p><p>２．提供された個人情報については、細心の注意を持ってこれを取り扱い、当法人で厳重に管理いたします。</p><p>３．当医院は提供された個人情報に関し、<br>　①ご本人の同意があった場合、<br>　②行政機関、司法機関から法的義務に基づく要請を受けた場合<br>　　を除いて第三者に開示することはありません。</p><p>2009年10月1日<br>医療法人生寿会てらだファミリークリニック　院長　寺田寛</p></div>
<section class="bk"><h2>このサイトが端末に残すもの</h2><p>文字の大きさと、「わが家のメモ」に入れた年齢を、お使いの端末の中だけに保存します。当院や外部には送りません。</p>${C.calendar.key ? '<p>診療日をお知らせするため、当院の公開カレンダー(Googleカレンダー)を読み込み、その内容を端末に残します。このとき、ページを開いた端末のIPアドレスなどの通信の情報がGoogleに伝わります。入力された内容は送りません。</p>' : ''}</section>` });

/* ---- 検索 ---- */
export const pop = ['熱がある', '夜中に具合が悪い', '診断書', '予防接種のあとお風呂', '犬にかまれた', '肺炎球菌', 'いびき', '駐車場'];
const search = sub({
  path: 'search.html', h1: 'サイト内を探す', desc: '症状、制度の名前、ふだんの言葉で、案内を探せます。', wide: true, body: `<div class="sch">${sform()}<p class="pop">${pop.map(p => `<a href="search.html?q=${encodeURIComponent(p)}">${p}</a>`).join('')}</p><div id="out" aria-live="polite"></div>
<noscript><p class="note">検索を使うには、ブラウザの設定でJavaScriptを有効にしてください。下の一覧からもお探しいただけます。お急ぎの方は、お電話 ${C.tel} へ。</p></noscript><div id="all">${list}</div></div>` });

/* ---- 英語 ---- */
const enS = (h, b, k) => `<section class="bk"><h2${rv(k)}>${h}</h2>${b}</section>`;
const english = sub({
  path: 'en.html', h1: C.en, title: `${C.en} (English)`, desc: 'Terada Family Clinic in Utsunomiya, Tochigi. Hours, phone, directions, what to do if you have a fever, and medical documents in English.', wide: true, who: ['worker', 'woman', 'toddler'], crumb: [['English']],
  body: `<div lang="en" class="en-b">${enS('About us', `<p>We are a family clinic in Suzumenomiya, Utsunomiya. We see patients of all ages, from babies to people over 100.</p><p>Departments: Internal Medicine, Gastroenterology, Surgery, Pediatrics, Breast Surgery, Proctology, Emergency Medicine, Anesthesiology.</p>`, 'english')}
${enS('Hours', `<div class="tb"><table class="data"><thead><tr><th scope="col">Mon, Tue, Wed, Fri, Sat</th><th scope="col">Reception</th><th scope="col">Consultation</th></tr></thead><tbody><tr><th scope="row">Morning</th><td>${C.am.uketsuke.join(' – ')}</td><td>${C.am.shinryo.join(' – ')}</td></tr><tr><th scope="row">Afternoon</th><td>${C.pm.uketsuke.join(' – ')}</td><td>${C.pm.shinryo.join(' – ')}</td></tr></tbody></table></div><p>Closed on Thursdays, Sundays, national holidays, and for summer and New Year holidays. The summer and New Year dates change each year.</p><p>You do not need an appointment for general visits. Please arrive during reception hours.</p>`)}
${enS('Phone and address', `<p><a class="btn" href="${telUrl(C.tel)}">${ic('tel')}${C.tel}</a></p><p>5-5-1 Suzumenomiya, Utsunomiya, Tochigi ${C.zip}, Japan</p>${ul(['7-minute walk south from the west exit of JR Suzumenomiya Station', 'By car: about 200 m east of the "Yasuzuka Kaido Iriguchi" crossing on National Route 4. Parking is available.', 'By bus: 3-minute walk from the "Suzumenomiya Chuo Shogakko Mae" stop (Kanto Bus)'])}<p><a class="more" href="${C.map}" target="_blank" rel="noopener">Open in Google Maps${ic('right')}</a></p>`)}
${enS('If you have a fever, cough or diarrhea', `<p>Please do not come straight into the clinic. Follow these steps.</p><ol class="steps">${[['Fill in the online questionnaire', `<a href="${C.forms.fever}" target="_blank" rel="noopener">Open the form (in Japanese)</a>. If this is difficult, please just call us.`], ['Call us before you come', 'We will tell you when to come.'], ['Wait in your car', 'Call us again when you arrive at the parking lot.'], ['Use the entrance on the left', 'The left door is for patients with fever and similar symptoms.']].map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>`)}
${enS('What to bring', ul(['My Number Card or eligibility certificate (Shikaku Kakuninsho) for health insurance', 'Your medicine notebook (Okusuri Techo), if you have one', 'For children: medical expense certificate and Mother and Child Health Handbook']))}
${enS('Documents in English', `<p>We issue medical certificates and vaccination certificates in English for study, work and visas. Please send the <a href="${C.forms.general}" target="_blank" rel="noopener">request form</a> first (in Japanese; choose 英文診断書 as the type), then call us to make an appointment. If you have already made an appointment by phone, please send the form afterwards.</p>${ul(['Medical certificate: ready by 14:00 on the third clinic day, counting the day of your visit, if no special tests are needed', 'Vaccination certificate: about 7 to 10 days. The fee is 9,900 yen (tax included)', 'Please bring your passport, vaccination records, and the form from your school or employer, if any'])}<p>These documents are not covered by health insurance. Please ask us about the fee for a medical certificate.</p>`, 'english')}
${enS('Night and holiday care', `<p>Utsunomiya City Night and Holiday Emergency Clinic (internal medicine, pediatrics)<br>968 Takebayashi-machi, Utsunomiya</p><p><a href="${telUrl(C.night.tel)}">${C.night.tel}</a></p><p>Every day 19:30 – 7:00 the next morning. Sundays and national holidays also 9:00 – 17:00.</p><p><strong>In a life-threatening emergency, call <a href="tel:119">119</a> for an ambulance.</strong></p>`)}</div>` });

/* ---- 見つからないとき ---- */
const nf = sub({ path: '404.html', h1: 'ページが見つかりませんでした', title: 'ページが見つかりません', desc: 'お探しのページは、移動したか、なくなった可能性があります。', ans: 'ホームページを新しくしたため、住所が変わったページがあります。言葉で探すか、下の主なページからお進みください。', wide: true, who: ['toddler'], body: `<div class="sch">${sform()}</div><section class="bk"><h2>主なページ</h2>${cards(['fever', 'first', 'kidvac', 'checkup', 'travel', 'night'])}</section><section class="bk"><h2>お電話でも</h2>${btns([tel])}<p>受付 ${uketsuke}(木曜・日曜・祝日は休診)</p></section>` });

const guideIndex = sub({ path: 'guide/index.html', h1: '診療・予防接種の一覧', desc: '受診のしかた、診療、予防接種と健診、診断書や渡航の案内を、分類ごとにまとめています。', ans: '赤ちゃんからお年寄りまで、当院でできることの一覧です。', wide: true, who: ['baby', 'school', 'worker', 'cane'], body: `${sform()}<p class="jump">${groups.map((g, i) => `<a href="#g${i + 1}">${g[1]}${ic('down')}</a>`).join('')}<a href="vaccines.html">ワクチン一覧${ic('right')}</a></p>${list}` });

export const pages = news => [...own, ['fever.html', fever], ['first.html', first], ['access.html', access], ['age.html', age], ['family.html', family], ['vaccines.html', vac], ['doctor.html', doctor], ['clinic.html', place], ['news.html', newsPage(news)], ['recruit.html', recruit(news)], ['notices/index.html', nIndex], ...nPages, ['privacy.html', privacy], ['search.html', search], ['en.html', english], ['404.html', nf], ['guide/index.html', guideIndex]];
