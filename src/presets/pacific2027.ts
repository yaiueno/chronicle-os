import type { Language, WorldState } from '../types/world';

export function buildPacific2027(lang: Language = 'ja'): WorldState {
  const ja = lang === 'ja';
  const date = '2027-04-12';
  const now = Date.now();

  return {
    id: 'preset-pacific-2027',
    presetId: 'pacific-2027',
    worldLanguage: lang,
    storyBeatIndex: 0,
    title: ja ? 'Pacific Flashpoint 2027' : 'Pacific Flashpoint 2027',
    subtitle: ja
      ? '西太平洋・海底ケーブル障害と航路危機'
      : 'Western Pacific Cable Disruption & Maritime Standoff',
    era: ja ? '2027年・近未来地政学' : '2027 · Near-Future Geopolitics',
    genre: ja ? '地政学・危機管理' : 'Geopolitical Crisis',
    premise: ja
      ? '2027年4月、バシ海峡と与那国海域を結ぶ複数の基幹海底光ケーブルが同時切断され、東アジアの金融決済とクラウド通信が18%遅延した。各国艦艇が海域へ急行する中、あなたは「環太平洋危機調整事務局」の統括官として、軍事衝突を回避しつつ補給網と情報インフラを守り抜く責務を負う。'
      : 'In April 2027, multiple trunk subsea fiber cables linking the Bashi Channel and Yonaguni corridor suffer simultaneous ruptures, throttling East Asian settlement and cloud links by 18%. As naval task forces converge, you direct the Pacific Maritime Coordination Directorate to preserve supply lanes without triggering open conflict.',
    playerRole: ja ? '環太平洋危機調整事務局 統括官' : 'Director, Pacific Coordination Desk',
    mapSubtitle: ja ? '西太平洋・第一列島線セクター網' : 'Western Pacific · First Island Chain Grid',
    pressName: ja ? '東亜経済・安保タイムズ' : 'Pacific Ledger & Security',
    pulseName: ja ? 'PulseNet Asia' : 'PulseNet Asia',
    turn: 1,
    date,
    dateUnitHint: ja ? '1ターン = +7日' : '+7 days per turn',
    updatedAt: now,
    metrics: [
      {
        id: 'stability',
        name: ja ? '地域安定度' : 'Regional Stability',
        unit: '%',
        value: 58,
        min: 0,
        max: 100,
        previousValue: 64,
        history: [71, 68, 64, 58],
        polarity: 'higher_better',
        description: ja ? '航路・空域・住民生活の総合安定指数' : 'Composite index of maritime and civil order',
      },
      {
        id: 'economy',
        name: ja ? '供給網指数' : 'Supply Chain',
        unit: '%',
        value: 64,
        min: 0,
        max: 100,
        previousValue: 74,
        history: [79, 76, 74, 64],
        polarity: 'higher_better',
        description: ja ? '半導体輸送・海底通信・電力の稼働率' : 'Semiconductor logistics and subsea bandwidth health',
      },
      {
        id: 'tension',
        name: ja ? '軍事緊張度' : 'Flashpoint Risk',
        unit: '%',
        value: 67,
        min: 0,
        max: 100,
        previousValue: 52,
        history: [38, 44, 52, 67],
        polarity: 'lower_better',
        description: ja ? '偶発衝突・封鎖発生リスク（低いほど安全）' : 'Accidental escalation risk (lower is safer)',
      },
      {
        id: 'legitimacy',
        name: ja ? '外交信任度' : 'Trust Index',
        unit: '%',
        value: 62,
        min: 0,
        max: 100,
        previousValue: 61,
        history: [59, 60, 61, 62],
        polarity: 'higher_better',
        description: ja ? '加盟国・民間市場からの信頼度' : 'Credibility among coalition capitals and markets',
      },
    ],
    factions: [
      {
        id: 'coalition',
        name: ja ? '環太平洋安全保障連合' : 'Pacific Maritime Coalition',
        shortName: ja ? '連合' : 'PMC',
        color: '#1C4D7A',
        relation: 55,
        power: 72,
        stanceNote: ja ? '航行の自由と復旧船護衛を最優先' : 'Prioritizing freedom of navigation and repair vessel escorts',
      },
      {
        id: 'northern',
        name: ja ? '大陸沿岸防衛司令部' : 'Continental Littoral Command',
        shortName: ja ? '大陸司令' : 'CLC',
        color: '#B93815',
        relation: -42,
        power: 78,
        stanceNote: ja ? '独自調査を主張し海域立入制限を通告' : 'Enforcing unilateral maritime exclusion zones during inspection',
      },
      {
        id: 'asean_hub',
        name: ja ? '東南アジア中立通商圏' : 'Equatorial Trade Bloc',
        shortName: ja ? '通商圏' : 'ETB',
        color: '#1F6F50',
        relation: 28,
        power: 49,
        stanceNote: ja ? '紛争回避と迂回船路の商業保護を要請' : 'Demanding commercial corridor guarantees and de-escalation',
      },
      {
        id: 'tech_consortium',
        name: ja ? '海底インフラ企業連盟' : 'Subsea Cable Consortium',
        shortName: ja ? '通信連盟' : 'SCC',
        color: '#7C5A2B',
        relation: 40,
        power: 44,
        stanceNote: ja ? '衛星バックアップ投入の条件を交渉中' : 'Negotiating emergency LEO bandwidth routing and hull insurance',
      },
    ],
    regions: [
      {
        id: 'tokyo',
        name: ja ? '東京・横須賀' : 'Tokyo-Yokosuka',
        x: 78,
        y: 22,
        controllerId: 'coalition',
        stability: 84,
        importance: 'capital',
        neighbors: ['okinawa', 'guam'],
        statusNote: ja ? '統括本部・代替衛星ゲートウェイ稼働中' : 'Command HQ & satellite fallback gateway active',
      },
      {
        id: 'okinawa',
        name: ja ? '那覇・与那国' : 'Okinawa-Yonaguni',
        x: 56,
        y: 38,
        controllerId: 'coalition',
        stability: 56,
        importance: 'hub',
        neighbors: ['tokyo', 'taipei', 'bashi', 'guam'],
        statusNote: ja ? 'ケーブル敷設船が待機、空域監視強化' : 'Cable repair vessel staged under elevated air patrol',
      },
      {
        id: 'taipei',
        name: ja ? '台北・基隆' : 'Taipei-Keelung',
        x: 42,
        y: 44,
        controllerId: 'coalition',
        stability: 52,
        importance: 'hub',
        neighbors: ['okinawa', 'bashi', 'xiamen'],
        statusNote: ja ? '半導体輸出便の衛星迂回コスト急騰' : 'Fab export routing switched to congested satellite uplinks',
      },
      {
        id: 'xiamen',
        name: ja ? '大陸沿岸港' : 'Continental Port',
        x: 24,
        y: 35,
        controllerId: 'northern',
        stability: 70,
        importance: 'capital',
        neighbors: ['taipei', 'bashi'],
        statusNote: ja ? '沿岸警備隊の巡視ローテーションを増強' : 'Increased coast guard cutter rotation along strait edge',
      },
      {
        id: 'bashi',
        name: ja ? 'バシ海峡震源域' : 'Bashi Cable Break',
        x: 44,
        y: 62,
        controllerId: 'northern',
        stability: 31,
        importance: 'flashpoint',
        neighbors: ['okinawa', 'taipei', 'xiamen', 'manila', 'scs'],
        statusNote: ja ? '主幹光ケーブル3本が断線、両陣営艦艇が対峙' : '3 trunk cables severed; rival patrol cutters in visual range',
      },
      {
        id: 'manila',
        name: ja ? 'マニラ・ルソン' : 'Manila-Luzon',
        x: 53,
        y: 74,
        controllerId: 'asean_hub',
        stability: 63,
        importance: 'hub',
        neighbors: ['bashi', 'scs', 'singapore', 'guam'],
        statusNote: ja ? '陸揚げ局に修理資材を集積中' : 'Landing station staging spare repeaters and fuel',
      },
      {
        id: 'scs',
        name: ja ? '南シナ海航路' : 'South Sea Corridor',
        x: 27,
        y: 72,
        controllerId: 'northern',
        stability: 42,
        importance: 'flashpoint',
        neighbors: ['bashi', 'manila', 'singapore'],
        statusNote: ja ? 'LNGタンカーの保険料率が前週比2.4倍' : 'Marine war-risk premiums jumped 2.4x week-over-week',
      },
      {
        id: 'singapore',
        name: ja ? 'シンガポール海峡' : 'Singapore Strait',
        x: 17,
        y: 88,
        controllerId: 'asean_hub',
        stability: 78,
        importance: 'hub',
        neighbors: ['scs', 'manila'],
        statusNote: ja ? '待機船団が混雑し荷役遅延が拡大' : 'Anchorages congested as carriers await routing advisories',
      },
      {
        id: 'guam',
        name: ja ? 'グアム中継基地' : 'Guam Relay Hub',
        x: 84,
        y: 65,
        controllerId: 'tech_consortium',
        stability: 86,
        importance: 'outpost',
        neighbors: ['tokyo', 'okinawa', 'manila'],
        statusNote: ja ? '迂回トラフィックで帯域使用率94%' : 'Trans-Pacific bypass links running at 94% capacity',
      },
    ],
    characters: [
      {
        id: 'kuroda',
        name: ja ? '黒田 恒一' : 'Koichi Kuroda',
        title: ja ? '海上危機対策室長（連合）' : 'Maritime Crisis Chief (PMC)',
        factionId: 'coalition',
        avatarColor: '#1C4D7A',
        bio: ja
          ? '元護衛隊群幕僚長。抑止力を重視しつつも偶発交戦だけは絶対に避けたい現実主義者。'
          : 'Former fleet operations chief who backs firm deterrence while fiercely opposing accidental clashes.',
        trust: 45,
        unread: 1,
        messages: [
          {
            id: 'init-kuroda-1',
            sender: 'npc',
            text: ja
              ? '統括官、バシ海峡付近で作業待機中のケーブル敷設船「太平洋丸」に対し、相手方巡視船が2海里圏内まで接近しています。護衛艦を前へ出すか、民間船を一旦与那国へ退避させるか、即時判断をお願いします。'
              : 'Director, rival cutters have closed within 2 nautical miles of our repair ship near the Bashi break. Do we push escorts forward or pull the repair hull back to Yonaguni?',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'lin',
        name: ja ? '林 映雪（リン・インシュエ）' : 'Dr. Yingxue Lin',
        title: ja ? '通信連盟 チーフアーキテクト' : 'Chief Architect, Subsea Consortium',
        factionId: 'tech_consortium',
        avatarColor: '#7C5A2B',
        bio: ja
          ? '海底ケーブル網と低軌道衛星の統合運用を仕切る技術責任者。政治的遅延に苛立っている。'
          : 'Lead systems architect coordinating subsea repair fleets and LEO satellite failover.',
        trust: 32,
        unread: 1,
        messages: [
          {
            id: 'init-lin-1',
            sender: 'npc',
            text: ja
              ? '現場ソナー解析では、3本中2本は錨引きずりのような直線傷、残り1本は明確な切断痕です。今夜中に緊急迂回用の衛星帯域契約へ署名頂ければ、金融決済の遅延を5%以内へ抑えられます。'
              : 'Sonar scans show anchor drag on two trunks and a clean shear on the third. Sign the emergency LEO failover lease tonight and we can cap clearing latency under 5%.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'santos',
        name: ja ? 'エレナ・サントス' : 'Elena Santos',
        title: ja ? '通商圏 特派調整官' : 'Special Envoy, Trade Bloc',
        factionId: 'asean_hub',
        avatarColor: '#1F6F50',
        bio: ja
          ? '東南アジア各港湾と海運会社の声を代弁する交渉官。対話枠組みの仲介役を狙う。'
          : 'Veteran maritime negotiator representing Southeast Asian ports and commercial carriers.',
        trust: 20,
        unread: 0,
        messages: [
          {
            id: 'init-santos-1',
            sender: 'npc',
            text: ja
              ? 'シンガポールとマニラの船主協会から悲鳴が上がっています。もし中立査察団を編成するお考えがあれば、我々が橋渡しを引き受けます。'
              : 'Port authorities in Manila and Singapore are urging restraint. If you back a neutral inspection team, our bloc can co-chair the talks.',
            turn: 1,
            date,
          },
        ],
      },
      {
        id: 'chen',
        name: ja ? '陳 志遠（チェン・ジーユエン）' : 'Zhiyuan Chen',
        title: ja ? '大陸沿岸司令 連絡参謀' : 'Liaison Officer, CLC',
        factionId: 'northern',
        avatarColor: '#B93815',
        bio: ja
          ? '表向きは強硬声明を読み上げるが、非公式ホットラインでは冷静な妥協条件を探る実務官。'
          : 'Delivers hardline public communiqués while quietly testing pragmatic backchannel terms.',
        trust: -25,
        unread: 0,
        messages: [
          {
            id: 'init-chen-1',
            sender: 'npc',
            text: ja
              ? 'そちらの艦艇が境界線内側へ進入した場合、当方は「海底資源保護区域の侵害」として記録します。ただし、民間修理船の単独作業とデータ共有には議論の余地があります。'
              : 'Any warship crossing our declared perimeter will be logged as a violation. However, unarmed repair access with shared telemetry remains open to discussion.',
            turn: 1,
            date,
          },
        ],
      },
    ],
    news: [
      {
        id: 'news-pac-1',
        turn: 1,
        date,
        headline: ja
          ? 'バシ海峡の基幹海底ケーブル3系統が同時断線、アジア市場に通信遅延'
          : 'Three Subsea Trunks Severed in Bashi Channel; Asian Cloud & Clearing Slows',
        summary: ja
          ? '本日未明、東アジアと東南アジアを結ぶ主要光ケーブル3本で相次いで信号途絶が確認された。国際金融決済と半導体サプライチェーンのリアルタイム同期に影響が出始めており、環太平洋危機調整事務局が緊急対応に入った。'
          : 'Three major fiber arteries linking East and Southeast Asia dropped offline before dawn, forcing financial clearinghouses and fab logistics onto congested bypass routes.',
        outlet: ja ? '東亜経済・安保タイムズ' : 'Pacific Ledger & Security',
        severity: 'breaking',
      },
      {
        id: 'news-pac-2',
        turn: 1,
        date,
        headline: ja
          ? '海運保険料が急騰、マラッカ・シンガポール周辺で迂回待ち船団が増加'
          : 'War-Risk Hull Premiums Surge as Freighters Queue Near Singapore Strait',
        summary: ja
          ? '海域の緊張上昇を受け、主要海運各社は一部航路の減速と待機を指示。東南アジア通商圏は外交ルートでの即時沈静化を求めている。'
          : 'Major container lines ordered vessels to hold outside contested zones while the Equatorial Trade Bloc called for an immediate maritime hotline.',
        outlet: ja ? '海事ロジスティクス日報' : 'Maritime Logistics Daily',
        severity: 'major',
      },
    ],
    socialPosts: [
      {
        id: 'post-pac-1',
        turn: 1,
        date,
        author: ja ? '海上OSINT観測班' : 'StraitWatch OSINT',
        handle: '@straitwatch',
        role: ja ? 'AIS航跡アナリスト' : 'AIS Tracker',
        content: ja
          ? 'バシ海峡北側のAISデータ異常。昨夜23:40〜01:15にかけて無標識作業船がケーブルルート上を低速ジグザグ航行していたログが残っている。偶然にしては出来すぎ。 #バシ海峡'
          : 'AIS anomalies north of Bashi Channel: an unflagged vessel loitered directly over the trunk corridor at 2 knots between 23:40 and 01:15 UTC.',
        sentiment: 'alarmed',
        likes: 1840,
        reposts: 742,
        tags: ['OSINT', 'Subsea'],
      },
      {
        id: 'post-pac-2',
        turn: 1,
        date,
        author: ja ? '高橋 亮介' : 'Ryosuke Takahashi',
        handle: '@takahashi_sec',
        role: ja ? '半導体SCM担当' : 'Fab Supply Lead',
        content: ja
          ? '社内の海外拠点ERPと通関APIが朝からタイムアウト連発。衛星回線への切り替え予算、早く政府保証つけてくれないと中小サプライヤーが止まる。'
          : 'Cross-border ERP and customs APIs have been timing out all morning. Without state-backed satellite failover, tier-2 suppliers will stall.',
        sentiment: 'critical',
        likes: 615,
        reposts: 204,
        tags: ['物流', '半導体'],
      },
      {
        id: 'post-pac-3',
        turn: 1,
        date,
        author: ja ? 'メイ・タン' : 'Mei Tan',
        handle: '@meitan_sg',
        role: ja ? '金融記者' : 'Markets Reporter',
        content: ja
          ? '東京・シンガポール間の決済レイテンシが通常の4倍。ただ現時点ではパニック売りというより様子見ムード。統括事務局の初手次第で相場は落ち着くはず。'
          : 'FX settlement latency quadrupled between Tokyo and Singapore, yet equities remain orderly—traders are waiting on the Directorate’s opening move.',
        sentiment: 'neutral',
        likes: 430,
        reposts: 118,
        tags: ['Markets'],
      },
      {
        id: 'post-pac-4',
        turn: 1,
        date,
        author: ja ? '与那国漁協・島袋' : 'Yonaguni Coastal Coop',
        handle: '@yonaguni_port',
        role: ja ? '地元住民' : 'Local Resident',
        content: ja
          ? '朝から海保のヘリと大型艦の出入りが慌ただしい。漁に出る船にも無線で注意喚起が来てる。どうか穏便に収まってほしい。'
          : 'Coast guard helicopters and patrol ships have been cycling nonstop since sunrise. Fishing boats just received caution advisories—hoping calm heads prevail.',
        sentiment: 'support',
        likes: 512,
        reposts: 89,
        tags: ['沖縄', '現場'],
      },
    ],
    timeline: [
      {
        id: 'turn-1-init',
        turn: 1,
        date,
        action: ja ? '危機調整デスク起動' : 'Crisis Desk Activated',
        narrative: ja
          ? 'バシ海峡での基幹海底ケーブル3系統の同時断線を受け、環太平洋危機調整事務局の緊急レベルが最高位へ引き上げられた。軍事・外交・通信インフラの3正面で初動の決断が求められている。'
          : 'Following simultaneous cuts on three subsea trunks in the Bashi Channel, the Pacific Maritime Coordination Directorate went to full alert. Immediate choices across naval escort, telecom failover, and backchannel diplomacy lie on your desk.',
        metricChanges: [],
      },
    ],
    suggestedActions: ja
      ? [
          '通商圏（ETB）の仲介で「中立ケーブル査察・修理枠組み」を提案し、大陸司令部とのホットラインを開く',
          '通信連盟と緊急LEO衛星迂回契約を締結しつつ、護衛艦隊を与那国〜バシ海峡手前へ前進配備する',
          'OSINT航跡データの公式公開を保留し、陳連絡参謀へ秘密裏に非難回避と単独修理許可の取引を持ちかける',
        ]
      : [
          'Back the Equatorial Trade Bloc proposal for a neutral repair corridor and open direct talks with CLC',
          'Sign the emergency LEO satellite failover lease while staging naval escorts forward from Yonaguni',
          'Hold the AIS evidence off the record and offer Zhiyuan Chen a quiet face-saving repair agreement',
        ],
    objective: {
      title: ja
        ? 'ケーブル修復と航路沈静化（期限 T6）'
        : 'Restore Subsea Links & De-escalate (By T6)',
      deadlineTurn: 6,
      status: 'active',
      winConditions: [
        {
          metricId: 'tension',
          op: '<=',
          target: 50,
          label: ja ? '軍事緊張度 50%以下' : 'Flashpoint Risk ≤ 50%',
        },
        {
          metricId: 'economy',
          op: '>=',
          target: 70,
          label: ja ? '供給網指数 70%以上' : 'Supply Chain ≥ 70%',
        },
      ],
      loseConditions: [
        {
          metricId: 'tension',
          op: '>=',
          target: 90,
          label: ja ? '軍事緊張度 90%以上' : 'Flashpoint Risk ≥ 90%',
        },
        {
          metricId: 'stability',
          op: '<=',
          target: 20,
          label: ja ? '地域安定度 20%以下' : 'Stability ≤ 20%',
        },
      ],
    },
    snapshots: [],
  };
}
