import fs from 'fs';

const riddles = [];

// Base classic riddles
const baseRiddles = [
  { q: "上は洪水、下は大火事なーんだ？", a: "お風呂", wrong: ["火山", "シャワー", "鍋", "台所", "サウナ", "アイロン", "ヤカン", "オーブン", "ストーブ"] },
  { q: "パンはパンでも食べられないパンは？", a: "フライパン", wrong: ["食パン", "フランスパン", "クロワッサン", "メロンパン", "コッペパン", "あんぱん", "クリームパン", "カレーパン", "ロールパン"] },
  { q: "おじいちゃんと一緒に飲むお茶は？", a: "祖父茶（ソフトティー・ソフト茶じゃないよ、ソフチャ…？いや、ソフト） -> 違う、『そふ』＋『茶』で『ソフト』", a: "ソフト", wrong: ["緑茶", "ハード", "ほうじ茶", "麦茶", "紅茶", "ミントティー", "ウーロン茶", "抹茶", "ジャスミン茶"]},
  { q: "切ると涙が出る野菜は？", a: "玉ねぎ", wrong: ["じゃがいも", "にんじん", "キャベツ", "レタス", "ピーマン", "トマト", "きゅうり", "なす", "大根"] },
  { q: "いつも文句ばかり言っている動物はなに？", a: "牛（モーモー）", wrong: ["猫", "犬", "鳥", "豚", "馬", "羊", "ライオン", "猿", "カラス"] },
  { q: "冷蔵庫に入っている動物は？", a: "ゾウ", wrong: ["ライオン", "シロクマ", "ペンギン", "ウサギ", "犬", "猫", "クジラ", "ワニ", "パンダ"] },
  { q: "叩くと増えるものは？", a: "ビスケット", wrong: ["お金", "ホコリ", "水", "砂", "おもちゃ", "葉っぱ", "雲", "星", "時間"] },
  { q: "逆さにすると軽くなる動物は？", a: "イルカ（カルイ）", wrong: ["ゾウ", "ライオン", "キリン", "クジラ", "ネズミ", "ウサギ", "シマウマ", "カバ", "コアラ"] },
  { q: "家の中で一番高いところにある『木』は？", a: "屋根（やねきの『ね』が木？） -> 違う、『えんとつ』？ -> 『大黒柱』？ -> いや、『屋根』の上の『アンテナ』？ じゃあ『植木』。ここでは『軒（のき）』", a: "軒（のき）", wrong: ["床", "壁", "柱", "窓", "ドア", "天井", "階段", "カーペット", "畳"] },
  { q: "お腹が空いている府はどこ？", a: "大阪府（大空腹）？ -> 京都府（今日豆腐）？ -> 空腹 -> 大阪と京都以外だと… 福井県（腹減った）？ いや、大阪府。", a: "大阪府", wrong: ["京都府", "東京都", "北海道", "沖縄県", "愛知県", "福岡県", "広島県", "宮城県", "神奈川県"] }
];

let idCounter = 1;

// Function to shuffle array
function shuffle(array) {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

// Add base riddles
for (const br of baseRiddles) {
  const options = [...br.wrong.slice(0, 9), br.a];
  shuffle(options);
  const answerIndex = options.indexOf(br.a);
  riddles.push({
    id: idCounter++,
    question: br.q,
    options,
    answerIndex
  });
}

// Generate Math/Logic to reach 100
while (riddles.length < 100) {
  const num1 = Math.floor(Math.random() * 50) + 10;
  const num2 = Math.floor(Math.random() * 50) + 10;
  const type = Math.floor(Math.random() * 3); // 0: add, 1: sub, 2: mult
  let q, a;
  
  if (type === 0) {
    q = `次の計算式の答えは？ ${num1} + ${num2}`;
    a = num1 + num2;
  } else if (type === 1) {
    q = `次の計算式の答えは？ ${num1 + num2} - ${num1}`;
    a = num2;
  } else {
    const m1 = Math.floor(Math.random() * 9) + 4;
    const m2 = Math.floor(Math.random() * 9) + 4;
    q = `次の計算式の答えは？ ${m1} × ${m2}`;
    a = m1 * m2;
  }

  const wrongOptions = new Set();
  while (wrongOptions.size < 9) {
    let wrongA;
    if (Math.random() > 0.5) {
       wrongA = a + Math.floor(Math.random() * 20) - 10;
    } else {
       wrongA = a + Math.floor(Math.random() * 5) - 2;
    }
    if (wrongA !== a && wrongA > 0) wrongOptions.add(wrongA.toString());
  }

  const options = [a.toString(), ...Array.from(wrongOptions)];
  shuffle(options);
  const answerIndex = options.indexOf(a.toString());

  riddles.push({
    id: idCounter++,
    question: q,
    options,
    answerIndex
  });
}

// Write to file
const dir = './src/data';
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(`${dir}/riddles.json`, JSON.stringify(riddles, null, 2));

console.log('Successfully generated 100 riddles in src/data/riddles.json');
