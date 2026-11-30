import type { Language, WorldState } from '../types/world';

export function buildAegis2089(lang: Language = 'ja'): WorldState {
  const ja = lang === 'ja';
  const date = '2089 · Sol 104';
  const now = Date.now();

  return {
    id: 'preset-aegis-2089',
    presetId: 'aegis-2089',
    worldLanguage: lang,
    storyBeatIndex: 0,
    title: 'Aegis-9: Orbital Colony',
    subtitle: ja
      ? 'ラグランジュL4・自治権と酸素配給危機'
      : 'Lagrange L4 Habitat · Oxygen Grid & Autonomy',
    era: ja ? '2089年・軌道コロニーSF' : '2089 · Hard Sci-Fi Colony',
    genre: ja ? 'ハードSF・都市自治' : 'Hard Sci-Fi Governance',
    premise: ja
      ? '地球＝月ラグランジュL4点に位置する居住シリンダー「Aegis-9」（人口14万人）。太陽嵐による熱ラジエーター損傷と地球本社からの輸出税引き上げ通告が同時に発生した。あなたはコロニー暫定長官として、生命維持・労使対立・軌道自治のバランスを操る。'
      : 'Aboard cylinder habitat Aegis-9 (pop. 140,000) at Lagrange L4, a coronal mass ejection just scarred Radiator Ring B on the very day Earth Directorate announced a 14% mineral export levy. As Acting Governor, keep air flowing, quell labor unrest, and steer the habitat’s future.',
    playerRole: ja ? 'Aegis-9 暫定行政長官' : 'Acting Governor, Aegis-9',
    mapSubtitle: ja ? 'Aegis-9 シリンダー構造セクター図' : 'Aegis-9 Cylinder Structural Schematic',
    pressName: 'L4 Orbital Dispatch',
    pulseName: 'MeshFeed L4',
    turn: 1,
    date,
    dateUnitHint: ja ? '1ターン = +12 Sol' : '+12 Sols per turn',
    updatedAt: now,
    metrics: [
      {
        id: 'oxygen',
        name: ja ? '生命維持余裕' : 'Life Support',
        unit: '%',
        value: 71,
        min: 0,
        max: 100,
        previousValue: 82,
        history: [88, 86, 82, 71],
        polarity: 'higher_better',
        description: ja ? '酸素再生・熱放射・水循環の安全マージン' : 'O2 scrubber, thermal loop, and water reserve margin',
      },
      {
        id: 'economy',
        name: ja ? 'コロニー収支' : 'Habitat Credit',
        unit: '%',
        value: 54,
        min: 0,
        max: 100,
        previousValue: 59,
        history: [63, 61, 59, 54],
        polarity: 'higher_better',
        description: ja ? 'ヘリウム3精製・資材備蓄・対地球収支' : 'Refined ore export margin and spare parts reserve',
      },
      {
        id: 'tension',
        name: ja ? 'ストライキ警戒' : 'Unrest Risk',
        unit: '%',
        value: 63,
        min: 0,
        max: 100,
        previousValue: 48,
        history: [32, 39, 48, 63],
        polarity: 'lower_better',
        description: ja ? '技術労組・市民の抗議暴発リスク' : 'Risk of habitat-wide lockout or dock strike',
      },
      {
        id: 'legitimacy',
        name: ja ? '市民信任' : 'Civic Trust',
        unit: '%',
        value: 59,
        min: 0,
        max: 100,
        previousValue: 61,
        history: [64, 63, 61, 59],
        polarity: 'higher_better',
        description: ja ? '住民評議会からの支持率' : 'Approval across residential and orbital rings',
      },
    ],
    factions: [
      {
        id: 'earth_corp',
        name: ja ? '地球軌道公社（本社）' : 'Earth Orbital Directorate',
        shortName: ja ? '地球公社' : 'EOD',
        color: '#1C4D7A',
        relation: 22,
        power: 80,
        stanceNote: ja ? '補給船枠を盾に増税受け入れを要求' : 'Tying resupply tanker slots to acceptance of the 14% levy',
      },
      {
        id: 'guild',
        name: ja ? '軌道工兵・生命維持労組' : 'Habitat Engineers Guild',
        shortName: ja ? '工兵労組' : 'Guild',
        color: '#B93815',
        relation: -15,
        power: 66,
        stanceNote: ja ? '超過勤務手当と徴税拒否を求め部分スト突入' : 'Staging slowdowns over hazard pay and Earth tax',
      },
      {
        id: 'civic_assembly',
        name: ja ? 'L4 住民自治評議会' : 'L4 Civic Assembly',
        shortName: ja ? '住民議会' : 'Assembly',
        color: '#1F6F50',
        relation: 44,
        power: 51,
        stanceNote: ja ? 'コロニー憲章の独立改定案を準備中' : 'Drafting an autonomous charter and local oxygen ration rules',
      },
    ],
    regions: [
      {
        id: 'hub_zero',
        name: ja ? 'ゼロG中央ドック' : 'Zero-G Central Hub',
        x: 50,
        y: 22,
        controllerId: 'earth_corp',
        stability: 68,
        importance: 'hub',
        neighbors: ['radiator_b', 'dock_south', 'biopond'],
        statusNote: ja ? 'シャトル着艦待機2隻、関税検査が滞留' : 'Two ore haulers queued awaiting tariff clearance',
      },
      {
        id: 'radiator_b',
        name: ja ? 'B熱放射リング' : 'Radiator Ring B',
        x: 78,
        y: 34,
        controllerId: 'guild',
        stability: 33,
        importance: 'flashpoint',
        neighbors: ['hub_zero', 'reactor'],
        statusNote: ja ? '太陽嵐デブリでパネル28%損傷、緊急修理中' : '28% cooling fin damage from CME micrometeoroid surge',
      },
      {
        id: 'reactor',
        name: ja ? '核融合炉心区画' : 'Fusion Core Deck',
        x: 79,
        y: 66,
        controllerId: 'guild',
        stability: 57,
        importance: 'hub',
        neighbors: ['radiator_b', 'foundry'],
        statusNote: ja ? '冷却制約により出力を82%へ抑制運転' : 'Throttled to 82% output until Ring B coolant loop clears',
      },
      {
        id: 'biopond',
        name: ja ? '藻類O2農園区' : 'Algae Biopond Sector',
        x: 22,
        y: 36,
        controllerId: 'civic_assembly',
        stability: 69,
        importance: 'hub',
        neighbors: ['hub_zero', 'habitation'],
        statusNote: ja ? '水温上昇対策で循環ポンプ増速中' : 'Boosted circulation pumps handling slight thermal spike',
      },
      {
        id: 'habitation',
        name: ja ? '第1居住アーク' : 'Habitation Arc 1',
        x: 20,
        y: 67,
        controllerId: 'civic_assembly',
        stability: 54,
        importance: 'capital',
        neighbors: ['biopond', 'dock_south'],
        statusNote: ja ? '自治要求集会が広場を占有、治安部隊は静観' : 'Autonomous charter rallies filling Concourse B',
      },
      {
        id: 'dock_south',
        name: ja ? '行政シタデル' : 'Governor Citadel',
        x: 49,
        y: 54,
        controllerId: 'earth_corp',
        stability: 72,
        importance: 'capital',
        neighbors: ['hub_zero', 'habitation', 'foundry'],
        statusNote: ja ? '通信レーザーリンクは正常、評議会が陳情中' : 'Laser uplink nominal; delegates crowding main atrium',
      },
      {
        id: 'foundry',
        name: ja ? '重工業精錬ベイ' : 'Orbital Foundry',
        x: 52,
        y: 84,
        controllerId: 'guild',
        stability: 41,
        importance: 'flashpoint',
        neighbors: ['dock_south', 'reactor'],
        statusNote: ja ? '労組のピケットで無人採掘船の荷揚げ停止' : 'Guild pickets halted automated asteroid ore unloading',
      },
    ],
    characters: [
      {
        id: 'vance',
        name: ja ? 'マーカス・ヴァンス' : 'Marcus Vance',
        title: ja ? 'Bリング主任技師（労組）' : 'Lead Engineer, Guild',
        factionId: 'guild',
        avatarColor: '#B93815',
        bio: ja
          ? '真空作業歴20年の叩き上げ。現場の命を数字で測る地球本社の官僚を毛嫌いしている。'
          : 'Twenty-year vacuum welder who despises Earth accountants pricing crew safety.',
        trust: -5,
        unread: 1,
        messages: [
          {
            id: 'init-vance-1',
            sender: 'npc',
            text: ja
              ? '長官、Bリングの温度警報が鳴りっぱなしだ。うちの連中は放射線を浴びながら溶接してるのに、地球からは14%の追い剥ぎ課税通知だと？ 精錬ベイのロック解除が欲しけりゃ、まず本社の課税凍結を約束してくれ。'
              : 'Governor, Ring B coolant alarms have been howling for six hours while my welders eat radiation—and Earth slaps us with a 14% levy? Freeze that tax or the Foundry stays locked.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'sato',
        name: ja ? '佐藤 玲央' : 'Reo Sato',
        title: ja ? '生命維持AI監理官' : 'Life-Support Systems Chief',
        factionId: 'civic_assembly',
        avatarColor: '#1F6F50',
        bio: ja
          ? '数値と安全率だけで語る冷静な環境エンジニア。'
          : 'Data-driven environmental engineer focused solely on scrubber and thermal margins.',
        trust: 52,
        unread: 1,
        messages: [
          {
            id: 'init-sato-1',
            sender: 'npc',
            text: ja
              ? '精査が終わりました。Bリングの復旧が24時間以上遅れると、居住区画のCO2スクラバーを節電モードへ落とす必要があります。即座に工業区画の電力を一部回すべきです。'
              : 'Simulation complete: if Ring B stays offline beyond 24 hours, we must throttle Habitation CO2 scrubbers. Recommend diverting Foundry power to thermal loops immediately.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'keller',
        name: ja ? 'クレア・ケラー' : 'Claire Keller',
        title: ja ? '地球軌道公社 監査官' : 'EOD Compliance Officer',
        factionId: 'earth_corp',
        avatarColor: '#1C4D7A',
        bio: ja
          ? '本社の株主利益と納期を守るために派遣された冷徹な監査官。'
          : 'Corporate auditor sent from Geneva to enforce quarterly tonnage quotas.',
        trust: 28,
        unread: 0,
        messages: [
          {
            id: 'init-keller-1',
            sender: 'npc',
            text: ja
              ? '次回の窒素・種子輸送船はすでに月軌道を出発しています。出荷ノルマ未達なら優先着艦権を引き上げるよう本社から指示が出ていますよ。'
              : 'The next nitrogen and seed freighter leaves lunar orbit soon. Geneva instructs me to tie priority docking to your tax compliance.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'asha',
        name: ja ? 'アシャ・ナイル' : 'Asha Nair',
        title: ja ? 'L4 住民議会議長' : 'Speaker, Civic Assembly',
        factionId: 'civic_assembly',
        avatarColor: '#3B6E8C',
        bio: ja
          ? 'コロニー生まれの第2世代リーダー。地球への従属からの段階的独立を目指す。'
          : 'Second-generation habitat-born civic leader pushing for fiscal self-rule.',
        trust: 40,
        unread: 0,
        messages: [
          {
            id: 'init-asha-1',
            sender: 'npc',
            text: ja
              ? '私たちL4生まれにとってここは工場ではなく故郷です。市民議会に徴税交渉権を認めてください。'
              : 'For those of us born at L4, this cylinder is home—not an orbital quarry. Back our local charter negotiations.',
            turn: 1,
            date,
          },
        ],
      },
    ],
    news: [
      {
        id: 'news-2089-1',
        turn: 1,
        date,
        headline: ja
          ? '太陽嵐でB熱放射リングが損傷、精錬ベイでは課税抗議スト発生'
          : 'Solar Flare Scars Radiator Ring B as Foundry Crew Walks Out Over Earth Levy',
        summary: ja
          ? '今朝発生したCME衝撃波により冷却系の一部が損傷した直後、地球公社による14%の鉱物輸出税が通達された。工兵労組は作業停止を示唆し、コロニー内の緊張が一気に高まっている。'
          : 'Hours after coronal debris damaged Ring B cooling fins, Earth Directorate unveiled a 14% mineral export levy—sparking an immediate slowdown at the Orbital Foundry.',
        outlet: 'L4 Orbital Dispatch',
        severity: 'breaking',
      },
      {
        id: 'news-2089-2',
        turn: 1,
        date,
        headline: ja
          ? '第1居住アークの電力配分を巡り臨時調整案が浮上'
          : 'Grid Allocation Proposal Sparks Debate Across Habitation Arc 1',
        summary: ja
          ? '藻類O2農園の水温上昇を抑えるため、行政局は産業区画からの緊急融通を検討している。'
          : 'Life-support chiefs warned that rising Algae Biopond temperatures may require temporary industrial power rationing.',
        outlet: 'Lagrange Engineering Review',
        severity: 'major',
      },
    ],
    socialPosts: [
      {
        id: 'post-2089-1',
        turn: 1,
        date,
        author: ja ? '第3デッキ空調班' : 'Deck-3 HVAC Tech',
        handle: '@vent_rat_l4',
        role: ja ? '保全作業員' : 'Maintenance',
        content: ja
          ? '居住アークの送風機が朝から生ぬるい。政治の揉め事はいいからBリング修理班に予備パーツと危険手当出してくれ！'
          : 'Air returns in Concourse B already feel heavy. Stop arguing about Geneva paperwork and release spare manifolds to Ring B!',
        sentiment: 'alarmed',
        likes: 920,
        reposts: 344,
        tags: ['LifeSupport', 'RingB'],
      },
      {
        id: 'post-2089-2',
        turn: 1,
        date,
        author: ja ? 'S・モラレス' : 'S. Morales',
        handle: '@l4_born',
        role: ja ? 'L4二世市民' : 'Habitat Citizen',
        content: ja
          ? '水も空気も自分たちで回してるのに、何で地球の財政赤字のために14%も抜かれなきゃいけないんだ。評議会の自治案を支持する。'
          : 'We recycle every drop of water and molecule of O2 ourselves—why subsidize Earth’s budget deficit? Full support for the Civic Charter.',
        sentiment: 'support',
        likes: 1140,
        reposts: 412,
        tags: ['Autonomy', 'L4'],
      },
      {
        id: 'post-2089-3',
        turn: 1,
        date,
        author: ja ? '軌道貨運ブローカー' : 'Cislunar Freight Desk',
        handle: '@delta_v_broker',
        role: ja ? '物流業者' : 'Logistics',
        content: ja
          ? 'ただ現実を見ろ。地球からの窒素とリン酸塩が1便飛んだら農園は半年で枯れる。強気一辺倒は危険だぞ。'
          : 'Reality check: if EOD delays two nitrogen tankers from lunar depot, our bioponds starve inside six months. Tread carefully.',
        sentiment: 'critical',
        likes: 530,
        reposts: 185,
        tags: ['Supply', 'Earth'],
      },
    ],
    timeline: [
      {
        id: 'turn-1-2089',
        turn: 1,
        date,
        action: ja ? '非常熱制御モード移行' : 'Thermal Contingency Activated',
        narrative: ja
          ? 'Sol 104。太陽嵐の直撃を受けたB熱放射リングの修復作業が始まる矢先、地球本社からの新課税通知がコロニー全土を揺るがせた。技術者の生命安全と対地球補給網の維持、相反する要請をどう裁くか。'
          : 'Sol 104. With Radiator Ring B scarred and the Orbital Foundry picketed, you hold emergency authority over power routing, repair allocations, and negotiations with Geneva.',
        metricChanges: [],
      },
    ],
    suggestedActions: ja
      ? [
          '精錬ベイの電力をBリング修復と藻類農園へ優先転用し、労組には安全手当と徴税猶予を約束する',
          '住民議会・工兵労組と共同声明を出し、地球公社へ「災害期間中の14%課税停止」を突きつける',
          'ケラー監査官と裏交渉し、窒素輸送船の優先枠と引き換えに精錬ラインの段階的再開を確約する',
        ]
      : [
          'Divert Foundry power to Ring B repairs and Bioponds while granting the Guild emergency hazard pay',
          'Join the Assembly and Guild to demand Geneva suspend the 14% levy during solar emergency',
          'Negotiate privately with Claire Keller to trade staged Foundry output for guaranteed nitrogen tankers',
        ],
    objective: {
      title: ja
        ? '熱制御復旧と自治危機突破（期限 T6）'
        : 'Stabilize Life Support & Autonomy (By T6)',
      deadlineTurn: 6,
      status: 'active',
      winConditions: [
        {
          metricId: 'oxygen',
          op: '>=',
          target: 78,
          label: ja ? '生命維持余裕 78%以上' : 'Life Support ≥ 78%',
        },
        {
          metricId: 'tension',
          op: '<=',
          target: 45,
          label: ja ? 'ストライキ警戒 45%以下' : 'Unrest Risk ≤ 45%',
        },
      ],
      loseConditions: [
        {
          metricId: 'oxygen',
          op: '<=',
          target: 35,
          label: ja ? '生命維持余裕 35%以下' : 'Life Support ≤ 35%',
        },
        {
          metricId: 'tension',
          op: '>=',
          target: 92,
          label: ja ? 'ストライキ警戒 92%以上' : 'Unrest Risk ≥ 92%',
        },
      ],
    },
    snapshots: [],
  };
}
