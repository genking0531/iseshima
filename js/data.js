// しおりの内容をまとめたデータ。
// 行程、宿と交通(宿、移動の予定、参考リンク)、観光地とグルメ、お土産は、このファイルを書き換えるだけで画面に反映される。
// 書き換え方は README.md の「しおりの内容を書き換える」を参照する。
//
// 12月26日と27日の1泊2日の行程である。昼ごはんの店(七越茶屋、はいからさん)と宿泊先(伊勢神泉)は決まっている。
// (仮)の付いた時刻はまだ決まっていない。決まったら、「(仮)」の部分を書き換える。

export const shiori = {
  // しおりの題と、題の下に出す一行。
  title: '伊勢志摩旅行',
  subtitle: '年末の家族旅行 1泊2日',

  // しおりの最初に出すお知らせ。空の文字列('')にすると表示しない。
  notice: '(仮)の付いた時刻は調整中です。決まったら書き換えます。',

  // 日ごとの行程。
  //   label: 日の名前 / date: 日付
  //   items: その日の予定。time(時刻)、place(行き先)、icon(アイコンの種類)
  //   時刻は「8:00」や「13:30」のように時:分で書く。決まっていない時刻は「9:30(仮)」のように後ろに「(仮)」を付ける。
  //   「(仮)」の付いた時刻は、画面にそのまま出て、先頭の時:分で並ぶ。
  //   並べる順は自由で、画面では時刻の早い順に並ぶ。
  //   icon は、時刻と行き先の間に出すアイコンの種類で、次の名前から選ぶ(js/shiori.js の ICON_NAMES と同じ一覧)。
  //     'train'(電車)、'bus'(バス)、'arrival'(到着)、'meal'(食事)、'aquarium'(水族館)、'shrine'(参拝)、
  //     'hotel'(宿)、'route'(移動)、'sightseeing'(観光)、'gourmet'(グルメ)、'link'(リンク)、
  //     'itinerary'(行程)、'stay'(宿と交通)、'spots'(観光地とグルメ)、'souvenir'(お土産)、'default'(汎用)
  //   icon を書かないときや、この一覧にない名前を書いたときは、汎用のアイコン(丸い点)が出る。
  days: [
    {
      label: '1日目',
      date: '12月26日',
      items: [
        { time: '9:13', place: '鶴橋駅から伊勢志摩ライナーに乗車', icon: 'train' },
        { time: '11:08', place: '鳥羽駅に到着', icon: 'arrival' },
        { time: '11:30(仮)', place: '昼ごはん: 七越茶屋(滞在の目安 1時間半)', icon: 'meal' },
        { time: '13:00(仮)', place: '鳥羽水族館', icon: 'aquarium' },
        // 中之郷駅からの電車は2案ある。どちらに乗るかで近鉄伊勢市駅の到着時刻が変わるため、2つの行に分けて書く。
        { time: '16:22', place: '中之郷駅から近鉄電車に乗車(案1: 近鉄伊勢市駅 16:42着)', icon: 'train' },
        { time: '16:52', place: '中之郷駅から近鉄電車に乗車(案2: 近鉄伊勢市駅 17:15着)', icon: 'train' },
        { time: '18:00', place: '夕食(宿泊先: 伊勢神泉)', icon: 'hotel' },
      ],
    },
    {
      label: '2日目',
      date: '12月27日',
      items: [
        { time: '9:30(仮)', place: '伊勢神宮 外宮を参拝', icon: 'shrine' },
        // バスの2つの行は案である。「(案)」は時刻の欄には書かず、行き先の文の中に書く。
        { time: '11:39', place: '外宮前からバスに乗車(案: 内宮前 11:56着)', icon: 'bus' },
        { time: '12:30', place: '昼ごはん: はいからさん', icon: 'meal' },
        { time: '13:30(仮)', place: '伊勢神宮 内宮を参拝', icon: 'shrine' },
        { time: '15:35', place: '内宮前からバスに乗車(案: 伊勢市駅前 15:56着)', icon: 'bus' },
        { time: '16:43', place: '近鉄伊勢市駅からしまかぜに乗車', icon: 'train' },
        { time: '18:16', place: '鶴橋駅に到着', icon: 'arrival' },
      ],
    },
  ],

  // 宿。label: 何泊目か / name: 名前
  //   links: リンク(省略できる)。{ label: '表示名', url: 'https://…' } の形で並べる。公式サイトのリンクをここに書く。
  //   url は https:// で始まるものだけが画面に出る。リンクは新しいタブで開く。
  hotels: [
    {
      label: '1泊目(12月26日)',
      name: '伊勢神泉',
      links: [{ label: '公式サイト', url: 'https://www.iseshinsen.jp/' }],
    },
  ],

  // 移動の予定。label: いつの移動か / from: 出発地 / to: 到着地 / means: 手段
  //   car: 号車 / seats: 座席(どちらも省略できる。書いたときだけ「号車」「座席」の欄が出る。行程表には出ない)
  transports: [
    {
      label: '1日目 行き',
      from: '鶴橋駅(9:13発)',
      to: '鳥羽駅(11:08着)',
      means: '近鉄特急 伊勢志摩ライナー',
      car: '5号車',
      seats: '6A~6F',
    },
    {
      label: '1日目 夕方',
      from: '中之郷駅(16:22発 または 16:52発)',
      to: '近鉄伊勢市駅(16:42着 または 17:15着)',
      means: '近鉄電車',
    },
    {
      label: '2日目 外宮から内宮(案)',
      from: '外宮前(11:39発)',
      to: '内宮前(11:56着)',
      means: 'バス',
    },
    {
      label: '2日目 内宮から近鉄伊勢市駅(案)',
      from: '内宮前(15:35発)',
      to: '伊勢市駅前(15:56着)',
      means: 'バス',
    },
    {
      label: '2日目 帰り',
      from: '近鉄伊勢市駅(16:43発)',
      to: '鶴橋駅(18:16着)',
      means: '近鉄特急 しまかぜ',
      car: '4号車',
      seats: '2A~2F',
    },
  ],

  // 参考リンク。「宿と交通」の「参考リンク」の欄に出る。{ label: '表示名', url: 'https://…' } の形で並べる。
  //   url は https:// で始まるものだけが画面に出る。リンクは新しいタブで開く。
  //   リンクを1件も出さないときは [] にする(欄ごと出なくなる)。
  references: [{ label: 'バスの時刻表(三重交通)', url: 'https://www.sanco.co.jp/krs/' }],

  // 観光地とグルメ。category: 区分('観光'、'グルメ'、'宿' など) / name: 名前 / description: 短い説明
  //   区分が 'グルメ' の項目はグルメの色で、'お土産' の項目はお土産の色で、それ以外の区分は観光と同じ色で出る。
  //   place: 場所(省略できる。例: 'おかげ横丁')。書いたときだけ、名前のすぐ下に場所の欄が出る。(お土産とグルメ FR2.1)
  //   links: リンク(省略できる)。{ label: '表示名', url: 'https://…' } の形で並べる。
  //   url は https:// で始まるものだけが画面に出る。リンクは新しいタブで開く。行程表には出ない。
  spots: [
    {
      category: '観光',
      name: '伊勢神宮',
      description: '内宮(皇大神宮)と外宮(豊受大神宮)を中心とする神社です。外宮から内宮の順にお参りします。',
      links: [
        { label: '外宮(豊受大神宮)の案内', url: 'https://www.isejingu.or.jp/about/geku/' },
        { label: '内宮(皇大神宮)の案内', url: 'https://www.isejingu.or.jp/about/naiku/' },
        { label: 'はじめての参拝(基本情報)', url: 'https://www.isejingu.or.jp/first/beginner.html' },
        { label: '参拝の回り方(外宮のコース)', url: 'https://www.isejingu.or.jp/visit/course/geku.html' },
      ],
    },
    {
      category: '観光',
      name: 'おかげ横丁',
      description: '内宮の門前町にある、古い町並みを再現した通りです。食べ歩きやお土産選びを楽しめます。',
      links: [{ label: '公式サイト', url: 'https://okageyokocho.com/' }],
    },
    {
      category: '観光',
      name: '鳥羽水族館',
      description: '海や川のたくさんの生き物に会える水族館です。ジュゴンなどの珍しい生き物もいます。',
      links: [
        { label: '公式サイト', url: 'https://aquarium.co.jp/' },
        { label: 'チケット購入', url: 'https://webket.jp/pc/ticket/index?fc=00233&ac=0000' },
      ],
    },
    {
      category: 'グルメ',
      name: '伊勢うどん',
      description: '太くてやわらかい麺に、濃い色のたれをからめて食べるうどんです。',
    },
    {
      category: 'グルメ',
      name: '赤福餅',
      description: 'お餅をこしあんで包んだ、伊勢の名物のお菓子です。',
    },
    {
      category: 'グルメ',
      name: '手こね寿司',
      description: '漬けにしたかつおなどの魚を酢飯と合わせた、志摩の郷土料理です。',
    },
    {
      category: 'グルメ',
      name: 'へんば餅',
      description: '伊勢の名物で、こしあんを包んで焼いたお餅です。',
      links: [{ label: '公式サイト', url: 'https://henbaya.jp/' }],
    },
    {
      category: 'グルメ',
      name: '七越茶屋',
      description: '1日目(12月26日)の昼ごはんのお店です。',
      links: [{ label: '食べログ', url: 'https://tabelog.com/mie/A2403/A240302/24000283/' }],
    },
    {
      category: 'グルメ',
      name: 'はいからさん',
      description: '2日目(12月27日)の昼ごはんのお店です。',
      links: [{ label: '食べログ', url: 'https://tabelog.com/mie/A2403/A240301/24004385/' }],
    },
    // ここから下の4件は、お土産とグルメ FR3.1 で足したグルメのお店。説明は「<場所>にあるお店です。」にする。(お土産とグルメ FR4.1、FR4.2)
    {
      category: 'グルメ',
      name: '豚捨',
      place: 'おかげ横丁',
      description: 'おかげ横丁にあるお店です。',
      links: [{ label: '公式サイト', url: 'https://www.butasute.co.jp/butasute-okage/' }],
    },
    {
      category: 'グルメ',
      name: 'フルーツラボ',
      place: 'おかげ横丁',
      description: 'おかげ横丁にあるお店です。',
      links: [{ label: '公式サイト', url: 'https://okageyokocho.com/tenpo/fruitlab/' }],
    },
    {
      category: 'グルメ',
      name: '翠',
      place: 'おかげ横丁',
      description: 'おかげ横丁にあるお店です。',
      links: [{ label: '公式サイト', url: 'https://i-ocha.jp/' }],
    },
    {
      category: 'グルメ',
      name: '山村乳業',
      place: '外宮参道',
      description: '外宮参道にあるお店です。',
      links: [{ label: '公式サイト', url: 'https://yamamuramilk.co.jp/?mode=f1#milk' }],
    },
  ],

  // お土産。「お土産」の区分にカードで出る。書き方は観光地とグルメ(spots)と同じ。(お土産とグルメ FR1.2、FR2.1)
  //   category: 区分('お土産' と書くと、お土産の色とアイコンで出る) / name: 名前 / description: 短い説明
  //   place: 場所(省略できる。例: 'おかげ横丁')。書いたときだけ、名前のすぐ下に場所の欄が出る。
  //   links: リンク(省略できる)。{ label: '表示名', url: 'https://…' } の形で並べる。
  //   url は https:// で始まるものだけが画面に出る。リンクは新しいタブで開く。
  //   お店を1件も出さないときは [] にする(「まだ登録されていません。」と出る)。
  souvenirs: [
    {
      category: 'お土産',
      name: '若松屋',
      place: 'おかげ横丁',
      description: 'おかげ横丁にあるお店です。',
      links: [{ label: '公式サイト', url: 'https://okageyokocho.com/tenpo/wakamatsuya/' }],
    },
    {
      category: 'お土産',
      name: '伊勢醤油本舗',
      place: 'おかげ横丁',
      description: 'おかげ横丁にあるお店です。',
      links: [{ label: '公式サイト', url: 'https://okageyokocho.com/tenpo/iseshoyu/' }],
    },
    {
      category: 'お土産',
      name: '伊勢百貨店',
      place: '外宮参道',
      description: '外宮参道にあるお店です。',
      links: [{ label: '公式サイト', url: 'https://www.iseshinsen.jp/stay/isemiyage.php' }],
    },
  ],

  // 合言葉の SHA-256 のハッシュ値(16進の64文字)。合言葉そのものはここに書かない。
  // いまの値は仮の合言葉のもの。URL を家族に送る前に、README.md の「合言葉を変える」の手順で必ず差し替える。
  passcodeHash: 'af61cebb99f09ecb7d5d43c53e2a27954c48f8e201588d401986c5bc78eed3f6',
};
