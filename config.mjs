// 運営者が書き換える設定。変更後に node build.mjs を実行する。
export const site = {
  proposal: true,     // 提案用の帯とnoindex。正式公開のときに false
  url: 'https://oga-0923.github.io/ensyu-matsuri-hp/', // 公開URL（決まったら入れる。OGP画像とcanonicalに使う）
  asOf: '2026.12.29', // 下の数字を確認した日
  counts: { youtube: 1220, instagram: 2143, tiktok: 1054, views: 923624, videos: 358 },
}
export const links = {
  youtube: 'https://www.youtube.com/@ensyu_matsuri.office',
  subscribe: 'https://www.youtube.com/@ensyu_matsuri.office?sub_confirmation=1',
  instagram: 'https://www.instagram.com/ensyu_matsuri.office/',
  dm: 'https://ig.me/m/ensyu_matsuri.office',
  tiktok: 'https://www.tiktok.com/@ensyu_matsuri.office',
  form: 'https://forms.gle/aevjzAb7evf3NSer7',
  membership: '',     // 会員・グッズ販売のURL。空の間は「準備中」と表示
}
// 協賛が決まったら祭りごとに入れる。空の間は募集の案内を表示
// 例: mori: { name: '○○商店', url: 'https://…', text: '森町で創業○年' }
export const sponsors = {}

const y = s => s.trim().split(/\s+/).map(x => x.match(/^(.+)\((.+)\)$/).slice(1))
export const festivals = [
  { id: 'mikumano', ja: '三熊野神社大祭', en: 'Mikumano Shrine Festival', place: '掛川市 横須賀', placeEn: 'Yokosuka, Kakegawa', m: 4, date: '2026.4.3–5', pos: '50% 10%',
    yatai: y('い組(西本町) ろ組(東本町) は組(中本町) に組(西田町) か組(河原町) た組(東田町) ち組(拾六軒町) み組(西大渕) め組(東新町) せ組(大工町) ゑ組(軍全町) あ組(新屋町) 旭組(西新町)') },
  { id: 'hamamatsu', ja: '浜松まつり', en: 'Hamamatsu Festival', place: '浜松市', placeEn: 'Hamamatsu', m: 5, date: '2026.5.3–5', yatai: [] },
  { id: 'yamanashi', ja: '遠州山梨祇園祭り', en: 'Yamanashi Gion Festival', place: '袋井市 山梨', placeEn: 'Yamanashi, Fukuroi', m: 7, date: '2026.7.10–12',
    yatai: y('雲井輿(上町) 政和殿(中町) 游僊車(下町) 栄西舘(入古) 龍月殿(月見町) 遊錦舎(金屋敷)') },
  { id: 'tenno', ja: '山名神社天王祭', en: 'Yamana Shrine Tenno Festival', place: '森町 飯田', placeEn: 'Iida, Mori', m: 7, date: '2026.7.10–12',
    yatai: y('鶯鳴舘(上飯田) 本城館(中飯田) 宮本車(下飯田) 若宮社(若宮) 東雲舘(東組) 宝僊社(西組) 城栄社(城北) 淺艸舘(市場)') },
  { id: 'kotonomama', ja: '事任八幡宮例大祭', en: 'Kotonomama Hachimangu Festival', place: '掛川市 日坂・八坂', placeEn: 'Nissaka & Yasaka, Kakegawa', m: 9, date: '2026.9.18–20',
    yatai: y('酔侠館(本町) 常磐閣(下町) 瑞川閣(川向) 洗心館(古宮) 巍々蕩々(宮村) 明倫會(塩井川原) 菊水館(海老名) 影寶館(影森)') },
  { id: 'kakegawa', ja: '西郷大祭・原谷祭り', en: 'Saigo & Haraya Festivals', place: '掛川市', placeEn: 'Kakegawa', m: 10, date: '2026.10.2', yatai: [] },
  { id: 'kuno', ja: '久努村會', en: 'Kuno-mura Festival', place: '袋井市 東地区', placeEn: 'East Fukuroi', m: 10, date: '2026.10.9–11',
    yatai: y('三島社(菅ヶ谷) 浅間車(不入斗) 誠心社(名栗北原川) 津嶋車(村松上) 喜粋車(村松西) 神明車(村松下) 旭光車(久津部) 広貫車(上貫名) 貫栄車(下貫名)') },
  { id: 'kamada', ja: '鎌田神明宮大祭', en: 'Kamada Shinmeigu Festival', place: '磐田市', placeEn: 'Iwata', m: 10, date: '2026.10.18',
    yatai: y('豊照社(坊中) 浮宮社(東貝塚) 荒神社(長江) 八幡車(新貝) 宮前社(鍬影) 八王子社(稗原)') },
  { id: 'kone', ja: '許禰神社例祭', en: 'Mikura Festival', place: '森町 三倉', placeEn: 'Mikura, Mori', m: 10, date: '2026.10.24–25',
    yatai: y('共盛社(三倉) 西宮社(中村) 昭運社(黒田)') },
  { id: 'mori', ja: '遠州森のまつり', en: 'Mori Festival', place: '森町', placeEn: 'Mori', m: 11, date: '2026.11.6–8',
    yatai: y('凱生社(天宮) 谷本社(城下) 慶雲社(向天方) 睦栄社(戸綿) 湧水社(南町) 桑水社(下宿) 明開社(明治町) 沿海社(川原町) 藤雲社(栄町) 北街社(新町) 比雲社(仲横町) 鳳雲社(大門) 龍生社(西幸町)') },
  { id: 'kinen', ja: '記念曳き廻し', en: 'Commemorative parades', place: '落慶・新調・周年', placeEn: 'New floats & anniversaries', m: 0, date: '', yatai: [] },
]
// 動画ID, 再生回数（asOf時点）
export const popular = [['NImUCrUs8X4', '1.2万'], ['YwJsRLhW8kA', '1.1万'], ['Ub8TkQLFXh0', '9,169'], ['tyMwerzb22s', '8,461'], ['WBKtizD04F0', '7,473'], ['qD9heMjTrBA', '7,416']]
export const legoShorts = [['sBLHatjNjzg', '令和七年 家のまつり 三日目夜'], ['dMyR7mQLYg0', '令和八年 レゴ凱生社(天宮)'], ['hyWadHLaNXk', '令和八年 レゴ三島社(菅ヶ谷)'], ['EL65Et4wU94', '令和八年 三日目 全社練り']]
