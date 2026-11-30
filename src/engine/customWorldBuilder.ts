import type { Language, WorldState } from '../types/world';

type CustomDomain = 'maritime' | 'space' | 'historical' | 'tech_econ' | 'civic';

function detectDomain(text: string): CustomDomain {
  const lower = text.toLowerCase();
  if (/(海|港|航路|艦|ocean|sea|maritime|island|port|naval|pacific|oceanic)/.test(lower)) {
    return 'maritime';
  }
  if (/(宇宙|軌道|惑星|月|火星|コロニー|orbit|space|colony|station|lunar|mars|solar)/.test(lower)) {
    return 'space';
  }
  if (/(王朝|幕府|帝国|戦国|明治|王国|条約|18\d\d|19\d\d|kingdom|empire|dynasty|treaty|war)/.test(lower)) {
    return 'historical';
  }
  if (/(半導体|ai|電力|エネルギー|経済|通貨|金融|技術|cyber|energy|grid|chip|tech|market)/.test(lower)) {
    return 'tech_econ';
  }
  return 'civic';
}

interface DomainBlueprint {
  playerRoleJa: string;
  playerRoleEn: string;
  pressJa: string;
  pressEn: string;
  pulseJa: string;
  pulseEn: string;
  dateJa: string;
  dateEn: string;
  dateHintJa: string;
  dateHintEn: string;
  metricNamesJa: [string, string, string, string];
  metricNamesEn: [string, string, string, string];
  factionsJa: Array<{ id: string; name: string; short: string; color: string; stance: string }>;
  factionsEn: Array<{ id: string; name: string; short: string; color: string; stance: string }>;
  regionsJa: Array<{ id: string; name: string; x: number; y: number; imp: 'capital' | 'hub' | 'flashpoint' | 'outpost'; note: string }>;
  regionsEn: Array<{ id: string; name: string; x: number; y: number; imp: 'capital' | 'hub' | 'flashpoint' | 'outpost'; note: string }>;
  charsJa: Array<{ id: string; name: string; title: string; bio: string }>;
  charsEn: Array<{ id: string; name: string; title: string; bio: string }>;
}

const BLUEPRINTS: Record<CustomDomain, DomainBlueprint> = {
  maritime: {
    playerRoleJa: '海洋連合 危機対策総監',
    playerRoleEn: 'Director, Maritime Crisis Desk',
    pressJa: '環海経済・海事日報',
    pressEn: 'Oceanic Ledger Wire',
    pulseJa: 'PortMesh',
    pulseEn: 'PortMesh',
    dateJa: '2032-05-01',
    dateEn: '2032-05-01',
    dateHintJa: '1ターン = +7日',
    dateHintEn: '+7 days per turn',
    metricNamesJa: ['海上安定度', '電力・補給網', '海域緊張度', '都市連合信任'],
    metricNamesEn: ['Sea Order', 'Energy Grid', 'Maritime Risk', 'Coalition Trust'],
    factionsJa: [
      { id: 'central', name: '海洋都市連合議会', short: '都市連合', color: '#1C4D7A', stance: '海上インフラと送電網の防衛を優先' },
      { id: 'rival', name: '深海資源開発シンジケート', short: '資源企業', color: '#B93815', stance: '海底エネルギー採掘権と価格主導権を主張' },
      { id: 'guild', name: '自由船団・港湾ギルド', short: '港湾ギルド', color: '#1F6F50', stance: '航路安全と燃料備蓄の公平配分を要求' },
    ],
    factionsEn: [
      { id: 'central', name: 'Pelagic City Assembly', short: 'Assembly', color: '#1C4D7A', stance: 'Prioritizing sea-grid resilience and port order' },
      { id: 'rival', name: 'Abyssal Resource Syndicate', short: 'Syndicate', color: '#B93815', stance: 'Asserting subsea energy rights and tariff leverage' },
      { id: 'guild', name: 'Free Mariners Guild', short: 'Mariners', color: '#1F6F50', stance: 'Demanding convoy escorts and fuel parity' },
    ],
    regionsJa: [
      { id: 'core_atoll', name: '中央環礁都市', x: 48, y: 36, imp: 'capital', note: '連合議会と海底送電制御センターが稼働' },
      { id: 'tidal_rig', name: '潮流発電アレイ', x: 76, y: 28, imp: 'flashpoint', note: '送電ケーブルの負荷上昇で緊急点検中' },
      { id: 'east_port', name: '東外洋ドック', x: 78, y: 66, imp: 'hub', note: '燃料タンカーの接岸待ちが増加' },
      { id: 'west_reef', name: '西礁工業ブロック', x: 22, y: 54, imp: 'hub', note: '淡水化プラントが節電モードへ移行' },
      { id: 'deep_vent', name: '深海熱水鉱区', x: 46, y: 78, imp: 'flashpoint', note: 'シンジケート船団が作業海域を封鎖中' },
    ],
    regionsEn: [
      { id: 'core_atoll', name: 'Central Atoll City', x: 48, y: 36, imp: 'capital', note: 'Assembly chamber and subsea grid hub online' },
      { id: 'tidal_rig', name: 'Tidal Power Array', x: 76, y: 28, imp: 'flashpoint', note: 'Under load stress; maintenance crews staged' },
      { id: 'east_port', name: 'Outer Deepwater Dock', x: 78, y: 66, imp: 'hub', note: 'Fuel tankers queuing for berth clearance' },
      { id: 'west_reef', name: 'West Reef Desalination', x: 22, y: 54, imp: 'hub', note: 'Water plants shifted to power-saving cycles' },
      { id: 'deep_vent', name: 'Thermal Vent Basin', x: 46, y: 78, imp: 'flashpoint', note: 'Syndicate drillships contesting access corridor' },
    ],
    charsJa: [
      { id: 'chief', name: '海原 圭吾', title: '連合エネルギー局長', bio: '潮流発電網と都市送電を維持する技術官僚。' },
      { id: 'envoy', name: 'ソフィア・チェン', title: '資源シンジケート代表', bio: '海底鉱区の価格交渉を仕切る実利主義者。' },
      { id: 'captain', name: '船長ハルト', title: '港湾ギルド連絡役', bio: '補給船団と海上作業員の安全を代弁する。' },
    ],
    charsEn: [
      { id: 'chief', name: 'Keigo Umihara', title: 'Director of Sea Grid', bio: 'Chief engineer safeguarding tidal power and desalination loops.' },
      { id: 'envoy', name: 'Sofia Chen', title: 'Syndicate Envoy', bio: 'Shrewd negotiator managing subsea extraction quotas.' },
      { id: 'captain', name: 'Capt. Haruto', title: 'Mariners Liaison', bio: 'Represents convoy skippers and dockyard crews.' },
    ],
  },
  space: {
    playerRoleJa: '軌道統括司令官',
    playerRoleEn: 'Orbital Sector Commander',
    pressJa: '星系・軌道速報',
    pressEn: 'Orbital Wire',
    pulseJa: 'OrbitalMesh',
    pulseEn: 'OrbitalMesh',
    dateJa: '2114 · Sol 018',
    dateEn: '2114 · Sol 018',
    dateHintJa: '1ターン = +10 Sol',
    dateHintEn: '+10 Sols per turn',
    metricNamesJa: ['生命維持率', '資源・電力', '軌道緊張度', '自治信頼度'],
    metricNamesEn: ['Life Support', 'Resource Grid', 'Orbital Tension', 'Civic Trust'],
    factionsJa: [
      { id: 'central', name: '軌道行政局', short: '行政局', color: '#1C4D7A', stance: '軌道インフラと航行管制の維持を優先' },
      { id: 'rival', name: '外縁採掘コンソーシアム', short: '採掘団', color: '#B93815', stance: '税負担軽減と資源独占契約を要求' },
      { id: 'guild', name: '居住区技術評議会', short: '技術評議', color: '#1F6F50', stance: '酸素・電力の市民優先配分を主張' },
    ],
    factionsEn: [
      { id: 'central', name: 'Orbital Directorate', short: 'Directorate', color: '#1C4D7A', stance: 'Maintaining habitat integrity and dock control' },
      { id: 'rival', name: 'Outer Belt Consortium', short: 'Consortium', color: '#B93815', stance: 'Pressing for tax waivers and mineral rights' },
      { id: 'guild', name: 'Habitat Tech Council', short: 'Tech Council', color: '#1F6F50', stance: 'Protecting civilian oxygen and thermal margins' },
    ],
    regionsJa: [
      { id: 'core_atoll', name: '中央司令リング', x: 50, y: 34, imp: 'capital', note: '軌道管制とレーザー通信局が稼働' },
      { id: 'tidal_rig', name: '太陽熱コレクタ翼', x: 78, y: 32, imp: 'flashpoint', note: '出力変動により電力系統を調整中' },
      { id: 'east_port', name: '輸送ドック・アルファ', x: 76, y: 70, imp: 'hub', note: '鉱石シャトルの着艦スロットが逼迫' },
      { id: 'west_reef', name: '水耕・O2バイオスフィア', x: 22, y: 48, imp: 'hub', note: '環境制御は安定維持' },
      { id: 'deep_vent', name: '精錬モジュール7', x: 44, y: 78, imp: 'flashpoint', note: '採掘団の作業停止交渉が継続中' },
    ],
    regionsEn: [
      { id: 'core_atoll', name: 'Command Ring', x: 50, y: 34, imp: 'capital', note: 'Flight control and laser uplink active' },
      { id: 'tidal_rig', name: 'Solar Collector Array', x: 78, y: 32, imp: 'flashpoint', note: 'Grid output fluctuating under storm load' },
      { id: 'east_port', name: 'Transfer Dock Alpha', x: 76, y: 70, imp: 'hub', note: 'Cargo berths congested' },
      { id: 'west_reef', name: 'Hydroponic Dome', x: 22, y: 48, imp: 'hub', note: 'Air scrubbers nominal' },
      { id: 'deep_vent', name: 'Refinery Module 7', x: 44, y: 78, imp: 'flashpoint', note: 'Consortium work stoppage underway' },
    ],
    charsJa: [
      { id: 'chief', name: '長谷川 律', title: '環境システム主任', bio: 'コロニーの電力と生命維持を担う実務家。' },
      { id: 'envoy', name: 'ディエゴ・バルガス', title: '外縁採掘団代表', bio: '無重力精錬ブロックの利権を握る交渉役。' },
      { id: 'captain', name: 'ミラ・コバヤシ', title: '住民評議会書記', bio: '居住区画の声を行政へ届ける調停者。' },
    ],
    charsEn: [
      { id: 'chief', name: 'Ritsu Hasegawa', title: 'Systems Chief', bio: 'Guards station power and scrubber margins.' },
      { id: 'envoy', name: 'Diego Vargas', title: 'Mining Rep', bio: 'Leads Belt extraction contract bargaining.' },
      { id: 'captain', name: 'Mira Kobayashi', title: 'Council Clerk', bio: 'Speaks for residential ring delegates.' },
    ],
  },
  historical: {
    playerRoleJa: '筆頭国政顧問',
    playerRoleEn: 'Chief Minister of State',
    pressJa: '中外官報・世論紙面',
    pressEn: 'State Chronicle',
    pulseJa: '市中瓦版網',
    pulseEn: 'Civic Broadsheet',
    dateJa: '1892年4月',
    dateEn: 'Apr 1892',
    dateHintJa: '1ターン = +1ヶ月',
    dateHintEn: '+1 month per turn',
    metricNamesJa: ['治安・秩序', '国庫・産業', '紛争危機', '政権正統性'],
    metricNamesEn: ['Civil Order', 'Treasury', 'Conflict Risk', 'Legitimacy'],
    factionsJa: [
      { id: 'central', name: '立憲中央行政府', short: '中央政府', color: '#1C4D7A', stance: '条約整備と鉄道・財政基盤の統一を推進' },
      { id: 'rival', name: '地方保守同盟', short: '保守同盟', color: '#B93815', stance: '急進的改革に反発し旧権益の保全を要求' },
      { id: 'guild', name: '開港商業会議所', short: '商工会', color: '#1F6F50', stance: '通貨安定と外航貿易の自由化を求める' },
    ],
    factionsEn: [
      { id: 'central', name: 'Constitutional Cabinet', short: 'Cabinet', color: '#1C4D7A', stance: 'Driving rail unification and fiscal modernization' },
      { id: 'rival', name: 'Provincial League', short: 'League', color: '#B93815', stance: 'Resisting rapid centralization and tax shifts' },
      { id: 'guild', name: 'Treaty Port Chambers', short: 'Chambers', color: '#1F6F50', stance: 'Backing sound currency and open port trade' },
    ],
    regionsJa: [
      { id: 'core_atoll', name: '帝都議事堂', x: 52, y: 42, imp: 'capital', note: '予算審議と外交折衝が集中' },
      { id: 'tidal_rig', name: '北境要塞街道', x: 74, y: 24, imp: 'flashpoint', note: '駐屯部隊と地方勢力が牽制中' },
      { id: 'east_port', name: '開港貿易港', x: 78, y: 66, imp: 'hub', note: '外航船の入港と関税交渉が活発' },
      { id: 'west_reef', name: '製鉄・鉄道拠点', x: 24, y: 58, imp: 'hub', note: '幹線敷設資材の増産が進行' },
      { id: 'deep_vent', name: '西南州庁', x: 22, y: 78, imp: 'flashpoint', note: '納税拒否運動の鎮静化が急務' },
    ],
    regionsEn: [
      { id: 'core_atoll', name: 'Capital Assembly', x: 52, y: 42, imp: 'capital', note: 'Budget debate and treaty talks active' },
      { id: 'tidal_rig', name: 'Northern Pass', x: 74, y: 24, imp: 'flashpoint', note: 'Garrisons and league militias watching closely' },
      { id: 'east_port', name: 'Treaty Harbor', x: 78, y: 66, imp: 'hub', note: 'Customs houses handling heavy cargo' },
      { id: 'west_reef', name: 'Rail & Ironworks', x: 24, y: 58, imp: 'hub', note: 'Foundries forging trunk rail lines' },
      { id: 'deep_vent', name: 'Southwest Prefecture', x: 22, y: 78, imp: 'flashpoint', note: 'Tax protests simmering in market towns' },
    ],
    charsJa: [
      { id: 'chief', name: '黒川 宗一郎', title: '内閣書記官長', bio: '議会対策と財政再建を取り仕切る実務派。' },
      { id: 'envoy', name: '佐伯 忠勝', title: '地方同盟代表', bio: '伝統的自治権を盾に政府へ譲歩を迫る。' },
      { id: 'captain', name: 'アーサー・ベル', title: '商工会顧問', bio: '関税秩序と鉄道借款の仲介を務める。' },
    ],
    charsEn: [
      { id: 'chief', name: 'Soichiro Kurokawa', title: 'Cabinet Secretary', bio: 'Coordinates fiscal consolidation and railway bills.' },
      { id: 'envoy', name: 'Tadakatsu Saeki', title: 'League Delegate', bio: 'Defends provincial autonomy against central levies.' },
      { id: 'captain', name: 'Arthur Bell', title: 'Trade Advisor', bio: 'Brokers tariff predictability and foreign credit.' },
    ],
  },
  tech_econ: {
    playerRoleJa: '国家技術・経済安全保障長官',
    playerRoleEn: 'Director of Strategic Tech & Grid',
    pressJa: 'テクノロジー・経済タイムズ',
    pressEn: 'Silicon & Grid Daily',
    pulseJa: 'TechWire',
    pulseEn: 'TechWire',
    dateJa: '2028-09-01',
    dateEn: '2028-09-01',
    dateHintJa: '1ターン = +7日',
    dateHintEn: '+7 days per turn',
    metricNamesJa: ['供給網安定', '産業競争力', '通商対立度', '市場信任'],
    metricNamesEn: ['Grid Stability', 'Output Index', 'Trade Friction', 'Market Trust'],
    factionsJa: [
      { id: 'central', name: '戦略技術省', short: '技術省', color: '#1C4D7A', stance: '国内生産基盤と送電網の確保を優先' },
      { id: 'rival', name: '国外輸出規制ブロック', short: '規制圏', color: '#B93815', stance: '先端装置・エネルギーの禁輸圧力を強化' },
      { id: 'guild', name: '半導体・電力産業連盟', short: '産業連盟', color: '#1F6F50', stance: '市場混乱回避と緊急補助金を要請' },
    ],
    factionsEn: [
      { id: 'central', name: 'Strategic Tech Ministry', short: 'Ministry', color: '#1C4D7A', stance: 'Safeguarding domestic fabs and baseload power' },
      { id: 'rival', name: 'Export Control Bloc', short: 'Control Bloc', color: '#B93815', stance: 'Tightening equipment and fuel export rules' },
      { id: 'guild', name: 'Fab & Power Alliance', short: 'Alliance', color: '#1F6F50', stance: 'Seeking stable supply corridors and tax credits' },
    ],
    regionsJa: [
      { id: 'core_atoll', name: '首都圏政策センター', x: 50, y: 34, imp: 'capital', note: '緊急産業対策会議を招集' },
      { id: 'tidal_rig', name: 'AIデータ・電力クラスター', x: 76, y: 38, imp: 'flashpoint', note: '電力予備率が逼迫し負荷分散中' },
      { id: 'east_port', name: '先端ファウンドリ特区', x: 74, y: 74, imp: 'hub', note: '希少ガス在庫が残り3週間分' },
      { id: 'west_reef', name: '西部LNG・送電網', x: 24, y: 52, imp: 'hub', note: '予備発電所のフル稼働準備完了' },
      { id: 'deep_vent', name: '通商規制境界ハブ', x: 26, y: 78, imp: 'flashpoint', note: '通関検査の強化で部材が滞留中' },
    ],
    regionsEn: [
      { id: 'core_atoll', name: 'Capital Policy Hub', x: 50, y: 34, imp: 'capital', note: 'Emergency industrial council in session' },
      { id: 'tidal_rig', name: 'Compute & Power Cluster', x: 76, y: 38, imp: 'flashpoint', note: 'Reserve power margin tightening fast' },
      { id: 'east_port', name: 'Foundry Special Zone', x: 74, y: 74, imp: 'hub', note: 'Specialty gas inventory down to 3 weeks' },
      { id: 'west_reef', name: 'Western Grid Terminal', x: 24, y: 52, imp: 'hub', note: 'Peaker turbines readied for dispatch' },
      { id: 'deep_vent', name: 'Customs Checkpoint Hub', x: 26, y: 78, imp: 'flashpoint', note: 'Inspection backlog delaying lithography parts' },
    ],
    charsJa: [
      { id: 'chief', name: '神崎 澪', title: '供給網タスクフォース長', bio: '代替調達網とグリッド負荷を統括する。' },
      { id: 'envoy', name: 'マーカス・リード', title: '通商規制ブロック特使', bio: 'ライセンス緩和の条件を握る交渉官。' },
      { id: 'captain', name: '田中 健太', title: '産業連盟専務', bio: '製造現場の稼働維持を最優先で訴える。' },
    ],
    charsEn: [
      { id: 'chief', name: 'Mio Kanzaki', title: 'Supply Taskforce Lead', bio: 'Coordinates alternate sourcing and grid load.' },
      { id: 'envoy', name: 'Marcus Reid', title: 'Control Bloc Envoy', bio: 'Controls export license exemption terms.' },
      { id: 'captain', name: 'Kenta Tanaka', title: 'Alliance Director', bio: 'Pushes for uninterrupted fab operations.' },
    ],
  },
  civic: {
    playerRoleJa: '暫定統括評議長',
    playerRoleEn: 'Chair, Provisional Council',
    pressJa: 'シビック・クロニクル日報',
    pressEn: 'Civic Chronicle Wire',
    pulseJa: 'PulseNet',
    pulseEn: 'PulseNet',
    dateJa: '2029-01-15',
    dateEn: '2029-01-15',
    dateHintJa: '1ターン = +7日',
    dateHintEn: '+7 days per turn',
    metricNamesJa: ['社会安定度', '資源・財政', '対立緊張度', '市民信任度'],
    metricNamesEn: ['Civil Order', 'Resources', 'Tension Risk', 'Public Trust'],
    factionsJa: [
      { id: 'central', name: '統括行政評議会', short: '評議会', color: '#1C4D7A', stance: '公共インフラの安定運営を重視' },
      { id: 'rival', name: '独立自治運動連合', short: '自治連合', color: '#B93815', stance: '権限委譲と緊急税制の撤回を要求' },
      { id: 'guild', name: '地域商工・労働ギルド', short: '商工ギルド', color: '#1F6F50', stance: '雇用保護と物流安定を求める' },
    ],
    factionsEn: [
      { id: 'central', name: 'Executive Council', short: 'Council', color: '#1C4D7A', stance: 'Prioritizing public infrastructure continuity' },
      { id: 'rival', name: 'Autonomy Movement', short: 'Autonomy', color: '#B93815', stance: 'Demanding local self-rule and tax relief' },
      { id: 'guild', name: 'Civic Commerce Guild', short: 'Guild', color: '#1F6F50', stance: 'Protecting livelihoods and transit flow' },
    ],
    regionsJa: [
      { id: 'core_atoll', name: '中枢行政区', x: 50, y: 36, imp: 'capital', note: '緊急対策本部が開設' },
      { id: 'tidal_rig', name: '北部インフラ拠点', x: 74, y: 34, imp: 'flashpoint', note: '供給網の再調整が進行中' },
      { id: 'east_port', name: '東交易ターミナル', x: 76, y: 70, imp: 'hub', note: '物資搬入ルートは通常稼働' },
      { id: 'west_reef', name: '西部産業ブロック', x: 24, y: 54, imp: 'hub', note: '操業シフトを柔軟調整中' },
      { id: 'deep_vent', name: '南境界セクター', x: 38, y: 78, imp: 'flashpoint', note: '自治要求の住民集会が拡大' },
    ],
    regionsEn: [
      { id: 'core_atoll', name: 'Central District', x: 50, y: 36, imp: 'capital', note: 'Emergency desk convened' },
      { id: 'tidal_rig', name: 'Northern Utility Hub', x: 74, y: 34, imp: 'flashpoint', note: 'Grid balancing underway' },
      { id: 'east_port', name: 'East Trade Terminal', x: 76, y: 70, imp: 'hub', note: 'Freight corridors active' },
      { id: 'west_reef', name: 'West Industrial Block', x: 24, y: 54, imp: 'hub', note: 'Shift schedules adjusted' },
      { id: 'deep_vent', name: 'South Border Sector', x: 38, y: 78, imp: 'flashpoint', note: 'Autonomy rallies expanding' },
    ],
    charsJa: [
      { id: 'chief', name: '水野 誠一', title: '首席行政補佐官', bio: 'インフラ維持と行政調整の実務を担当。' },
      { id: 'envoy', name: 'エリカ・林', title: '自治連合代表', bio: '地域自治の要求を掲げる交渉役。' },
      { id: 'captain', name: '高木 蓮', title: '商工ギルド代表', bio: '現場経済の声を代弁する実業家。' },
    ],
    charsEn: [
      { id: 'chief', name: 'Seiichi Mizuno', title: 'Chief Coordinator', bio: 'Keeps essential utilities running.' },
      { id: 'envoy', name: 'Erika Hayashi', title: 'Autonomy Spokesperson', bio: 'Leads regional reform bargaining.' },
      { id: 'captain', name: 'Ren Takagi', title: 'Guild Representative', bio: 'Speaks for local commerce and workers.' },
    ],
  },
};

/**
 * Create a domain-aware playable custom world offline without falling back to a single rigid skeleton.
 */
export function buildCustomWorld(
  title: string,
  era: string,
  premise: string,
  lang: Language,
): WorldState {
  const now = Date.now();
  const ja = lang === 'ja';
  const domain = detectDomain(`${title} ${era} ${premise}`);
  const bp = BLUEPRINTS[domain];

  const factions = (ja ? bp.factionsJa : bp.factionsEn).map((f, i) => ({
    id: f.id,
    name: f.name,
    shortName: f.short,
    color: f.color,
    relation: i === 0 ? 50 : i === 1 ? -20 : 25,
    power: i === 0 ? 64 : i === 1 ? 58 : 48,
    stanceNote: f.stance,
  }));

  const rawRegions = ja ? bp.regionsJa : bp.regionsEn;
  const regions = rawRegions.map((r, i) => ({
    id: r.id,
    name: r.name,
    x: r.x,
    y: r.y,
    controllerId: i === 0 ? 'central' : i === 1 || i === 4 ? 'rival' : 'guild',
    stability: i === 1 || i === 4 ? 42 : 66,
    importance: r.imp,
    neighbors: rawRegions.filter((_, j) => j !== i && Math.abs(j - i) <= 2).map((n) => n.id),
    statusNote: r.note,
  }));

  const metricNames = ja ? bp.metricNamesJa : bp.metricNamesEn;
  const metrics: WorldState['metrics'] = [
    {
      id: 'stability',
      name: metricNames[0],
      unit: '%',
      value: 56,
      min: 0,
      max: 100,
      previousValue: 56,
      history: [56],
      polarity: 'higher_better',
      description: ja ? `${title}の全体安定指数` : `Overall stability across ${title}`,
    },
    {
      id: 'economy',
      name: metricNames[1],
      unit: '%',
      value: 52,
      min: 0,
      max: 100,
      previousValue: 52,
      history: [52],
      polarity: 'higher_better',
      description: ja ? '供給網と財政・インフラ余力' : 'Resource, supply, and fiscal margin',
    },
    {
      id: 'tension',
      name: metricNames[2],
      unit: '%',
      value: 62,
      min: 0,
      max: 100,
      previousValue: 62,
      history: [62],
      polarity: 'lower_better',
      description: ja ? '衝突・危機拡大リスク（低いほど安全）' : 'Escalation risk (lower is safer)',
    },
    {
      id: 'legitimacy',
      name: metricNames[3],
      unit: '%',
      value: 58,
      min: 0,
      max: 100,
      previousValue: 58,
      history: [58],
      polarity: 'higher_better',
      description: ja ? '関係主体からの統治信任度' : 'Institutional and civic trust',
    },
  ];

  const date = ja ? bp.dateJa : bp.dateEn;
  const chars = (ja ? bp.charsJa : bp.charsEn).map((c, i) => ({
    id: c.id,
    name: c.name,
    title: c.title,
    factionId: factions[i]?.id ?? 'central',
    avatarColor: factions[i]?.color ?? '#1C4D7A',
    bio: c.bio,
    trust: i === 0 ? 45 : i === 1 ? -10 : 25,
    unread: i === 0 ? 1 : 0,
    messages:
      i === 0
        ? [
            {
              id: `init-custom-${now}`,
              sender: 'npc' as const,
              text: ja
                ? `「${title}」の緊急対策本部が稼働しました。まずは${regions[1].name}と${regions[4].name}の状況安定から手当てすべきです。ご指示をどうぞ。`
                : `Emergency desk for "${title}" is live. ${regions[1].name} and ${regions[4].name} require immediate coordination. What are your orders?`,
              turn: 1,
              date,
            },
          ]
        : [],
  }));

  const pressName = ja ? bp.pressJa : bp.pressEn;
  const pulseName = ja ? bp.pulseJa : bp.pulseEn;

  return {
    id: `world-${now}`,
    worldLanguage: lang,
    storyBeatIndex: 0,
    title,
    subtitle: era.trim() || (ja ? 'カスタム危機シミュレーション' : 'Custom Crisis Scenario'),
    era: era.trim() || (ja ? '独自年代' : 'Custom Era'),
    genre: domain.toUpperCase(),
    premise,
    playerRole: ja ? bp.playerRoleJa : bp.playerRoleEn,
    mapSubtitle: ja ? `${title} · 広域セクター網` : `${title} · Sector Network`,
    pressName,
    pulseName,
    turn: 1,
    date,
    dateUnitHint: ja ? bp.dateHintJa : bp.dateHintEn,
    updatedAt: now,
    metrics,
    regions,
    factions,
    characters: chars,
    news: [
      {
        id: `news-custom-${now}`,
        turn: 1,
        date,
        headline: ja ? `${title}：${regions[1].name}を巡り緊急対応が始動` : `${title}: Emergency Desk Activates Over ${regions[1].name}`,
        summary: premise,
        outlet: pressName,
        severity: 'breaking',
      },
    ],
    socialPosts: [
      {
        id: `post-custom-${now}-1`,
        turn: 1,
        date,
        author: ja ? `${regions[1].name}ウォッチャー` : `${regions[1].name} Watch`,
        handle: `@watch_${domain}`,
        role: ja ? '現地観測員' : 'Field Observer',
        content: ja
          ? `${regions[1].name}と${regions[4].name}の動きが慌ただしい。${factions[0].shortName}の初手が鍵になりそう。`
          : `Activity picking up around ${regions[1].name} and ${regions[4].name}. Waiting on ${factions[0].shortName}'s opening move.`,
        sentiment: 'alarmed',
        likes: 112,
        reposts: 34,
        tags: [domain, 'Live'],
      },
      {
        id: `post-custom-${now}-2`,
        turn: 1,
        date,
        author: ja ? '生活・実務ライン' : 'Civic Network',
        handle: '@civic_grid',
        role: ja ? '市民代表' : 'Civic Voice',
        content: ja
          ? `混乱が長引く前に${factions[1].shortName}との話し合いの場をセットしてほしい。`
          : `Hoping leadership engages ${factions[1].shortName} quickly before disruptions widen.`,
        sentiment: 'neutral',
        likes: 86,
        reposts: 19,
        tags: ['Policy'],
      },
    ],
    timeline: [
      {
        id: `turn-1-${now}`,
        turn: 1,
        date,
        action: ja ? 'カスタム司令デスク開設' : 'Custom Command Initialized',
        narrative: premise,
        metricChanges: [],
      },
    ],
    suggestedActions: ja
      ? [
          `${factions[1].shortName}へ緊急協議を申し入れ、${regions[1].name}の緊張緩和を図る`,
          `${regions[2].name}と${regions[3].name}の補給・設備予備力を開放して${metricNames[1]}を底上げする`,
          `${chars[0].name}に${regions[4].name}の現地監査を命じ、突破口を探る`,
        ]
      : [
          `Open urgent talks with ${factions[1].shortName} to stabilize ${regions[1].name}`,
          `Release reserve capacity across ${regions[2].name} and ${regions[3].name} to lift ${metricNames[1]}`,
          `Task ${chars[0].name} with auditing ${regions[4].name} to secure leverage`,
        ],
    objective: {
      title: ja ? `${title} 安定化目標（期限 T6）` : `Stabilize ${title} (By T6)`,
      deadlineTurn: 6,
      status: 'active',
      winConditions: [
        {
          metricId: 'tension',
          op: '<=',
          target: 45,
          label: ja ? `${metricNames[2]} 45%以下` : `${metricNames[2]} ≤ 45%`,
        },
        {
          metricId: 'economy',
          op: '>=',
          target: 68,
          label: ja ? `${metricNames[1]} 68%以上` : `${metricNames[1]} ≥ 68%`,
        },
      ],
      loseConditions: [
        {
          metricId: 'tension',
          op: '>=',
          target: 90,
          label: ja ? `${metricNames[2]} 90%以上` : `${metricNames[2]} ≥ 90%`,
        },
        {
          metricId: 'stability',
          op: '<=',
          target: 20,
          label: ja ? `${metricNames[0]} 20%以下` : `${metricNames[0]} ≤ 20%`,
        },
      ],
    },
    snapshots: [],
  };
}
