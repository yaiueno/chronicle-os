import type { Language, WorldState } from '../types/world';

export function buildMeiji1868(lang: Language = 'ja'): WorldState {
  const ja = lang === 'ja';
  const date = ja ? '1868年1月' : 'Jan 1868';
  const now = Date.now();

  return {
    id: 'preset-meiji-1868',
    presetId: 'meiji-1868',
    worldLanguage: lang,
    storyBeatIndex: 0,
    title: ja ? '1868: Dawn of Meiji' : '1868: Dawn of Meiji',
    subtitle: ja
      ? '戊辰前夜・列強と内戦のはざま'
      : 'Eve of the Restoration · Power, Steam & Treaties',
    era: ja ? '1868年・幕末維新分岐' : '1868 · Alternate Restoration',
    genre: ja ? '歴史改変・国家運営' : 'Alternate History Strategy',
    premise: ja
      ? '慶応4年正月、鳥羽・伏見の緊張が臨界点に達する中、あなたは「京都新政局・総裁顧問」として旧幕府・雄藩・外国公使団の利害が交錯する列島の舵を握る。流血の内戦を避けて平和裡に近代化へ繋ぐか、あるいは新兵器の力で一気に中央集権を押し切るか。'
      : 'January 1868. As forces mass along the roads from Osaka to Kyoto, you advise the Provisional Council of Kyoto amidst rival domains, shogunal loyalists, and foreign legations. Can you forge a unified modern state without plunging the archipelago into ruinous civil war?',
    playerRole: ja ? '京都新政局 総裁顧問' : 'Chief Counselor, Kyoto Council',
    mapSubtitle: ja ? '日本列島・街道および開港地網' : 'Archipelago · Post Roads & Treaty Ports',
    pressName: ja ? '中外新聞・瓦版速報' : 'Chugai Gazette',
    pulseName: ja ? '市中辻噂ボード' : 'Town Rumor Wire',
    turn: 1,
    date,
    dateUnitHint: ja ? '1ターン = +1ヶ月' : '+1 month per turn',
    updatedAt: now,
    metrics: [
      {
        id: 'stability',
        name: ja ? '治安安定' : 'Domestic Order',
        unit: '%',
        value: 46,
        min: 0,
        max: 100,
        previousValue: 52,
        history: [62, 58, 52, 46],
        polarity: 'higher_better',
        description: ja ? '街道と城下町の治安・一揆抑制指数' : 'Order across post towns and provinces',
      },
      {
        id: 'economy',
        name: ja ? '国庫信用' : 'Treasury Credit',
        unit: '%',
        value: 41,
        min: 0,
        max: 100,
        previousValue: 44,
        history: [49, 47, 44, 41],
        polarity: 'higher_better',
        description: ja ? '両替商信用・関税収入・新貨準備' : 'Merchant guild credit and tariff reserves',
      },
      {
        id: 'tension',
        name: ja ? '内戦危機' : 'Civil War Risk',
        unit: '%',
        value: 74,
        min: 0,
        max: 100,
        previousValue: 61,
        history: [45, 51, 61, 74],
        polarity: 'lower_better',
        description: ja ? '全国的武力衝突の切迫度（低いほど平和）' : 'Imminence of nationwide armed conflict',
      },
      {
        id: 'legitimacy',
        name: ja ? '朝廷・公論' : 'Legitimacy',
        unit: '%',
        value: 57,
        min: 0,
        max: 100,
        previousValue: 55,
        history: [50, 52, 55, 57],
        polarity: 'higher_better',
        description: ja ? '諸藩および在留公使団からの統治正統性' : 'Recognition by domains and foreign envoys',
      },
    ],
    factions: [
      {
        id: 'satcho',
        name: ja ? '新政府軍（薩長連合）' : 'Restoration Alliance',
        shortName: ja ? '新政府' : 'Alliance',
        color: '#1C4D7A',
        relation: 62,
        power: 68,
        stanceNote: ja ? '徹底抗戦と大政の完全接収を主張' : 'Pushing for decisive military consolidation',
      },
      {
        id: 'bakufu',
        name: ja ? '旧幕府・会津桑名連合' : 'Shogunal Loyalists',
        shortName: ja ? '旧幕府' : 'Loyalists',
        color: '#B93815',
        relation: -48,
        power: 64,
        stanceNote: ja ? '大坂城に兵力を集結し君側排除を要求' : 'Massing troops at Osaka while demanding fair representation',
      },
      {
        id: 'tosa_moderate',
        name: ja ? '公議政体・中立諸藩' : 'Conciliar Domains',
        shortName: ja ? '公議派' : 'Conciliar',
        color: '#1F6F50',
        relation: 35,
        power: 45,
        stanceNote: ja ? '列藩会議による平和的権力移行を模索' : 'Advocating a bicameral council to avert bloodshed',
      },
      {
        id: 'envoys',
        name: ja ? '開港地外国公使団' : 'Foreign Legations',
        shortName: ja ? '公使団' : 'Envoys',
        color: '#7C5A2B',
        relation: 15,
        power: 70,
        stanceNote: ja ? '局外中立宣言の準備と居留地警備を要求' : 'Preparing neutrality proclamation; guarding treaty ports',
      },
    ],
    regions: [
      {
        id: 'kyoto',
        name: ja ? '京都・御所' : 'Kyoto Court',
        x: 49,
        y: 57,
        controllerId: 'satcho',
        stability: 64,
        importance: 'capital',
        neighbors: ['osaka', 'kanazawa', 'edo'],
        statusNote: ja ? '小御所会議後の政局が緊迫、諸藩使者が往来' : 'Council chambers tense as domain envoys crowd the city',
      },
      {
        id: 'osaka',
        name: ja ? '大坂・兵庫港' : 'Osaka & Hyogo',
        x: 41,
        y: 66,
        controllerId: 'bakufu',
        stability: 34,
        importance: 'flashpoint',
        neighbors: ['kyoto', 'nagasaki'],
        statusNote: ja ? '鳥羽・伏見街道に両軍の前衛が対峙' : 'Vanguard columns facing off along the Toba-Fushimi road',
      },
      {
        id: 'nagasaki',
        name: ja ? '長崎・薩摩口' : 'Nagasaki Port',
        x: 17,
        y: 74,
        controllerId: 'satcho',
        stability: 71,
        importance: 'hub',
        neighbors: ['osaka'],
        statusNote: ja ? '洋式銃器と蒸気船の荷揚げが活発' : 'Active unloading of breech-loading rifles and coal',
      },
      {
        id: 'kanazawa',
        name: ja ? '北陸・金沢' : 'Kanazawa',
        x: 56,
        y: 41,
        controllerId: 'tosa_moderate',
        stability: 68,
        importance: 'outpost',
        neighbors: ['kyoto', 'aizu'],
        statusNote: ja ? '加賀百万石が日和見と中立の間で揺れる' : 'Kaga leadership weighing neutrality vs. alignment',
      },
      {
        id: 'edo',
        name: ja ? '江戸・横浜' : 'Edo & Yokohama',
        x: 74,
        y: 50,
        controllerId: 'bakufu',
        stability: 50,
        importance: 'capital',
        neighbors: ['kyoto', 'aizu'],
        statusNote: ja ? '外国人居留地の警戒厳重、商取引が停滞' : 'Yokohama foreign settlement on alert; rice prices climbing',
      },
      {
        id: 'aizu',
        name: ja ? '会津・奥羽諸藩' : 'Aizu & Northern League',
        x: 76,
        y: 32,
        controllerId: 'bakufu',
        stability: 58,
        importance: 'hub',
        neighbors: ['edo', 'kanazawa', 'hakodate'],
        statusNote: ja ? '藩境の防備固め、奥羽諸藩へ密使派遣' : 'Border passes fortified; envoys circulating across Tohoku',
      },
      {
        id: 'hakodate',
        name: ja ? '箱館・蝦夷地' : 'Hakodate',
        x: 82,
        y: 15,
        controllerId: 'envoys',
        stability: 73,
        importance: 'outpost',
        neighbors: ['aizu'],
        statusNote: ja ? '北方貿易港として外国艦船が入港中' : 'Northern treaty port hosting foreign survey vessels',
      },
    ],
    characters: [
      {
        id: 'okubo',
        name: ja ? '大久保 一蔵' : 'Ichizo Okubo',
        title: ja ? '新政局 参謀' : 'Chief Strategist, Alliance',
        factionId: 'satcho',
        avatarColor: '#1C4D7A',
        bio: ja
          ? '感情を排し、近代中央集権国家の樹立を冷徹に計算する実務家。'
          : 'Unsentimental architect focused on forging a unified centralized state.',
        trust: 50,
        unread: 1,
        messages: [
          {
            id: 'init-okubo-1',
            sender: 'npc',
            text: ja
              ? '顧問殿、大坂の兵はすでに鳥羽口へ動きつつあります。今ここで曖昧な妥協を許せば、新政は十年遅れる。軍資金を御用達商から引き出すか、それとも土佐の公議案で時間を稼ぐか、腹を決めていただきたい。'
              : 'Counselor, Osaka troops are already marching toward Toba. Half-measures now will set reform back a decade. Do we secure merchant war bonds or buy time with the Conciliar proposal?',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'katsu',
        name: ja ? '勝 麟太郎' : 'Rintaro Katsu',
        title: ja ? '旧幕府 海軍奉行並' : 'Naval Commissioner, Loyalists',
        factionId: 'bakufu',
        avatarColor: '#B93815',
        bio: ja
          ? '列強の干渉を何より恐れ、江戸と国の丸焼けを阻止すべく奔走する合理主義者。'
          : 'Pragmatic naval reformer racing to prevent foreign partition and urban ruin.',
        trust: 10,
        unread: 1,
        messages: [
          {
            id: 'init-katsu-1',
            sender: 'npc',
            text: ja
              ? 'おい、あんたが京都の新しい知恵袋かい。国内でドンパチやれば一番喜ぶのは横浜に軍艦を浮かべてる連中だぜ。大坂の連中をなだめる筋書きがあるなら、俺が海軍を抑えてやってもいい。'
              : 'So you are Kyoto’s new strategist. If we start shooting each other, the only winners are the gunboats anchored off Yokohama. Give me a face-saving exit and I will keep the fleet out of it.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'goto',
        name: ja ? '後藤 象二郎' : 'Shojiro Goto',
        title: ja ? '公議派 代表' : 'Conciliar Representative',
        factionId: 'tosa_moderate',
        avatarColor: '#1F6F50',
        bio: ja
          ? '雄藩合議と議会制による無血転換を信じる弁舌家。'
          : 'Eloquent advocate of a constitutional upper council of domains.',
        trust: 34,
        unread: 0,
        messages: [
          {
            id: 'init-goto-1',
            sender: 'npc',
            text: ja
              ? '諸侯が膝を突き合わせる「公議所」の即時開会をご提案ください。戦わずして新時代の枠組みが定まります。'
              : 'Call an immediate assembly of domain lords—we can settle the succession without firing a single cannon.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'parkes',
        name: ja ? 'H・パークス卿' : 'Sir Harry Parkes',
        title: ja ? '英国公使' : 'British Minister',
        factionId: 'envoys',
        avatarColor: '#7C5A2B',
        bio: ja
          ? '通商条約の履行と居留地の安全を第一に求める老練な外交官。'
          : 'Sharp diplomat prioritizing treaty enforcement, trade access, and port security.',
        trust: 15,
        unread: 0,
        messages: [
          {
            id: 'init-parkes-1',
            sender: 'npc',
            text: ja
              ? '我々が問うのはただ一つ。誰が日本の条約履行能力を保証するのか、という点です。開港場での秩序が保たれる限り、列強は中立を維持しましょう。'
              : 'Our concern is singular: who guarantees existing trade treaties and port safety? Keep order in Hyogo and Yokohama, and our squadrons stay neutral.',
            turn: 1,
            date,
          },
        ],
      },
    ],
    news: [
      {
        id: 'news-1868-1',
        turn: 1,
        date,
        headline: ja
          ? '鳥羽・伏見の街道筋に緊迫、大坂方先鋒が上洛態勢'
          : 'Tensions Peak Along Toba-Fushimi Road as Osaka Columns Advance',
        summary: ja
          ? '正月三日、旧幕府側の軍勢が京への進軍を伺う構えを見せ、新政局および薩長部隊との緊張が極限に達している。京都市中では豪商らが資産疎開を始めた。'
          : 'Forward columns from Osaka Castle have massed near the southern approaches to Kyoto, prompting merchant houses to board up storefronts.',
        outlet: ja ? '中外新聞・瓦版速報' : 'Chugai Gazette',
        severity: 'breaking',
      },
      {
        id: 'news-1868-2',
        turn: 1,
        date,
        headline: ja
          ? '兵庫・横浜の外国商館、金銀相場の乱高下に警戒'
          : 'Foreign Houses in Hyogo and Yokohama Brace for Currency Volatility',
        summary: ja
          ? '政情不安により一分銀と洋銀の交換相場が急変。公使団は新旧いずれの政権に対しても条約遵守を強く求めている。'
          : 'Silver exchange rates swung wildly today as foreign envoys demanded formal written assurances on open-port tariffs.',
        outlet: ja ? '横浜貿易新報' : 'Yokohama Trade Herald',
        severity: 'major',
      },
    ],
    socialPosts: [
      {
        id: 'post-1868-1',
        turn: 1,
        date,
        author: ja ? '京・四条の両替商' : 'Shijo Moneychanger',
        handle: '@shijo_ryogae',
        role: ja ? '町衆・商人' : 'Merchant Guild',
        content: ja
          ? '鳥羽のほうで荷車の通行止めが始まったらしい。御用金の話がまた来たら店を畳むしかないぞ…早く収まってくれ。 #京都'
          : 'Carts are already being turned back near Toba. If another forced war loan hits Shijo tonight, half the guild will shut its doors.',
        sentiment: 'alarmed',
        likes: 214,
        reposts: 76,
        tags: ['商売', '京都'],
      },
      {
        id: 'post-1868-2',
        turn: 1,
        date,
        author: ja ? '匿名浪士' : 'Wandering Ronin',
        handle: '@kamo_blade',
        role: ja ? '市中浪士' : 'Ronin',
        content: ja
          ? 'ここで引いたら薩長も御仕舞いよ！錦の御旗を掲げて一気に大坂城まで押し返すべし！'
          : 'Yielding now destroys everything gained at the palace. Raise the imperial banner and march straight to Osaka!',
        sentiment: 'critical',
        likes: 162,
        reposts: 58,
        tags: ['尊王', '決戦'],
      },
      {
        id: 'post-1868-3',
        turn: 1,
        date,
        author: ja ? '長崎通詞見習い' : 'Nagasaki Translator',
        handle: '@dejima_wire',
        role: ja ? '開港地書記' : 'Port Clerk',
        content: ja
          ? '英国公使館の書記官曰く、兵庫沖の軍艦はもし双方で通商保証書を出せば動かぬ由。外交文書一本で戦局が変わるかもしれぬ。'
          : 'Word at the British legation is that gunboats off Hyogo will hold fire if both sides sign a customs guarantee.',
        sentiment: 'neutral',
        likes: 289,
        reposts: 103,
        tags: ['外交', '開港'],
      },
      {
        id: 'post-1868-4',
        turn: 1,
        date,
        author: ja ? '土佐藩書生' : 'Tosa Scholar',
        handle: '@tosa_council',
        role: ja ? '諸藩書生' : 'Scholar',
        content: ja
          ? '西洋に遅れぬためには内輪で鉄砲を撃ち合っている場合ではない。公議政体こそ唯一の道だ。'
          : 'With Western steamships at our gates, we cannot afford to burn our own treasury in a civil war. A shared council is the only sane path.',
        sentiment: 'support',
        likes: 340,
        reposts: 121,
        tags: ['公議', '維新'],
      },
    ],
    timeline: [
      {
        id: 'turn-1-1868',
        turn: 1,
        date,
        action: ja ? '京都新政局 初動評議' : 'Provisional Council Convened',
        narrative: ja
          ? '慶応4年正月。王政復古の大号令から程なく、大坂城の旧幕府勢力と京都の新政府軍が鳥羽・伏見を挟んで一触即発の対峙に入った。軍資も銃弾も乏しい中、列島統一への第一歩をどの路線で踏み出すか、総裁顧問の決断が待たれている。'
          : 'New Year 1868. With loyalties split between the Kyoto court and Osaka Castle, forward pickets stand within musket range along the Toba-Fushimi highway. Treasury reserves are thin and foreign squadrons watch every port.',
        metricChanges: [],
      },
    ],
    suggestedActions: ja
      ? [
          '外国公使団へ開港・条約継承を正式保証し、中立維持と関税収入の確保を取り付ける',
          '公議派と勝麟太郎の線を繋ぎ、旧幕府側の列藩会議参加と無血停戦を極秘に交渉する',
          '大久保の進言を容れ、大坂豪商から御用金を調達して鳥羽・伏見の防衛線へ最新洋式銃を急派する',
        ]
      : [
          'Issue formal treaty guarantees to the Foreign Legations to lock in port neutrality and tariff revenue',
          'Bridge Shojiro Goto and Rintaro Katsu to broker a ceasefire and shared Council of Domains',
          'Authorize merchant bonds with Okubo and rush modern breechloaders to the Toba-Fushimi line',
        ],
    objective: {
      title: ja
        ? '列島平穏統一と新政承認（期限 T6）'
        : 'Settle Succession & Recognition (By T6)',
      deadlineTurn: 6,
      status: 'active',
      winConditions: [
        {
          metricId: 'tension',
          op: '<=',
          target: 50,
          label: ja ? '内戦危機 50%以下' : 'Civil War Risk ≤ 50%',
        },
        {
          metricId: 'legitimacy',
          op: '>=',
          target: 70,
          label: ja ? '朝廷・公論 70%以上' : 'Legitimacy ≥ 70%',
        },
      ],
      loseConditions: [
        {
          metricId: 'tension',
          op: '>=',
          target: 92,
          label: ja ? '内戦危機 92%以上' : 'Civil War Risk ≥ 92%',
        },
        {
          metricId: 'economy',
          op: '<=',
          target: 15,
          label: ja ? '国庫信用 15%以下' : 'Treasury Credit ≤ 15%',
        },
      ],
    },
    snapshots: [],
  };
}
