// サイト全体の設定
export default {
  noindex: true,        // 公開するときに false にする。全ページの検索よけが外れる
  character: 'none',    // チャットのキャラクター。'none' か 'trio'(院長の了承後)
  stage: 6,             // 制作の段階
  portrait: '院長ポートレート_2027b.jpg', // 院長の写真。素材フォルダの中の名前。元の小さい写真に戻すときは '院長.jpg'
  menu: [
    ['年齢から探す', 'age.html'],
    ['診療のご案内', [['はじめての方', 'first.html'], ['熱・せき・下痢', 'fever.html'], ['夜間・休日の相談先', 'guide/night.html'], ['子どもの病気', 'guide/kid.html'], ['けが・やけど', 'guide/wound.html'], ['生活習慣病', 'guide/life.html'], ['もの忘れの相談', 'guide/memory.html'], ['訪問診療', 'guide/home.html'], ['胃カメラ・検査', 'guide/exam.html'], ['すべての診療', 'guide/index.html']]],
    ['予防接種・健診', [['乳児健診', 'guide/baby.html'], ['子どもの予防接種', 'guide/kidvac.html'], ['大人の予防接種', 'vaccines.html#adult'], ['特定健診', 'guide/tokutei.html'], ['がん検診', 'guide/cancer.html'], ['健康診断・診断書', 'guide/checkup.html'], ['ワクチン一覧', 'vaccines.html']]],
    ['渡航・英文書類', [['渡航ワクチン', 'guide/travel.html'], ['英文診断書・証明書', 'guide/english.html']]],
    ['クリニックについて', [['院長紹介', 'doctor.html'], ['院内のようす', 'clinic.html'], ['時間・行き方', 'access.html'], ['お知らせ', 'news.html'], ['採用', 'recruit.html']]],
  ],
};
