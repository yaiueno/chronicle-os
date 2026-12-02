import type { Language, WorldState } from '../types/world';

export const GEO_FACTION_STYLES: Record<
  string,
  { color: string; labelJa: string; labelEn: string }
> = {
  japan: { color: '#B93815', labelJa: '大日本帝国', labelEn: 'Empire of Japan' },
  china_roc: { color: '#C98A2C', labelJa: '中華民国（国民政府）', labelEn: 'Republic of China' },
  cpc: { color: '#8F2424', labelJa: '中国共産党（延安）', labelEn: 'CPC (Yan’an)' },
  ussr: { color: '#9E2A2B', labelJa: 'ソビエト連邦', labelEn: 'Soviet Union' },
  uk: { color: '#C45B6B', labelJa: '大英帝国', labelEn: 'British Empire' },
  usa: { color: '#2E5E8C', labelJa: 'アメリカ合衆国', labelEn: 'United States' },
  germany: { color: '#4A5568', labelJa: 'ドイツ国', labelEn: 'Germany' },
  france: { color: '#3B6EA5', labelJa: 'フランス共和国', labelEn: 'France' },
  italy: { color: '#3D7A5A', labelJa: 'イタリア王国', labelEn: 'Italy' },
  dutch: { color: '#D0702B', labelJa: 'オランダ領東インド', labelEn: 'Dutch East Indies' },
  spain: { color: '#B89B3C', labelJa: 'スペイン', labelEn: 'Spain' },
  portugal: { color: '#5D8A66', labelJa: 'ポルトガル', labelEn: 'Portugal' },
  belgium: { color: '#8C7A47', labelJa: 'ベルギー', labelEn: 'Belgium' },
  east_europe: { color: '#7D7466', labelJa: '東欧諸国', labelEn: 'Eastern Europe' },
  middle_east: { color: '#9A8866', labelJa: '中東諸国', labelEn: 'Middle East' },
  latin_america: { color: '#6E8878', labelJa: '中南米諸国', labelEn: 'Latin America' },
  neutral: { color: '#BFB7A8', labelJa: '中立・非武装', labelEn: 'Neutral / Demilitarized' },
};

export function buildStorm1936(lang: Language = 'ja'): WorldState {
  const ja = lang === 'ja';
  const date = ja ? '1936年1月' : 'Jan 1936';
  const now = Date.now();

  return {
    id: 'preset-storm-1936',
    presetId: 'storm-1936',
    worldLanguage: lang,
    storyBeatIndex: 0,
    title: ja ? '1936: Eve of Storm' : '1936: Eve of Storm',
    subtitle: ja
      ? '昭和十一年・州割世界情勢と二・二六前夜'
      : '1936 · Divided China, Rhineland & Maritime Chokepoints',
    era: ja ? '1936年・両大戦間分岐' : '1936 · Interwar Grand Strategy',
    genre: ja ? '歴史分岐・地政学シム' : 'Interwar Geopolitical Strategy',
    premise: ja
      ? '1936年1月、帝国はロンドン海軍軍縮条約からの脱退を通告し無条約時代へ突入した。華北（冀察政務委員会）の緊迫、国内皇道派の決起圧力、欧州ラインラントの暗雲、そして南シナ海・パレンバン油田への補給網。あなたは最高統帥連絡会議の舵取り役として、地図上の各ステート（州）へ直接作戦を発令し、内乱と破滅的総力戦を回避しつつ国家を導く。'
      : 'January 1936. Tokyo has exited the London Naval Treaty amidst rising domestic coup tension, fractured Chinese warlord provinces across North China and Yan’an, German preparations along the demilitarized Rhineland, and fragile oil lanes through Palembang. Direct state-level operations directly on the world map to steer through the storm.',
    playerRole: ja ? '最高統帥連絡会議 主席総監' : 'Chief Coordinator, Supreme Council',
    mapSubtitle: ja
      ? '1936年 世界ステート割図（中国5州・ラインラント・パレンバン分割）'
      : '1936 World Provinces (China Split, Rhineland & Palembang)',
    pressName: ja ? '東京朝日・国際同盟電' : 'Imperial & Global Wire',
    pulseName: ja ? '情報局・世論電信' : 'Diplomatic & Civic Wire',
    turn: 1,
    date,
    dateUnitHint: ja ? '1ターン = +1ヶ月' : '+1 month per turn',
    updatedAt: now,
    geoMap: {
      geojsonUrl: './maps/world_1936_states.geojson',
      initialCenter: [115, 29],
      initialZoom: 2.75,
      playerFactionId: 'japan',
      presets: [
        { id: 'east_asia', labelJa: '東アジア', labelEn: 'East Asia', lon: 115, lat: 29, zoom: 2.75 },
        { id: 'sea', labelJa: '南方・油田', labelEn: 'South Seas', lon: 109, lat: 6, zoom: 3.1 },
        { id: 'europe', labelJa: '欧州・ライン', labelEn: 'Europe', lon: 11, lat: 49, zoom: 3.4 },
        { id: 'global', labelJa: '全世界', labelEn: 'Global', lon: 15, lat: 18, zoom: 1.05 },
      ],
    },
    stateOverrides: {},
    domesticFactions: [
      {
        id: 'kodo',
        name: ja ? '陸軍皇道派（青年将校）' : 'Imperial Way Faction (Army)',
        loyalty: 35,
        coupRisk: 'critical',
        stance: ja
          ? '農村困窮と重臣批判を掲げ昭和維新を主張、決起の気配濃厚'
          : 'Agitating for radical domestic overhaul amidst rural hardship',
      },
      {
        id: 'fleet',
        name: ja ? '海軍艦隊派（無条約強硬）' : 'Fleet Faction (Navy)',
        loyalty: 40,
        coupRisk: 'warning',
        stance: ja
          ? '主力艦増強・南進論を推し予算拡充を強く要求'
          : 'Pressing for heavy capital hulls and southern resource readiness',
      },
      {
        id: 'tosei',
        name: ja ? '陸軍統制派（総力戦官僚）' : 'Control Faction (Technocrats)',
        loyalty: 65,
        coupRisk: 'none',
        stance: ja
          ? '満州重工業化と国家総動員計画の秩序ある推進を主張'
          : 'Backing industrial planning in Manchukuo and army discipline',
      },
      {
        id: 'court',
        name: ja ? '宮中・重臣穏健派' : 'Court & Cabinet Moderates',
        loyalty: 70,
        coupRisk: 'none',
        stance: ja
          ? '英米協調と憲政維持による破滅戦争回避を模索'
          : 'Seeking diplomatic stability with London and Washington',
      },
      {
        id: 'air',
        name: ja ? '海軍航空・条約慎重派' : 'Naval Aviation Reformers',
        loyalty: 75,
        coupRisk: 'none',
        stance: ja
          ? '大艦巨砲ではなく基地航空・空母機動と対米回避を優先'
          : 'Prioritizing carrier aviation over costly battleship escalation',
      },
    ],
    sealanes: [
      {
        id: 'pacific_scrap',
        name: ja ? '太平洋航路（対米石油・屑鉄）' : 'Trans-Pacific Oil & Scrap Lane',
        active: true,
        supplyLabel: ja ? '輸入依存 78%' : '78% Crude & Scrap',
        statusDesc: ja
          ? '米国西海岸からの原油・機械輸入は通常継続中。華北・南方緊張で禁輸リスク上昇。'
          : 'US West Coast crude and steel shipments flowing; sensitive to China escalation.',
        coords: [
          [-122, 37],
          [-158, 22],
          [168, 28],
          [139, 35],
        ],
      },
      {
        id: 'indies',
        name: ja ? '南シナ海・パレンバン航路' : 'Palembang-South China Sea Lane',
        active: true,
        supplyLabel: ja ? '南方原油 10万t/月' : '100k t/mo Crude',
        statusDesc: ja
          ? '蘭印スマトラ島パレンバン油田から台湾・呉を結ぶ航路。英領シンガポール監視下。'
          : 'Sumatra oil transit past Singapore toward Taiwan and Kure.',
        coords: [
          [104, -2],
          [108, 7],
          [116, 17],
          [121, 24],
          [132, 34],
        ],
      },
    ],
    nationalProjects: [
      {
        id: 'kure_dock_4',
        name: ja ? '呉海軍工廠 第4ドック拡充工事' : 'Kure Naval Yard Dock No.4 Expansion',
        category: 'dock',
        monthsRemaining: 18,
        totalMonths: 24,
        status: 'in_progress',
        benefit: ja ? '大型正規空母・主力艦の同時建造枠 +1' : '+1 heavy hull construction slot',
      },
      {
        id: 'anshan_steel',
        name: ja ? '鞍山・昭和製鋼所 高炉増設' : 'Anshan Steelworks Blast Furnace',
        category: 'industry',
        monthsRemaining: 12,
        totalMonths: 18,
        status: 'in_progress',
        benefit: ja ? '満州鉄鋼自給率 +18%・本土輸送負担軽減' : '+18% continental steel self-sufficiency',
      },
    ],
    stressAnchors: [
      {
        id: 'kodo_coup',
        name: ja ? '二・二六 青年将校決起圧力' : 'Feb 26 Coup Pressure',
        pressure: 85,
        threshold: 80,
        status: 'critical',
        mitigationHint: ja
          ? '皇道派の説得・転任または東北農村緊急救済予算の執行'
          : 'Relieve rural distress or reassign radical regimental officers',
      },
      {
        id: 'rhineland_crisis',
        name: ja ? '欧州ラインラント進駐危機' : 'Rhineland Remilitarization Crisis',
        pressure: 76,
        threshold: 80,
        status: 'accumulating',
        mitigationHint: ja
          ? '欧州英仏の動向を注視し過度な対独同調を控える'
          : 'Monitor Franco-British deterrence responses in Western Europe',
      },
      {
        id: 'north_china_friction',
        name: ja ? '華北・冀察境界摩擦' : 'North China Border Friction',
        pressure: 68,
        threshold: 80,
        status: 'accumulating',
        mitigationHint: ja
          ? '華北（CHN_NORTH）での対話・現地経済協調による沈静化'
          : 'Pursue diplomatic settlement in North China (CHN_NORTH)',
      },
    ],
    scheduledEvents: [
      {
        id: 'rhineland_remilitarization',
        triggerTurn: 3,
        promptNote: ja
          ? '歴史イベント（1936年3月）: ドイツ軍がラインラント非武装地帯（DEU_RHINE）へ進駐します。territoryTransfers に { "stateId": "DEU_RHINE", "newFactionId": "germany" } を必ず含めてください。'
          : 'Scheduled world event (March 1936): German forces enter the demilitarized Rhineland (DEU_RHINE). Include { "stateId": "DEU_RHINE", "newFactionId": "germany" } in territoryTransfers.',
        fallbackTerritoryTransfers: [
          {
            stateId: 'DEU_RHINE',
            newFactionId: 'germany',
            controllerName: ja ? 'ドイツ国（ラインラント進駐）' : 'Germany (Remilitarized)',
            statusNote: ja
              ? '独軍がラインラント非武装地帯へ電撃進駐、英仏が激震'
              : 'German forces enter the Rhineland, shaking London and Paris',
          },
        ],
      },
    ],
    metrics: [
      {
        id: 'stability',
        name: ja ? '統制・治安' : 'Domestic Order',
        unit: '%',
        value: 62,
        min: 0,
        max: 100,
        previousValue: 62,
        history: [68, 66, 64, 62],
        polarity: 'higher_better',
        description: ja ? '本土・満州の行政統制と軍紀安定度' : 'Home islands and continental discipline',
      },
      {
        id: 'economy',
        name: ja ? '戦略備蓄' : 'Strategic Reserve',
        unit: '%',
        value: 54,
        min: 0,
        max: 100,
        previousValue: 54,
        history: [58, 57, 55, 54],
        polarity: 'higher_better',
        description: ja ? '石油・鉄鋼・外貨決済余力' : 'Crude oil, steel, and trade liquidity',
      },
      {
        id: 'tension',
        name: ja ? '国際緊張度' : 'Global Tension',
        unit: '%',
        value: 66,
        min: 0,
        max: 100,
        previousValue: 66,
        history: [49, 54, 60, 66],
        polarity: 'lower_better',
        description: ja ? '全面戦争・禁輸発動リスク（低いほど安全）' : 'Total war and embargo risk',
      },
      {
        id: 'legitimacy',
        name: ja ? '外交・内閣信任' : 'Cabinet Trust',
        unit: '%',
        value: 52,
        min: 0,
        max: 100,
        previousValue: 52,
        history: [56, 55, 53, 52],
        polarity: 'higher_better',
        description: ja ? '宮中・議会・諸外国からの信頼度' : 'Domestic and diplomatic credibility',
      },
    ],
    factions: [
      {
        id: 'japan',
        name: ja ? '大日本帝国' : 'Empire of Japan',
        shortName: ja ? '日本' : 'Japan',
        color: '#B93815',
        relation: 100,
        power: 76,
        stanceNote: ja ? '無条約時代入り、内政統制と大陸方針が分岐点' : 'Post-treaty crossroads between reform and expansion',
      },
      {
        id: 'china_roc',
        name: ja ? '中華民国（国民政府）' : 'Republic of China',
        shortName: ja ? '国民政府' : 'ROC',
        color: '#C98A2C',
        relation: -28,
        power: 54,
        stanceNote: ja ? '南京で中央軍を近代化しつつ華北主権を維持' : 'Modernizing central divisions while defending North China',
      },
      {
        id: 'uk',
        name: ja ? '英米海洋陣営' : 'Anglo-American Powers',
        shortName: ja ? '英米' : 'UK/US',
        color: '#2E5E8C',
        relation: -12,
        power: 90,
        stanceNote: ja ? '条約離脱に警戒しつつ経済・通商枠組みを維持' : 'Monitoring naval build-up and Chinese treaty ports',
      },
      {
        id: 'ussr',
        name: ja ? 'ソビエト連邦' : 'Soviet Union',
        shortName: ja ? 'ソ連' : 'USSR',
        color: '#9E2A2B',
        relation: -44,
        power: 82,
        stanceNote: ja ? '極東赤軍の機械化増強を進め満州国境を牽制' : 'Reinforcing Far Eastern mechanized forces along Amur',
      },
    ],
    regions: [
      {
        id: 'JPN',
        name: ja ? '帝都・東京' : 'Tokyo',
        x: 78,
        y: 32,
        controllerId: 'japan',
        stability: 58,
        importance: 'capital',
        neighbors: ['MNK', 'CHN_NORTH'],
        statusNote: ja ? '軍縮会議脱退直後、陸軍第一師団周辺の動きが不穏' : 'Rumors of unrest among Tokyo garrison officers',
      },
      {
        id: 'MNK',
        name: ja ? '満州国（新京）' : 'Manchukuo',
        x: 64,
        y: 26,
        controllerId: 'japan',
        stability: 66,
        importance: 'hub',
        neighbors: ['JPN', 'CHN_NORTH', 'RUS'],
        statusNote: ja ? '鞍山・撫順の重工業五カ年計画準備が進行中' : 'Industrial buildup active under Kwantung supervision',
      },
      {
        id: 'CHN_NORTH',
        name: ja ? '華北（北京・天津）' : 'North China',
        x: 52,
        y: 36,
        controllerId: 'china_roc',
        stability: 36,
        importance: 'flashpoint',
        neighbors: ['MNK', 'YEN', 'CHN_CENTRAL'],
        statusNote: ja ? '冀察政務委員会と駐屯軍が山海関・北平で対峙' : 'Tense standoff between 29th Army and northern garrisons',
      },
      {
        id: 'IDN_SUMATRA',
        name: ja ? 'スマトラ（パレンバン）' : 'Palembang',
        x: 41,
        y: 74,
        controllerId: 'uk',
        stability: 68,
        importance: 'flashpoint',
        neighbors: ['CHN_SOUTH'],
        statusNote: ja ? '東南アジア最大の製油拠点、南方航路の要' : 'Key East Indies crude oil hub along South Sea lane',
      },
      {
        id: 'DEU_RHINE',
        name: ja ? 'ラインラント' : 'Rhineland',
        x: 16,
        y: 22,
        controllerId: 'uk',
        stability: 38,
        importance: 'flashpoint',
        neighbors: [],
        statusNote: ja ? '非武装地帯。独軍の進駐準備情報が欧州で囁かれる' : 'Demilitarized zone bracing for German troop movements',
      },
    ],
    characters: [
      {
        id: 'ishihara',
        name: ja ? '石原 莞爾' : 'Kanji Ishihara',
        title: ja ? '参謀本部 作戦課長' : 'Operations Chief, General Staff',
        factionId: 'japan',
        avatarColor: '#B93815',
        bio: ja
          ? '対ソ防衛と満州工業化を最優先し、中国本土への戦線拡大には強硬に反対する戦略家。'
          : 'Strategist backing Manchurian industrialization while fiercely opposing protracted war in China.',
        trust: 40,
        unread: 1,
        messages: [
          {
            id: 'init-ishihara-1',
            sender: 'npc',
            text: ja
              ? '総監、今一番危ないのは華北（CHN_NORTH）での小競り合いが全面泥沼戦に化けることと、東京の皇道派青年将校の暴発です。まず内を固め、北満の鉄と石炭を仕上げるべきです。地図から方針をご指示ください。'
              : 'Coordinator, our gravest danger is slipping into a quagmire in North China (CHN_NORTH) while young officers plot inside Tokyo. Consolidate home discipline and Manchurian steel first.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'yonai',
        name: ja ? '米内 光政' : 'Mitsumasa Yonai',
        title: ja ? '横須賀鎮守府司令長官（海軍穏健）' : 'Admiral, Yokosuka District',
        factionId: 'japan',
        avatarColor: '#2E5E8C',
        bio: ja
          ? '英米との国力差と石油シーレーンの脆弱性を冷徹に見抜く海軍の良識派。'
          : 'Pragmatic naval commander acutely aware of fuel dependency on US and East Indies lanes.',
        trust: 45,
        unread: 1,
        messages: [
          {
            id: 'init-yonai-1',
            sender: 'npc',
            text: ja
              ? '軍縮条約は切れましたが、帝国の石油の8割近くは依然として太平洋とパレンバン航路を通っています。対米英刺激は艦隊の首を絞めます。'
              : 'With naval treaties expired, nearly 80% of our oil still sails through US and East Indies lanes. Provoking London or Washington starves the fleet.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'song',
        name: ja ? '宋 哲元' : 'Song Zheyuan',
        title: ja ? '冀察政務委員会 委員長（華北）' : 'Chair, Hebei-Chahar Council',
        factionId: 'china_roc',
        avatarColor: '#C98A2C',
        bio: ja
          ? '南京中央と関東軍の板挟みになりつつ華北の自治と和平を綱渡りで守る実力者。'
          : 'Pragmatic northern commander balancing Nanjing pressure and Japanese northern garrisons.',
        trust: -10,
        unread: 0,
        messages: [
          {
            id: 'init-song-1',
            sender: 'npc',
            text: ja
              ? '華北の民はこれ以上の戦火を望んでおりません。主権を傷つけぬ経済協力であれば協議のテーブルに着く用意があります。'
              : 'North China desires peace, not another front. Respect our local administration and we can discuss rail and coal cooperation.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'clive',
        name: ja ? 'R・クライヴ卿' : 'Sir Robert Clive',
        title: ja ? '駐日英国大使' : 'British Ambassador',
        factionId: 'uk',
        avatarColor: '#C45B6B',
        bio: ja
          ? '欧州の独伊危機を抱えるため、極東では通商権益の保全と均衡外交を望む老練外交官。'
          : 'Seasoned envoy hoping to preserve Far Eastern trade order while Europe faces German rearmament.',
        trust: 5,
        unread: 0,
        messages: [
          {
            id: 'init-clive-1',
            sender: 'npc',
            text: ja
              ? 'ロンドンは欧州での軍拡動向に神経を尖らせております。貴国が華北・東南アジアの商業権益を尊重される限り、通商航路の安定は保たれるはずです。'
              : 'Whitehall is preoccupied with Europe. As long as commercial order in North China and Southeast Asia holds, sea lanes remain open.',
            turn: 1,
            date,
          },
        ],
      },
    ],
    news: [
      {
        id: 'news-1936-1',
        turn: 1,
        date,
        headline: ja
          ? '帝国、ロンドン海軍軍縮会議から正式脱退　各国の建艦競争警戒強まる'
          : 'Tokyo Exits London Naval Conference; Global Capital Fleet Race Looms',
        summary: ja
          ? '帝都代表団の脱退通告により、主要海軍国は来年以降の無条約建艦競争を視野に入れ始めた。国内では艦隊派が予算拡充を求める一方、宮中と経済界は石油輸入への影響を注視している。'
          : 'With treaty limits lapsing, naval capitals brace for unrestricted hull construction while moderates warn over Pacific crude oil vulnerabilities.',
        outlet: ja ? '東京朝日・国際同盟電' : 'Imperial & Global Wire',
        severity: 'breaking',
      },
      {
        id: 'news-1936-2',
        turn: 1,
        date,
        headline: ja
          ? '第一師団の満州移駐内示を巡り皇道派将校ら反発、帝都に緊迫感'
          : 'Garrison Redeployment Orders Stir Restlessness Among Tokyo Regiments',
        summary: ja
          ? '東北農村の不況を背景に急進的改革を叫ぶ青年将校グループの動きが活発化。治安当局と参謀本部が警戒レベルを引き上げている。'
          : 'Young officers sympathetic to agrarian distress are chafing at transfers to Manchukuo, prompting quiet alert inside Tokyo.',
        outlet: ja ? '帝都官報ダイジェスト' : 'Capital Gazette',
        severity: 'major',
      },
    ],
    socialPosts: [
      {
        id: 'post-1936-1',
        turn: 1,
        date,
        author: ja ? '丸の内海運・石油部' : 'Marunouchi Tanker Desk',
        handle: '@tanker_desk',
        role: ja ? '海運実務筋' : 'Shipping Analyst',
        content: ja
          ? '対米英の空気が少しでも悪くなれば、サンフランシスコとパレンバンからの重油運賃が即座に跳ね上がる。外交と現場は紙一重。 #シーレーン'
          : 'Any diplomatic chill with London or Washington spikes tanker premiums out of San Francisco and Palembang within hours.',
        sentiment: 'alarmed',
        likes: 418,
        reposts: 142,
        tags: ['石油', '航路'],
      },
      {
        id: 'post-1936-2',
        turn: 1,
        date,
        author: ja ? '北平特派員・林' : 'Peiping Wire',
        handle: '@peiping_corresp',
        role: ja ? '現地記者' : 'Correspondent',
        content: ja
          ? '華北の住民は平穏な通商を望む一方、第二十九軍と駐屯軍の哨戒線が日増しに近づいている。地図上の境界線ひとつで火がつく空気。'
          : 'Markets in Peiping want steady commerce, yet patrol lines along the northern rail corridor edge closer every week.',
        sentiment: 'neutral',
        likes: 310,
        reposts: 95,
        tags: ['華北', '現地'],
      },
      {
        id: 'post-1936-3',
        turn: 1,
        date,
        author: ja ? '東北農村救済有志' : 'Tohoku Relief Society',
        handle: '@rural_relief',
        role: ja ? '市民声' : 'Civic Voice',
        content: ja
          ? '軍艦を増やす金があるなら、まず雪国の飢饉と小作農の救済に予算を回してくれ。兵隊たちの実家が崩れている。'
          : 'Before pouring yen into battleships, relieve the starving farming villages where our soldiers come from.',
        sentiment: 'critical',
        likes: 589,
        reposts: 214,
        tags: ['内政', '農村'],
      },
    ],
    timeline: [
      {
        id: 'turn-1-1936',
        turn: 1,
        date,
        action: ja ? '最高統帥連絡会議 起動' : 'Supreme Council Convened',
        narrative: ja
          ? '昭和11年1月。ロンドン軍縮会議脱退の衝撃が冷めやらぬ中、帝都では二・二六の足音とも呼ぶべき皇道派将校の決起圧力（85/80）が臨界点を超えた。大陸では華北・延安・南京が錯綜し、南方パレンバンからの石油航路も英米の視線下にある。\n\n地図上の各ステート（州）をクリックして直接「侵攻・防衛・外交・特務」を叩き込むか、指令デスクから国家方針を裁定せよ。'
          : 'January 1936. Days after exiting naval treaty talks, radical faction pressure in Tokyo has crossed critical threshold (85/80) while North China, Yan’an, Rhineland, and Palembang stand on a knife-edge.\n\nClick any state directly on the world map to issue tactical orders—or set national strategy from the Command Desk.',
        metricChanges: [],
      },
    ],
    suggestedActions: ja
      ? [
          '東北農村の緊急救済と皇道派青年将校の配置転換を断行し、二・二六決起圧力を抑え込む',
          '【華北（CHN_NORTH）外交】宋哲元と冀察経済・石炭開発の平和協定を結び、華北摩擦を鎮静化する',
          'パレンバン（IDN_SUMATRA）と蘭印当局へ長期原油買付使節団を送り、南方シーレーンを安定させる',
        ]
      : [
          'Enact emergency Tohoku rural relief and reassign radical officers to defuse the Feb 26 coup risk',
          'Negotiate a peaceful coal-and-rail accord with Song Zheyuan in North China (CHN_NORTH)',
          'Dispatch a trade delegation to Palembang (IDN_SUMATRA) to lock in long-term crude shipments',
        ],
    objective: {
      title: ja
        ? '内乱回避・戦略備蓄確保（期限 T6 / 1936年6月）'
        : 'Avert Coup & Secure Reserves (By T6 / Jun 1936)',
      deadlineTurn: 6,
      status: 'active',
      winConditions: [
        {
          metricId: 'tension',
          op: '<=',
          target: 58,
          label: ja ? '国際緊張度 58%以下' : 'Global Tension ≤ 58%',
        },
        {
          metricId: 'economy',
          op: '>=',
          target: 65,
          label: ja ? '戦略備蓄 65%以上' : 'Strategic Reserve ≥ 65%',
        },
      ],
      loseConditions: [
        {
          metricId: 'tension',
          op: '>=',
          target: 92,
          label: ja ? '国際緊張度 92%以上' : 'Global Tension ≥ 92%',
        },
        {
          metricId: 'stability',
          op: '<=',
          target: 25,
          label: ja ? '統制・治安 25%以下' : 'Domestic Order ≤ 25%',
        },
      ],
    },
    snapshots: [],
  };
}
