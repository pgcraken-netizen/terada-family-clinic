import { existsSync, readFileSync } from 'node:fs';
const KEY = new URL('./calendar-key.txt', import.meta.url);
// 医院の基本情報。ここを直すと、全ページと受付状況の表示に反映される。
export default {
  corp: '医療法人生寿会', name: 'てらだファミリークリニック', en: 'Terada Family Clinic',
  zip: '321-0132', pref: '栃木県', city: '宇都宮市', street: '雀の宮5-5-1',
  tel: '028-654-2188', fax: '028-666-0850',
  facebook: 'https://www.facebook.com/terada.family.clinic',
  map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('てらだファミリークリニック 宇都宮市雀の宮5-5-1'),
  departments: ['内科', '消化器内科', '外科', '小児科', '乳腺外科', '肛門外科', '救急科', '麻酔科'],
  // 医療法(第6条の6第4項)で、麻酔科を出すときは医師の氏名を併せて書くことになっている
  departmentsNote: '麻酔科標榜医 寺田寛',
  // 受付時間と診療時間。分ではなく "時:分" で書く
  am: { uketsuke: ['8:30', '11:30'], shinryo: ['9:00', '12:00'] },
  pm: { uketsuke: ['14:00', '17:30'], shinryo: ['14:00', '18:00'] },
  // 毎週の休診日。0=日曜 … 6=土曜
  weeklyClosed: [0, 4],
  // Googleカレンダー「てらだファミリークリニック 営業時間」(公開)。key は src/data/calendar-key.txt から読む(リポジトリには入れない)。なければ読みに行かない
  calendar: { id: 'a7e6bd63c5e6aa8b9ef086b3a8aed95e88bc501bdda4ef4727bb76c3fe746c61@group.calendar.google.com', key: existsSync(KEY) ? readFileSync(KEY, 'utf8').trim() : '' },
  // 夏季と年末年始の休み。カレンダーが読めないときの控え。[開始日, 終了日, 理由]
  // 2027年の分は、2027-01-01 にGoogleカレンダーと照らし合わせた。
  seasonClosed: [['2026-12-29', '2027-01-03', '年末年始のお休み'], ['2027-08-13', '2027-08-15', '夏季のお休み'], ['2027-12-29', '2028-01-03', '年末年始のお休み']],
  // 臨時休診 { '2027-02-10': '臨時休診' } のように足す
  extraClosed: {},
  // 祝日。2027年末まで。2028年分は内閣府の一覧(https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html)で確かめて足す
  holidaysUntil: '2027-12-31',
  holidays: ['2026-11-03', '2026-11-23', '2027-01-01', '2027-01-11', '2027-02-11', '2027-02-23', '2027-03-21', '2027-03-22', '2027-04-29', '2027-05-03', '2027-05-04', '2027-05-05', '2027-07-19', '2027-08-11', '2027-09-20', '2027-09-23', '2027-10-11', '2027-11-03', '2027-11-23'],
  night: { name: '宇都宮市夜間休日救急診療所', dept: '内科・小児科', tel: '028-625-2211', address: '宇都宮市竹林町968', hours: '毎日 19:30〜翌7:00 / 日曜・祝日 9:00〜17:00' },
  access: ['JR雀宮駅の西口から南へ、歩いて7分', '国道4号「安塚街道入口」交差点を東へ約200m。駐車場があります', '関東バス「雀宮中央小学校前」から歩いて3分'],
  forms: {
    fever: 'https://docs.google.com/forms/d/e/1FAIpQLScy5jzOghmQnZj5A_rzK9GuRAFB74BsQqlmykBsF1uC5lbDUA/viewform',
    general: 'https://docs.google.com/forms/d/e/1FAIpQLSe3yq1sIezaINvJi7k6CTAsTFqOpDtl0-II-WS-gyu6QwpTkg/viewform',
    travel: 'https://docs.google.com/forms/d/e/1FAIpQLScNdp2fV45zlQIZ3MsLeZAtxkx8qx-yhx_Dgsh1aA5S5wCrjA/viewform',
  },
};
