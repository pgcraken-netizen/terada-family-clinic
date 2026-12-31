// 市や国のページへのリンク。住所が変わったら、ここだけ直す。
// 2026-12-31 に、それぞれのページを開いて題名と内容を確かめた。
const U = 'https://www.city.utsunomiya.lg.jp/kenko/';
export default {
  night: [['宇都宮市夜間休日救急診療所', U + 'kyubyo/1004349.html']],
  kid: [['宇都宮市夜間休日救急診療所', U + 'kyubyo/1004349.html']],
  baby: [['乳児健康診査', U + 'kenshin/boshi/1004363.html']],
  kidvac: [['定期予防接種', U + 'kenshin/chusha/1004383.html'], ['市外での定期予防接種', U + 'kenshin/chusha/1004388.html'], ['おたふくかぜの費用の補助', U + 'kenshin/chusha/1034157.html']],
  flu: [['65歳以上の方のインフルエンザ予防接種', U + 'kenshin/koureisha/1004430.html'], ['1歳のお子さんの費用の補助', U + 'kenshin/chusha/1004393.html']],
  pneumo: [['高齢者の肺炎球菌予防接種', U + 'kenshin/koureisha/1004431.html']],
  rsv: [['RSウイルス予防接種', U + 'kenshin/chusha/1044221.html']],
  hpv: [['定期予防接種(子宮頸がん予防)', U + 'kenshin/chusha/1004383.html']],
  shingles: [['高齢者の帯状疱疹予防接種', U + 'kenshin/koureisha/1039843.html']],
  tokutei: [['特定健康診査', U + 'kenshin/kenshin/1004407.html'], ['75歳からの健康診査', U + 'kenshin/kenshin/1004409.html']],
  cancer: [['がん検診', U + 'kenshin/kenshin/gan/index.html']],
  memory: [['認知症に関する相談窓口', U + 'koureisha/ninchisho/1004333.html']],
};
