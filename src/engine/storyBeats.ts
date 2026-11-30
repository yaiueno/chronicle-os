import type { Language } from '../types/world';

export type ActionKind = 'diplomacy' | 'military' | 'economy' | 'covert' | 'general';

export interface StoryBeat {
  focusRegionId: string;
  focusFactionId: string;
  leadCharacterId: string;
  eventHook: string;
  newsHeadlineByKind: Record<ActionKind, string>;
  suggestedActions: string[];
}

const PACIFIC_BEATS_JA: StoryBeat[] = [
  {
    focusRegionId: 'bashi',
    focusFactionId: 'northern',
    leadCharacterId: 'kuroda',
    eventHook: '現場の海底ソナー調査が始まり、ケーブル修復船「太平洋丸」の作業許可と海運保険の更新期限が迫る。',
    newsHeadlineByKind: {
      diplomacy: 'バシ海峡の修復作業を巡り中立査察協議が急浮上、両陣営が接触',
      military: 'バシ海峡震源域へ護衛艦艇が接近、海底ケーブル周辺で緊張高まる',
      economy: '通信連盟が緊急LEO衛星迂回を開始、バシ海峡修復資材の輸送急ぐ',
      covert: 'AIS航跡ログを巡る非公式折衝が浮上、バシ海峡の調査権限が焦点に',
      general: 'バシ海峡のケーブル断線から一週間、修復作業と航路安全が正念場',
    },
    suggestedActions: [
      '「太平洋丸」の単独作業を認めさせるため、大陸司令部と中立査察官の同乗条件を詰める',
      'ロイズ系再保険コンソーシアム向けに南シナ海航路の安全保証声明を出し、保険料高騰を抑える',
      '与那国沖の護衛態勢を可視化した上で、陳連絡参謀に修理船の48時間作業窓を要求する',
    ],
  },
  {
    focusRegionId: 'taipei',
    focusFactionId: 'tech_consortium',
    leadCharacterId: 'lin',
    eventHook: 'ケーブル損傷の第1スプライス接続試験が迫る一方、台北の半導体工場群が衛星帯域の上限に達し始めた。',
    newsHeadlineByKind: {
      diplomacy: '台北・マニラ間の臨時回線融通で合意、東アジア決済の遅延が縮小へ',
      military: '第一列島線沿いの警戒飛行が増加、台北周辺の民間航空・海運が迂回',
      economy: '台北半導体ベルトの衛星迂回コストに緊急補填、グアム中継を増強',
      covert: '台北向け通信中継局への不審プローブを検知、サイバー防衛班が遮断',
      general: '台北・基隆の物流と衛星アップリンク負荷が臨界点に接近',
    },
    suggestedActions: [
      'グアム中継基地の軍民共用帯域を期間限定で開放し、台北の金融・製造トラフィックを逃がす',
      '林チーフアーキテクト案に基づき、損傷軽微な第2幹線からの先行仮復旧を最優先で命じる',
      '東南アジア通商圏と共同で代替海運コンボイを設定し、シンガポール滞留船団を分散させる',
    ],
  },
  {
    focusRegionId: 'scs',
    focusFactionId: 'asean_hub',
    leadCharacterId: 'santos',
    eventHook: 'シンガポール・マニラ間の滞留船団が60隻を超え、大手船社が「72時間以内に安全宣言が出なければ喜望峰迂回へ切り替える」と通告してきた。',
    newsHeadlineByKind: {
      diplomacy: '通商圏が緊急海事回廊プランを発表、南シナ海の商業航行保護で一致',
      military: '南シナ海航路で護衛パトロールが始動、船社側は偶発衝突を警戒',
      economy: 'シンガポール待機船団の解消へ港湾優先枠を開放、LNG運賃の急騰一服',
      covert: '南シナ海の臨検海域データを衛星監視網と照合、無許可妨害の証拠を保全',
      general: '南シナ海航路の滞留船が60隻突破、大手船社が最終判断期限を提示',
    },
    suggestedActions: [
      'マニラ・シンガポール・那覇を結ぶ「共同商業安全回廊」の座標を公表し船社の撤退を止める',
      '外航船社向けの臨時戦時保険バックストップ基金を設立し、サプライチェーン停止を防ぐ',
      'サントス調整官を通じて大陸司令部に回廊内の海警・海軍相互通報ルールを提案する',
    ],
  },
  {
    focusRegionId: 'okinawa',
    focusFactionId: 'coalition',
    leadCharacterId: 'chen',
    eventHook: 'ケーブル1本目の仮接続が完了に近づく中、海底から回収された引きずり錨の解析結果を公開するか否かで陣営内の意見が割れた。',
    newsHeadlineByKind: {
      diplomacy: '那覇・与那国での合同技術検証が合意、最終復旧と撤収スケジュールを策定',
      military: '与那国周辺の監視態勢を維持したまま、両陣営が段階的引き離しを協議',
      economy: '海底ケーブル第1幹線の導通試験が前進、アジア市場で買い戻しの動き',
      covert: '回収物証の公開見送りと引き換えに、大陸司令が立入制限の解除を示唆',
      general: '那覇・与那国拠点に回収データが集約、危機収束か再燃かの最終局面',
    },
    suggestedActions: [
      '物証は非公開の多国間海事委に付託し、面子を保ったまま完全復旧と艦艇撤収をまとめる',
      '那覇・グアム間の冗長ケーブル新設投資を先行発表し、今後の耐障害性を市場へ示す',
      '黒田室長に艦艇の段階的後方待機を命じつつ、残る2本のケーブル修復完了を急ぐ',
    ],
  },
];

const PACIFIC_BEATS_EN: StoryBeat[] = [
  {
    focusRegionId: 'bashi',
    focusFactionId: 'northern',
    leadCharacterId: 'kuroda',
    eventHook: 'Sonar sweeps begin over the severed Bashi trunks while underwriters set a hard deadline on war-risk shipping cover.',
    newsHeadlineByKind: {
      diplomacy: 'Neutral inspection talks gain traction around Bashi Channel repair zone',
      military: 'Escort hulls close on Bashi Channel as rival cutters shadow repair fleet',
      economy: 'Subsea Consortium activates emergency LEO failover to relieve Bashi bottleneck',
      covert: 'Quiet AIS telemetry bargaining surfaces over Bashi repair clearance',
      general: 'One week after Bashi cable cuts, repair access and lane safety hit crunch point',
    },
    suggestedActions: [
      'Accept neutral observers aboard the repair vessel in exchange for immediate CLC clearance',
      'Issue a coalition transit guarantee to stabilize hull war-risk insurance along the South Sea lane',
      'Position escorts visibly off Yonaguni and demand a 48-hour unobstructed splice window',
    ],
  },
  {
    focusRegionId: 'taipei',
    focusFactionId: 'tech_consortium',
    leadCharacterId: 'lin',
    eventHook: 'First splice testing approaches, but semiconductor exporters around Taipei are saturating satellite backup channels.',
    newsHeadlineByKind: {
      diplomacy: 'Taipei-Manila emergency bandwidth sharing eases regional clearing lag',
      military: 'Air and sea patrols thicken near Taipei as carriers reroute outward',
      economy: 'Emergency relay capacity opened via Guam to protect Taipei fab shipments',
      covert: 'Anomalous probes against Taipei landing relays intercepted by cyber desk',
      general: 'Taipei satellite uplinks strain under surging fab export and clearing loads',
    },
    suggestedActions: [
      'Temporarily open reserved Guam trans-Pacific capacity for civilian fab and FX clearing traffic',
      'Authorize Dr. Lin to prioritize fast restoration on the least damaged second fiber trunk',
      'Coordinate joint commercial convoys with the Trade Bloc to clear Singapore anchorage queues',
    ],
  },
  {
    focusRegionId: 'scs',
    focusFactionId: 'asean_hub',
    leadCharacterId: 'santos',
    eventHook: 'Over 60 freighters sit anchored off Singapore and Manila; major carriers threaten Cape rerouting within 72 hours.',
    newsHeadlineByKind: {
      diplomacy: 'Trade Bloc unveils protected maritime lane plan to prevent carrier walkout',
      military: 'Joint escort patrols begin along South Sea corridor amidst tense standoffs',
      economy: 'Port priority slots ease Singapore queue as LNG freight spikes cool',
      covert: 'Satellite imagery cross-checks flag unauthorized cutter shadowing near SCS',
      general: 'Carrier backlog exceeds 60 vessels as insurers demand concrete corridor security',
    },
    suggestedActions: [
      'Publish joint Manila-Singapore-Okinawa safe transit coordinates to keep carriers in-lane',
      'Establish a temporary public-private maritime reinsurance backstop for critical LNG and wafers',
      'Have Elena Santos broker a direct coast-guard deconfliction protocol with CLC',
    ],
  },
  {
    focusRegionId: 'okinawa',
    focusFactionId: 'coalition',
    leadCharacterId: 'chen',
    eventHook: 'With the first trunk near restoration, recovered anchor-drag hardware forces a choice between public blame and a quiet off-ramp.',
    newsHeadlineByKind: {
      diplomacy: 'Joint technical panel in Okinawa charts phased naval drawdown and repair finish',
      military: 'Escort task forces hold forward readiness as phased pullbacks remain deadlocked',
      economy: 'First trunk continuity test boosts Asian equities and eases freight spreads',
      covert: 'Sealed forensic handling unlocks CLC rollback of exclusion notices',
      general: 'Okinawa command weighs releasing physical evidence versus locking in full repair',
    },
    suggestedActions: [
      'Seal the recovered telemetry inside a closed maritime commission to lock in mutual naval pullbacks',
      'Announce a redundant Okinawa-Guam deep-water trunk investment to reassure global markets',
      'Order gradual escort pullback with Kuroda once the final two splices pass verification',
    ],
  },
];

const MEIJI_BEATS_JA: StoryBeat[] = [
  {
    focusRegionId: 'osaka',
    focusFactionId: 'bakufu',
    leadCharacterId: 'okubo',
    eventHook: '鳥羽・伏見の前哨線に緊張が走る中、大坂豪商からの軍資金調達と旧幕府艦隊の動向が政局を左右する。',
    newsHeadlineByKind: {
      diplomacy: '鳥羽・伏見の前線に停戦特使が往復、列藩会議案の是非を巡り緊迫',
      military: '鳥羽街道で両軍が布陣を強化、京都市中の警備が一斉に引き締まる',
      economy: '大坂・京都の両替商が御用金協議に応諾、新政局の資金繰りに薄日',
      covert: '大坂城内の強硬派と穏健派の亀裂が表面化、密使の往来相次ぐ',
      general: '鳥羽・伏見の睨み合い続く、大坂と京都の使者が最後の駆け引き',
    },
    suggestedActions: [
      '勝麟太郎と極秘に書簡を交わし、旧幕府艦隊の中立維持と江戸城の平穏開城案を打診する',
      '英国公使パークスへ開港場条約の完全継承を布告し、列強の局外中立を確定させる',
      '大久保の案を容れ、大坂・兵庫の豪商へ新貨発行権を条件に戦時融資を要請する',
    ],
  },
  {
    focusRegionId: 'edo',
    focusFactionId: 'tosa_moderate',
    leadCharacterId: 'katsu',
    eventHook: '戦火が関東へ波及すれば横浜居留地が介入口実を得て江戸が焦土になりかねないとの急報が届いた。',
    newsHeadlineByKind: {
      diplomacy: '江戸・横浜で無血転換へ向けた予備会談、町方と外国公使団が安堵',
      military: '東海道筋へ先鋒隊が進発、江戸周辺では幕臣らが防衛線を構築',
      economy: '横浜港の関税秩序維持で合意、米価高騰と金銀相場の乱調が落ち着き始める',
      covert: '江戸市中の鎮撫工作が奏功、浪士隊の暴発を未然に封じ込め',
      general: '江戸・横浜の去就が焦点に、無血収拾か東海道決戦かの岐路',
    },
    suggestedActions: [
      '江戸市中の治安と居留地保護を最優先とする「東海道休戦議定」を勝・後藤両名でまとめる',
      '加賀・越前など中立諸藩へ「公議所」創設の招集状を発し、内戦拡大の芽を摘む',
      '長崎口から蒸気船で横浜へ軍監を送り、武器密輸ルートを完全に遮断する',
    ],
  },
  {
    focusRegionId: 'aizu',
    focusFactionId: 'bakufu',
    leadCharacterId: 'goto',
    eventHook: '奥羽諸藩が同盟の動きを見せ始め、北陸・金沢の態度次第で列島が東西に長期分裂する恐れが浮上。',
    newsHeadlineByKind: {
      diplomacy: '会津・奥羽諸藩へ恩赦と公議参加の特使発遣、北陸筋の動揺収まる',
      military: '会津藩境の警備が厳重化、北越・奥羽方面へ増援派遣の観測',
      economy: '北前船航路と金沢方面の通商保全を布告、東北米の流通確保へ',
      covert: '奥羽列藩の結束を切り崩す秘密書簡が金沢経由で到達',
      general: '会津・奥羽諸藩の動向が鍵に、金沢の中立維持が焦点',
    },
    suggestedActions: [
      '金沢（加賀藩）に北陸鎮撫と奥羽仲介役を委ね、奥羽列藩への寛大な講和条件を提示する',
      '五箇条の誓文に相当する「公論開国・身分融和」の太政官布告を出し世論を味方につける',
      '箱館の外国領事団に北方航路の安全保証を伝え、東北諸藩への武器流入を絶つ',
    ],
  },
  {
    focusRegionId: 'kyoto',
    focusFactionId: 'envoys',
    leadCharacterId: 'parkes',
    eventHook: '新国家の統治機構・財政基盤・条約履行体制を一枚の憲章に固め、列強と諸藩の承認を取り付ける最終局面。',
    newsHeadlineByKind: {
      diplomacy: '京都新政局が諸藩・公使団と新政綱で合意、統一近代化へ道筋',
      military: '京都御所・大坂の治安部隊が統合指揮下へ、武装解除が進展',
      economy: '太政官札に代わる統一兌換準備を宣言、内外商業信用が急回復',
      covert: '旧幕府系実務官僚の登用リストが確定、行政空白を回避',
      general: '京都にて新政権の統治枠組みが最終調整、近代国家樹立の節目',
    },
    suggestedActions: [
      '旧幕臣の技術官僚・海軍士官を新政府へ登用する大赦令を発し、行政能力を一気に統合する',
      '諸藩の兵力を減らして関税・租税を中央へ集約する財政改革案を公議所へ提出する',
      '英国など列強公使団を京都へ招き、新政権の公式承認式典を執り行う',
    ],
  },
];

const MEIJI_BEATS_EN: StoryBeat[] = [
  {
    focusRegionId: 'osaka',
    focusFactionId: 'bakufu',
    leadCharacterId: 'okubo',
    eventHook: 'Skirmishes loom at Toba-Fushimi while Osaka merchant credit and the loyalty of the shogunal navy hang in the balance.',
    newsHeadlineByKind: {
      diplomacy: 'Ceasefire envoys shuttle between Kyoto and Osaka as domain council talks open',
      military: 'Columns fortify the Toba highway as checkpoints lock down Kyoto approaches',
      economy: 'Osaka and Kyoto exchange houses agree to provisional reform credit lines',
      covert: 'Quiet rift widens inside Osaka Castle between hardliners and naval pragmatists',
      general: 'Standoff deepens at Osaka approaches as both courts weigh final offers',
    },
    suggestedActions: [
      'Open a private channel with Rintaro Katsu to keep the navy neutral and outline a peaceful handover',
      'Deliver formal treaty guarantees to Sir Harry Parkes to lock in foreign neutrality at the ports',
      'Back Okubo in securing merchant financing from Osaka guilds before forces collide',
    ],
  },
  {
    focusRegionId: 'edo',
    focusFactionId: 'tosa_moderate',
    leadCharacterId: 'katsu',
    eventHook: 'A protracted campaign east toward Edo risks burning the city and inviting foreign naval intervention at Yokohama.',
    newsHeadlineByKind: {
      diplomacy: 'Preliminary truce talks in Edo calm Yokohama legations and city merchants',
      military: 'Vanguard columns push east along the Tokaido as loyalists brace outer defenses',
      economy: 'Yokohama customs continuity pledge steadies silver exchange rates',
      covert: 'Joint patrol sweeps defuse rogue ronin plots across Edo districts',
      general: 'All eyes turn to Edo and Yokohama: negotiated surrender or Tokaido war',
    },
    suggestedActions: [
      'Draft a peaceful Edo handover charter through Katsu and Goto preserving civic order and port safety',
      'Summon neutral Kanazawa and western domains to an immediate Conciliar Assembly',
      'Seal Nagasaki and Yokohama arms-smuggling lanes with joint port inspections',
    ],
  },
  {
    focusRegionId: 'aizu',
    focusFactionId: 'bakufu',
    leadCharacterId: 'goto',
    eventHook: 'Northern domains are mobilizing around Aizu; Kanazawa’s alignment will decide whether the north fragments.',
    newsHeadlineByKind: {
      diplomacy: 'Amnesty and seat guarantees sent to Aizu and Northern League envoys',
      military: 'Mountain passes around Aizu fortified as northern levies muster',
      economy: 'Coastal rice shipping routes guaranteed under neutral port protections',
      covert: 'Backchannel letters through Kanazawa peel moderate northern clans away from war',
      general: 'Northern League alignment becomes the decisive pivot for national unity',
    },
    suggestedActions: [
      'Enlist Kanazawa as mediator to offer Aizu honorable disarmament and assembly representation',
      'Proclaim a public Charter Oath promising open modernization and fair meritocratic office',
      'Coordinate with Hakodate consuls to halt clandestine rifle shipments to northern ports',
    ],
  },
  {
    focusRegionId: 'kyoto',
    focusFactionId: 'envoys',
    leadCharacterId: 'parkes',
    eventHook: 'Time to fuse fiscal credibility, former shogunal technocrats, and international recognition into a durable settlement.',
    newsHeadlineByKind: {
      diplomacy: 'Kyoto Council secures broad domain charter and foreign diplomatic recognition',
      military: 'Unified national command absorbs regional garrisons under orderly demobilization',
      economy: 'Centralized tariff and silver-backed reserve plan lifts merchant confidence',
      covert: 'Amnesty roster brings shogunal naval and engineering officers into ministries',
      general: 'Kyoto finalizes constitutional framework for a unified modernizing state',
    },
    suggestedActions: [
      'Appoint former shogunal naval and finance experts to key modernization posts',
      'Present a unified tariff and national treasury reform bill before the domain assembly',
      'Host foreign legations in Kyoto for formal recognition of the unified government',
    ],
  },
];

const AEGIS_BEATS_JA: StoryBeat[] = [
  {
    focusRegionId: 'radiator_b',
    focusFactionId: 'guild',
    leadCharacterId: 'vance',
    eventHook: '太陽嵐後12時間が経過。Bリングの熱負荷が上昇する一方、精錬ベイの労組ピケットは解除の条件を求めている。',
    newsHeadlineByKind: {
      diplomacy: '工兵労組と行政局がBリング修復の安全条件で暫定合意、作業班が出動',
      military: '精錬ベイ周辺の保安封鎖が強化、労組との対峙が緊迫化',
      economy: 'Bリング修理へ予備マニホールドと工業電力を緊急振替、冷却ループ改善へ',
      covert: '地球公社の検査ログから出力水増し指示が発覚、コロニー世論が硬化',
      general: 'Aegis-9の熱放散限界が接近、Bリング修復と労使交渉が同時進行',
    },
    suggestedActions: [
      '精錬ベイの電力をBリング冷却復旧へ全振りし、労組に危険作業手当と増税凍結を確約する',
      '住民議会の技術監査団を立ち上げ、地球公社向けの災害不可抗力免責報告書を作成する',
      'ゼロG中央ドックの保安態勢を固めつつ、ヴァンス主任に最低限の冷却溶接を命じる',
    ],
  },
  {
    focusRegionId: 'biopond',
    focusFactionId: 'civic_assembly',
    leadCharacterId: 'sato',
    eventHook: '藻類O2農園区の水温が許容上限に迫り、第1居住アークでは酸素配給制限への不安から自治デモが膨らんでいる。',
    newsHeadlineByKind: {
      diplomacy: '住民議会と生活環境班が「透明な酸素・電力配分ルール」を共同制定',
      military: '第1居住アーク広場に保安部隊を展開、住民集会との摩擦が懸念',
      economy: '藻類農園の循環冷却システムを増強、生命維持マージンが下げ止まり',
      covert: '無許可の酸素ボンベ退蔵グループを特定、市場流通へ差し戻し',
      general: '藻類O2農園の温度上昇が居住アークの市民心理を直撃',
    },
    suggestedActions: [
      '佐藤監理官の設計通り、第1居住アークの夜間照明を落として藻類農園冷却へ電力を回す',
      'アシャ議長と共に全住民公開のライブ計器ボードを開設し、配給パニックを鎮める',
      '月軌道からの窒素輸送船を優先着艦させるため、ケラー監査官と関税減免の妥協案を練る',
    ],
  },
  {
    focusRegionId: 'foundry',
    focusFactionId: 'earth_corp',
    leadCharacterId: 'keller',
    eventHook: '地球本社からの窒素・種子タンカーがL4減速軌道に入った。関税承認か自治憲章宣言か、着艦ドックの権限を巡る最後の鍔迫り合い。',
    newsHeadlineByKind: {
      diplomacy: '地球公社とコロニー議会が「災害復興期間の特別自治関税」で歩み寄り',
      military: 'ゼロGドックの着艦管制権を巡り本社側とコロニー保安班が睨み合い',
      economy: '重工業精錬ベイが部分再稼働、ヘリウム3出荷再開で収支が改善へ',
      covert: '住民議会が独自採掘船との直接取引ルートを確保、地球依存度を低減',
      general: '窒素輸送船の接近に伴い、地球公社と労組・議会の対立が最終局面',
    },
    suggestedActions: [
      '「ヘリウム3長期供給保証」と引き換えに14%輸出税の5%引き下げと自治権拡大を勝ち取る',
      'ケラー監査官に精錬ベイの部分再開を示す一方、窒素タンカーの即時接舷を要求する',
      '労組・議会連合によるコロニー自治憲章を正式発布し、L4の徴税自主権を宣言する',
    ],
  },
  {
    focusRegionId: 'dock_south',
    focusFactionId: 'civic_assembly',
    leadCharacterId: 'asha',
    eventHook: 'Bリング溶接完了と新憲章の採決を控え、Aegis-9が「企業の鉱山」から「自律軌道都市」へ生まれ変わるかが問われる。',
    newsHeadlineByKind: {
      diplomacy: 'Aegis-9新自治憲章と地球公社との対等通商協定が同時に調印へ',
      military: '行政シタデルの非常警戒態勢を維持、対立勢力の再武装を牽制',
      economy: '冷却・精錬・農園の三系統が安定稼働へ復帰、L4債券の信用回復',
      covert: '住民評議会の秘密監査により予備資源の偏在を是正、備蓄を均衡化',
      general: '行政シタデルにてコロニー将来計画の最終採決が迫る',
    },
    suggestedActions: [
      '住民議会・工兵労組・地球公社三者による「L4軌道共同管理協定」を締結する',
      '損傷したBリングを自己修復型モジュールへ改修する長期投資予算を承認する',
      '次期選挙日程を公表して暫定行政長官の権限を住民議会へ段階返還する',
    ],
  },
];

const AEGIS_BEATS_EN: StoryBeat[] = [
  {
    focusRegionId: 'radiator_b',
    focusFactionId: 'guild',
    leadCharacterId: 'vance',
    eventHook: 'Twelve hours post-flare, Ring B heat load is climbing while Guild welders refuse Foundry restarts without levy relief.',
    newsHeadlineByKind: {
      diplomacy: 'Guild and Governor agree on emergency safety terms; Ring B repair crews deploy',
      military: 'Security cordon tightens around Foundry locks as Guild pickets hold firm',
      economy: 'Reserve coolant manifolds and Foundry power routed to stabilize Ring B',
      covert: 'Leaked Geneva throughput quotas fuel outrage across habitat decks',
      general: 'Thermal margin tightens as Ring B repair teams and Guild talks race the clock',
    },
    suggestedActions: [
      'Divert Foundry power to Ring B repairs and guarantee Guild hazard pay plus levy freeze',
      'Convene an Assembly technical audit to file a force-majeure tax waiver with Geneva',
      'Secure Central Hub locks while ordering Vance’s crew to patch primary coolant loops',
    ],
  },
  {
    focusRegionId: 'biopond',
    focusFactionId: 'civic_assembly',
    leadCharacterId: 'sato',
    eventHook: 'Algae Biopond temperatures are edging above threshold, sparking autonomy rallies in Habitation Arc 1.',
    newsHeadlineByKind: {
      diplomacy: 'Assembly and Life-Support publish transparent air and power sharing rules',
      military: 'Habitat security units deploy around Concourse B amidst charter protests',
      economy: 'Biopond circulation upgrades halt O2 reserve slide across residential rings',
      covert: 'Inspectors recover hoarded spare O2 canisters and restore public reserves',
      general: 'Rising Biopond temperatures test civic calm across Habitation Arc 1',
    },
    suggestedActions: [
      'Approve Reo Sato’s plan to dim residential night lighting and cool the Algae Bioponds',
      'Launch a public telemetry board with Speaker Nair to stop hoarding rumors',
      'Negotiate temporary tariff concessions with Keller to clear the lunar nitrogen tanker',
    ],
  },
  {
    focusRegionId: 'foundry',
    focusFactionId: 'earth_corp',
    leadCharacterId: 'keller',
    eventHook: 'The lunar nitrogen and seed tanker enters L4 braking orbit—docking clearance becomes the final leverage point.',
    newsHeadlineByKind: {
      diplomacy: 'Geneva and L4 delegates near compromise on disaster-period reduced tariff',
      military: 'Zero-G Hub docking control contested as corporate auditors press compliance',
      economy: 'Partial Foundry restart resumes Helium-3 refining and stabilizes habitat credit',
      covert: 'Assembly opens direct supply contracts with independent cislunar haulers',
      general: 'Approaching nitrogen tanker forces showdown between Geneva levy and Guild demands',
    },
    suggestedActions: [
      'Trade a guaranteed Helium-3 export schedule for cutting the levy to 5% and local autonomy',
      'Restart one Foundry bay for Keller in exchange for immediate nitrogen tanker berthing',
      'Enact the L4 Autonomous Charter jointly with the Assembly and Guild',
    ],
  },
  {
    focusRegionId: 'dock_south',
    focusFactionId: 'civic_assembly',
    leadCharacterId: 'asha',
    eventHook: 'With Ring B welds holding, Aegis-9 decides whether to remain a corporate quarry or charter itself as a self-governing habitat.',
    newsHeadlineByKind: {
      diplomacy: 'Tripartite L4 Accord seals autonomous charter alongside Earth trade pact',
      military: 'Citadel keeps emergency patrols active until charter transition concludes',
      economy: 'Thermal, Foundry, and Biopond loops return to full operational margin',
      covert: 'Reserve audit restores hidden spare manifolds to public habitat inventory',
      general: 'Governor Citadel prepares final vote on Aegis-9’s long-term governance',
    },
    suggestedActions: [
      'Sign the tripartite L4 Joint Stewardship Pact uniting Assembly, Guild, and EOD',
      'Fund modular self-repairing radiator upgrades from restored Foundry surplus',
      'Set democratic election dates to transfer emergency powers back to the Assembly',
    ],
  },
];

const STORM_1936_BEATS_JA: StoryBeat[] = [
  {
    focusRegionId: 'JPN',
    focusFactionId: 'japan',
    leadCharacterId: 'ishihara',
    eventHook: '帝都第一師団の青年将校らが昭和維新趣意書の配布を始め、宮中と統帥部に二・二六の緊張が走る。',
    newsHeadlineByKind: {
      diplomacy: '岡田内閣が農村救済緊急予算と軍規刷新を発表、帝都の緊張やや緩和',
      military: '帝都警備令を発動、第一師団周辺の武装警戒が最高潮に達する',
      economy: '東北農村救済債と満州産業融資が同時成立、財政均衡に課題残す',
      covert: '憲兵隊が急進派将校の連絡網を密かに掌握、首謀者の転任を準備',
      general: '帝都・東京の軍部統制と農村不況対策が政府最大の焦点へ',
    },
    suggestedActions: [
      '【華北（CHN_NORTH）外交】宋哲元と冀察経済・石炭開発の平和協定を結び、大陸正面を安定させる',
      '【スマトラ（IDN_SUMATRA）通商】蘭印パレンバン油田との長期原油買付契約を結び南方航路を固める',
      '【呉・新設プロジェクト】呉海軍工廠の大型空母・護衛艦ドック追加整備を発令し海上防衛力を底上げする',
    ],
  },
  {
    focusRegionId: 'DEU_RHINE',
    focusFactionId: 'uk',
    leadCharacterId: 'clive',
    eventHook: '欧州ではラインラント非武装地帯（DEU_RHINE）への独軍進駐の報が飛び交い、英仏が極東での摩擦回避を求め始めた。',
    newsHeadlineByKind: {
      diplomacy: '欧州緊迫を受け駐日英国大使が極東均衡の維持を打診、日英通商に余地',
      military: '欧州動乱の気配に乗じ関東軍が華北境界での演習規模を拡大',
      economy: '米英の関心が欧州へ移る隙に太平洋航路の原油・屑鉄確保が前進',
      covert: '駐独武官から独ソ・欧州情勢の極秘電報、英仏宥和の限界を報告',
      general: '欧州ラインラント情勢が極東外交の潮目を大きく動かし始める',
    },
    suggestedActions: [
      '【華北（CHN_NORTH）進駐】欧州の目を尻目に華北へ軍を進駐させ、大陸の既成事実を固める',
      'クライヴ英国大使を通じて「極東商業権益尊重・蘭印不可侵」の声明を出し、英米の油路を確保する',
      '石原莞爾の満州五カ年計画に資金を集中し、鞍山製鉄・撫順炭鉱の自給力を引き上げる',
    ],
  },
  {
    focusRegionId: 'CHN_NORTH',
    focusFactionId: 'china_roc',
    leadCharacterId: 'song',
    eventHook: '華北の北平・天津周辺で第二十九軍と駐屯軍の部隊が接近し、南京・延安双方の視線が華北ステートに集中する。',
    newsHeadlineByKind: {
      diplomacy: '北平・冀察政務委員会との境界停戦・経済共同区案が合意へ前進',
      military: '華北（CHN_NORTH）で部隊が前進展開、戦線拡大の懸念が市場に走る',
      economy: '開滦炭鉱の共同採掘と鉄道運行正常化で北支那経済指標が持ち直す',
      covert: '延安（YEN）工作員の華北浸透を遮断しつつ宋哲元との密約を締結',
      general: '華北ステートの帰趨が東アジア全体の緊張度を左右する決定的局面に',
    },
    suggestedActions: [
      '米内光政の助言を容れ、太平洋・パレンバン両シーレーンの対米英協調ガードを最優先する',
      '【満州国（MNK）防衛】関東軍を対ソ国境要塞線へ再配置し、華北からの段階的引き離しを行う',
      '【スマトラ（IDN_SUMATRA）外交】蘭印総督府とパレンバン原油・ゴムの特恵通商条約を詰める',
    ],
  },
  {
    focusRegionId: 'IDN_SUMATRA',
    focusFactionId: 'uk',
    leadCharacterId: 'yonai',
    eventHook: '米国の石油輸出規制論議が議会で燻り始め、スマトラ（パレンバン油田）と太平洋航路の二重確保が国家命運を決する最終局面へ。',
    newsHeadlineByKind: {
      diplomacy: '太平洋・南シナ海両航路の安全航行保証で英米と実務合意、石油備蓄回復',
      military: '南シナ海・パレンバン周辺で艦隊警戒行動、国際緊張度が急騰',
      economy: 'パレンバン原油の安定入港と国内製鉄拡張が噛み合い戦略備蓄が目標圏へ',
      covert: '南方資源調査網の機密報告書が提出、合成石油計画の前倒しを提案',
      general: '1936年後半の石油シーレーン防衛と内政統制の最終決算が迫る',
    },
    suggestedActions: [
      '英米大使との共同通商宣言を発表し、太平洋・パレンバン両航路の完全安全化を達成する',
      '海軍艦隊派・航空派の双方を納得させる「基地航空＋商船護衛艦」折衷予算を成立させる',
      '皇道派残党・統制派・宮中の三者協議を開き、長期安定内閣の枠組みを確立する',
    ],
  },
];

const STORM_1936_BEATS_EN: StoryBeat[] = [
  {
    focusRegionId: 'JPN',
    focusFactionId: 'japan',
    leadCharacterId: 'ishihara',
    eventHook: 'Junior officers inside Tokyo garrison distribute manifestos urging radical upheaval; palace and staff alert peaks.',
    newsHeadlineByKind: {
      diplomacy: 'Cabinet unveils rural relief bonds and officer transfers, easing Tokyo coup fears',
      military: 'Capital security perimeter locked down as garrison divisions brace for confrontation',
      economy: 'Tohoku agrarian relief and Manchurian heavy credit pass joint council review',
      covert: 'Military police quietly isolate radical cell leaders prior to reassignment orders',
      general: 'Tokyo garrison discipline and agrarian distress dominate Supreme Council agenda',
    },
    suggestedActions: [
      'Broker a peaceful coal-and-rail accord in North China (CHN_NORTH) with Song Zheyuan',
      'Send a commercial oil mission to Palembang (IDN_SUMATRA) to secure East Indies supply',
      'Authorize a new Kure dockyard expansion project to strengthen maritime escort capacity',
    ],
  },
  {
    focusRegionId: 'DEU_RHINE',
    focusFactionId: 'uk',
    leadCharacterId: 'clive',
    eventHook: 'Reports of German troop movements into the demilitarized Rhineland (DEU_RHINE) force London and Paris to seek calm in East Asia.',
    newsHeadlineByKind: {
      diplomacy: 'Britain signals openness to Far Eastern trade stability amidst European Rhineland scare',
      military: 'Kwantung detachments widen maneuvers near North China while Europe watches the Rhine',
      economy: 'Pacific crude and scrap shipments flow smoothly while Western capitals pivot to Europe',
      covert: 'Berlin attaché dispatches reveal widening cracks in European treaty enforcement',
      general: 'European Rhineland tensions shift diplomatic leverage across Pacific capitals',
    },
    suggestedActions: [
      'Advance forces into North China (CHN_NORTH) while European powers are distracted',
      'Reassure Sir Robert Clive on East Indies trade to preserve Pacific and Palembang oil lanes',
      'Concentrate steel and coal investment inside Manchukuo (MNK) under Ishihara’s plan',
    ],
  },
  {
    focusRegionId: 'CHN_NORTH',
    focusFactionId: 'china_roc',
    leadCharacterId: 'song',
    eventHook: 'Opposing patrols near Peiping and Tientsin brush past one another; both Nanjing and Yan’an eye North China.',
    newsHeadlineByKind: {
      diplomacy: 'Provisional truce and joint coal-rail corridor proposed for North China (CHN_NORTH)',
      military: 'Troops push into North China provinces; international war-risk spreads surge',
      economy: 'Joint rail and colliery operations lift North China output and calm merchants',
      covert: 'Counter-espionage curbs Yan’an (YEN) infiltrators while securing a local pact with Song',
      general: 'North China’s provincial status becomes the hinge of East Asian stability',
    },
    suggestedActions: [
      'Follow Admiral Yonai’s counsel and prioritize Anglo-American oil lane diplomacy',
      'Fortify Manchukuo (MNK) northern lines and pull forward detachments out of North China',
      'Negotiate preferential Palembang oil and rubber quotas with Batavia authorities',
    ],
  },
  {
    focusRegionId: 'IDN_SUMATRA',
    focusFactionId: 'uk',
    leadCharacterId: 'yonai',
    eventHook: 'Talk of export curbs in Washington makes safeguarding both the Pacific and Palembang lanes decisive for reserves.',
    newsHeadlineByKind: {
      diplomacy: 'Maritime assurances keep Pacific and Palembang oil lanes open through mid-1936',
      military: 'Naval maneuvers near South China Sea choke points push global tension higher',
      economy: 'Steady Palembang crude arrivals and Anshan steel output lift strategic reserves',
      covert: 'Classified synthetic-fuel feasibility study delivered to Supreme Council',
      general: 'Dual oil-lane security and domestic unity reach decisive summer checkpoint',
    },
    suggestedActions: [
      'Issue a joint commercial navigation pact securing both Pacific and Palembang lanes',
      'Pass a balanced naval aviation and convoy escort budget uniting Fleet and Air factions',
      'Convene Court, Control, and moderate leaders to lock in long-term cabinet stability',
    ],
  },
];

const BEAT_REGISTRY: Record<string, { ja: StoryBeat[]; en: StoryBeat[] }> = {
  'storm-1936': { ja: STORM_1936_BEATS_JA, en: STORM_1936_BEATS_EN },
  'pacific-2027': { ja: PACIFIC_BEATS_JA, en: PACIFIC_BEATS_EN },
  'meiji-1868': { ja: MEIJI_BEATS_JA, en: MEIJI_BEATS_EN },
  'aegis-2089': { ja: AEGIS_BEATS_JA, en: AEGIS_BEATS_EN },
};

export function getStoryBeat(
  presetId: string | undefined,
  beatIndex: number,
  lang: Language,
): StoryBeat | null {
  if (!presetId) return null;
  const entry = BEAT_REGISTRY[presetId];
  if (!entry) return null;
  const list = lang === 'ja' ? entry.ja : entry.en;
  if (list.length === 0) return null;
  return list[Math.max(0, beatIndex) % list.length];
}
