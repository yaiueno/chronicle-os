import type {
  Character,
  Language,
  NpcReplyDelta,
  TurnDelta,
  WorldState,
} from '../types/world';
import { getStoryBeat, type ActionKind } from './storyBeats';

interface ActionArchetype {
  keywords: string[];
  metricBias: Record<string, number>;
  stabilityShift: number;
  relationShift: number;
  kind: ActionKind;
}

const ARCHETYPES: ActionArchetype[] = [
  {
    keywords: [
      'negotiate', 'summit', 'treaty', 'talk', 'diplom', 'ceasefire', 'accord', 'de-escalat', 'envoy', 'pact', 'charter', 'broker', 'relief', 'reassign',
      '対話', '交渉', '協議', '会談', '停戦', '融和', '外交', '要請', '妥協', '緩和', '仲介', '特使', '合意', '協定', '査察', '恩赦', '公議', '救済', '配置転換', '転任', '沈静',
    ],
    metricBias: { tension: -9, stability: 5, economy: 3, legitimacy: 5, oxygen: 2 },
    stabilityShift: 6,
    relationShift: 12,
    kind: 'diplomacy',
  },
  {
    keywords: [
      'deploy', 'fleet', 'strike', 'patrol', 'blockade', 'sanction', 'mobilize', 'fortify', 'intercept', 'escort', 'guard', 'lockdown', 'invade', 'occupy', 'seize', 'advance',
      '配備', '封鎖', '派遣', '制裁', '警戒', '軍事', '動員', '迎撃', '防衛', '強行', '抑止', '護衛', '艦隊', '保安', '進発', '出動', '侵攻', '進駐', '制圧', '占領', '実効支配',
    ],
    metricBias: { tension: 11, stability: -4, economy: -5, legitimacy: 1, oxygen: -2 },
    stabilityShift: -6,
    relationShift: -14,
    kind: 'military',
  },
  {
    keywords: [
      'fund', 'subsid', 'invest', 'trade', 'reform', 'grid', 'supply', 'budget', 'infrastructure', 'market', 'repair', 'power', 'backup', 'satellite', 'bond', 'relief',
      '投資', '予算', '貿易', '支援', '補給', '経済', '整備', '復興', '改革', '増産', '通商', '修理', '修復', '衛星', '電力', '融資', '御用金', '手当', '開放', '融通',
    ],
    metricBias: { economy: 8, stability: 4, tension: -3, legitimacy: 5, oxygen: 7 },
    stabilityShift: 5,
    relationShift: 6,
    kind: 'economy',
  },
  {
    keywords: [
      'intel', 'cyber', 'covert', 'leak', 'audit', 'infiltrat', 'espionage', 'investigate', 'surveil', 'secret', 'seal', 'quiet',
      '諜報', '工作', '調査', 'サイバー', '監査', '秘密', '潜入', '裏', '情報戦', '解析', '極秘', '非公開', '密使', '物証',
    ],
    metricBias: { tension: 3, legitimacy: -1, economy: 2, stability: 1, oxygen: 3 },
    stabilityShift: 1,
    relationShift: -4,
    kind: 'covert',
  },
];

const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DUMMY_WORDS = [
  'test', 'testing', 'asdf', 'qwer', 'zxcv', 'foobar', 'lorem', 'ipsum', 'dummy', 'hello',
  'テスト', 'てすと', 'あああ', 'いいい', 'ううう', 'えええ', 'おおお', '意味のない', '適当', 'ほげ', 'ふが',
];

/**
 * Validate whether player input expresses a plausible command rather than spam or gibberish.
 */
export function validatePlayerCommand(
  action: string,
  lang: Language,
): { valid: boolean; reason?: string } {
  const trimmed = action.trim();
  const compact = trimmed.replace(/[\s\p{P}\p{S}]/gu, '');

  if (compact.length < 4) {
    return {
      valid: false,
      reason:
        lang === 'ja'
          ? '指令が短すぎます。誰に何を指示するか（例：「通信連盟と緊急迂回契約を結ぶ」）を具体的に入力してください。'
          : 'Directive is too brief. Specify a concrete action (e.g., "Open backchannel talks with CLC").',
    };
  }

  // Detect single-character repetition spam like "ああああああ" or "wwwwww"
  const chars = Array.from(compact.toLowerCase());
  const counts = new Map<string, number>();
  for (const ch of chars) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  const maxFreq = Math.max(...counts.values());
  const uniqueCount = counts.size;
  if (uniqueCount <= 2 || (chars.length >= 6 && maxFreq / chars.length >= 0.55)) {
    return {
      valid: false,
      reason:
        lang === 'ja'
          ? '同じ文字の繰り返しでは司令部が動作できません。具体的な方針・外交・配備などを入力してください。'
          : 'Repeated characters cannot be executed as a policy directive. Enter a concrete command.',
    };
  }

  // Detect obvious test/dummy text when stripped of test tokens
  let stripped = compact.toLowerCase();
  for (const word of DUMMY_WORDS) {
    stripped = stripped.split(word).join('');
  }
  if (stripped.length < 4) {
    return {
      valid: false,
      reason:
        lang === 'ja'
          ? '意味のある指令意図を読み取れませんでした。推奨アクション案を選ぶか、具体的な命令を入力してください。'
          : 'Command appears to be test placeholder text. Choose a suggested directive or describe a concrete action.',
    };
  }

  return { valid: true };
}

/**
 * Normalize and cleanly summarize player text without mid-word or nested-quote breakage (B4 fix).
 */
export function summarizeActionForQuote(action: string, lang: Language, maxLen = 28): string {
  const cleaned = action
    .replace(/[「」『』""''()（）[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return lang === 'ja' ? '最新指令' : 'latest directive';
  if (cleaned.length <= maxLen) return cleaned;

  const slice = cleaned.slice(0, maxLen);
  if (lang === 'en') {
    const lastSpace = slice.lastIndexOf(' ');
    const cut = lastSpace >= 10 ? slice.slice(0, lastSpace) : slice;
    return `${cut.replace(/[,.;:]+$/, '')}…`;
  }

  // Japanese: prefer cutting cleanly at particle/punctuation boundary if available
  const boundaryIdx = Math.max(
    slice.lastIndexOf('、'),
    slice.lastIndexOf('。'),
    slice.lastIndexOf('・'),
    slice.lastIndexOf('を'),
    slice.lastIndexOf('に'),
    slice.lastIndexOf('で'),
  );
  if (boundaryIdx >= Math.max(4, Math.floor(maxLen * 0.4))) {
    return `${slice.slice(0, boundaryIdx)}に関する措置`;
  }
  return `${slice}の件`;
}

function detectArchetype(action: string): ActionArchetype {
  const lower = action.toLowerCase();
  let best: ActionArchetype | null = null;
  let bestHits = 0;

  for (const arch of ARCHETYPES) {
    const hits = arch.keywords.filter((kw) => lower.includes(kw)).length;
    if (hits > bestHits) {
      bestHits = hits;
      best = arch;
    }
  }

  return (
    best ?? {
      keywords: [],
      metricBias: {},
      stabilityShift: 2,
      relationShift: 2,
      kind: 'general',
    }
  );
}

/**
 * Exact date step parser respecting dateUnitHint (fixes B1: +7 days actually adds 7 days).
 */
export function advanceDateLabel(currentDate: string, hint: string, nextTurn: number): string {
  const dayMatch = hint.match(/\+?(\d+)\s*(?:日|days?)/i);
  const weekMatch = hint.match(/\+?(\d+)\s*(?:週|weeks?)/i);
  const monthMatch = hint.match(/\+?(\d+)\s*(?:ヶ月|か月|カ月|月|months?)/i);
  const solMatchHint = hint.match(/\+?(\d+)\s*sols?/i);

  const isoMatch = currentDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const d = new Date(`${currentDate}T00:00:00Z`);
    if (monthMatch) {
      d.setUTCMonth(d.getUTCMonth() + Number(monthMatch[1]));
    } else if (weekMatch) {
      d.setUTCDate(d.getUTCDate() + Number(weekMatch[1]) * 7);
    } else if (dayMatch) {
      d.setUTCDate(d.getUTCDate() + Number(dayMatch[1]));
    } else {
      d.setUTCDate(d.getUTCDate() + 7);
    }
    return d.toISOString().slice(0, 10);
  }

  const ymMatch = currentDate.match(/^(\d{4})年(\d{1,2})月$/);
  if (ymMatch) {
    const stepMonths = monthMatch ? Number(monthMatch[1]) : 1;
    const totalMonths = Number(ymMatch[1]) * 12 + (Number(ymMatch[2]) - 1) + stepMonths;
    const nextYear = Math.floor(totalMonths / 12);
    const nextMonth = (totalMonths % 12) + 1;
    return `${nextYear}年${nextMonth}月`;
  }

  const enMonthMatch = currentDate.match(/^([A-Za-z]{3})\s+(\d{4})$/);
  if (enMonthMatch) {
    const mIdx = EN_MONTHS.findIndex((m) => m.toLowerCase() === enMonthMatch[1].toLowerCase());
    if (mIdx !== -1) {
      const stepMonths = monthMatch ? Number(monthMatch[1]) : 1;
      const totalMonths = Number(enMonthMatch[2]) * 12 + mIdx + stepMonths;
      const nextYear = Math.floor(totalMonths / 12);
      const nextMonthName = EN_MONTHS[totalMonths % 12];
      return `${nextMonthName} ${nextYear}`;
    }
  }

  const solMatch = currentDate.match(/(.*?)Sol\s*(\d+)$/i);
  if (solMatch) {
    const stepSol = solMatchHint ? Number(solMatchHint[1]) : 12;
    return `${solMatch[1]}Sol ${Number(solMatch[2]) + stepSol}`;
  }

  const cycleMatch = currentDate.match(/^(.*?)(?:Cycle|サイクル)\s*(\d+)$/i);
  if (cycleMatch) {
    return `${cycleMatch[1]}Cycle ${Number(cycleMatch[2]) + 1}`;
  }

  return `${currentDate} · T${nextTurn}`;
}

function pickMetricDelta(
  metricId: string,
  polarity: string,
  arch: ActionArchetype,
  turn: number,
): number {
  const lowerId = metricId.toLowerCase();
  for (const [key, val] of Object.entries(arch.metricBias)) {
    if (lowerId.includes(key)) {
      return val;
    }
  }
  const wave = turn % 2 === 0 ? 3 : -1;
  if (arch.kind === 'diplomacy') return polarity === 'lower_better' ? -5 : 4;
  if (arch.kind === 'military') return polarity === 'lower_better' ? 7 : -3;
  if (arch.kind === 'economy') return polarity === 'lower_better' ? -3 : 6;
  return wave;
}

function matchRegionFromAction(world: WorldState, action: string) {
  const lower = action.toLowerCase();
  for (const r of world.regions) {
    const tokens = r.name.toLowerCase().split(/[・\-\s/&]+/).filter((t) => t.length >= 2);
    if (tokens.some((t) => lower.includes(t))) {
      return r;
    }
  }
  return null;
}

function matchFactionFromAction(world: WorldState, action: string) {
  const lower = action.toLowerCase();
  for (const f of world.factions) {
    const tokens = [f.shortName, ...f.name.split(/[・\-\s（()）]+/)]
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length >= 2);
    if (tokens.some((t) => lower.includes(t))) {
      return f;
    }
  }
  return null;
}

function matchCharacterFromAction(world: WorldState, action: string) {
  const lower = action.toLowerCase();
  for (const c of world.characters) {
    const tokens = c.name.toLowerCase().split(/[\s・（）()]+/).filter((t) => t.length >= 2);
    if (tokens.some((t) => lower.includes(t))) {
      return c;
    }
  }
  return null;
}

const STATE_ALIAS_MAP: Array<[RegExp, string]> = [
  [/CHN_NORTH|華北|北平|冀察|north\s*china/i, 'CHN_NORTH'],
  [/MNK|満州|新京|manchukuo/i, 'MNK'],
  [/YEN|延安|陝北|yan'?an/i, 'YEN'],
  [/CHN_CENTRAL|華中|南京|上海|central\s*china|nanjing/i, 'CHN_CENTRAL'],
  [/CHN_SOUTH|華南|広州|south\s*china/i, 'CHN_SOUTH'],
  [/CHN_WEST|西南|重慶|四川|western\s*china/i, 'CHN_WEST'],
  [/DEU_RHINE|ラインラント|rhineland/i, 'DEU_RHINE'],
  [/IDN_SUMATRA|スマトラ|パレンバン|sumatra|palembang/i, 'IDN_SUMATRA'],
];

function extractGeoStateTarget(action: string): string | null {
  const bracketed = action.match(/[（([\[]\s*([A-Z]{3}(?:_[A-Z]+)?)\s*[）)\]]/);
  if (bracketed) return bracketed[1];
  for (const [pattern, stateId] of STATE_ALIAS_MAP) {
    if (pattern.test(action)) return stateId;
  }
  return null;
}

function isInvasionCommand(action: string): boolean {
  return /(侵攻|進駐|制圧|占領|実効支配|突入|攻略|invade|occupy|seize|annex|advance\s+into|take\s+control)/i.test(
    action,
  );
}

function computeAnchorMutations(
  world: WorldState,
  playerAction: string,
  arch: ActionArchetype,
  nextTurn: number,
  cleanSummary: string,
  lang: Language,
): Pick<
  TurnDelta,
  | 'territoryTransfers'
  | 'domesticFactionUpdates'
  | 'sealaneUpdates'
  | 'stressUpdates'
  | 'newProject'
> {
  const territoryTransfers: NonNullable<TurnDelta['territoryTransfers']> = [];
  const domesticFactionUpdates: NonNullable<TurnDelta['domesticFactionUpdates']> = [];
  const sealaneUpdates: NonNullable<TurnDelta['sealaneUpdates']> = [];
  const stressUpdates: NonNullable<TurnDelta['stressUpdates']> = [];
  let newProject: TurnDelta['newProject'];

  const stateTarget = extractGeoStateTarget(playerAction);
  if (world.geoMap && stateTarget && isInvasionCommand(playerAction)) {
    territoryTransfers.push({
      stateId: stateTarget,
      newFactionId: world.geoMap.playerFactionId,
      controllerName:
        lang === 'ja' ? '大日本帝国（実効支配移行）' : 'Empire of Japan (Occupied)',
      statusNote: lang === 'ja' ? `T${nextTurn}: ${cleanSummary}` : `T${nextTurn}: ${cleanSummary}`,
    });
  }

  // Historical Rhineland event ripple on Turn 3 if still demilitarized
  if (
    world.presetId === 'storm-1936' &&
    nextTurn === 3 &&
    !world.stateOverrides?.DEU_RHINE &&
    !territoryTransfers.some((t) => t.stateId === 'DEU_RHINE')
  ) {
    territoryTransfers.push({
      stateId: 'DEU_RHINE',
      newFactionId: 'germany',
      controllerName: lang === 'ja' ? 'ドイツ国（ラインラント進駐）' : 'Germany (Remilitarized)',
      statusNote:
        lang === 'ja'
          ? '独軍がラインラント非武装地帯へ電撃進駐、英仏が激震'
          : 'German forces enter the Rhineland, shaking London and Paris',
    });
    stressUpdates.push({ id: 'rhineland_crisis', pressureDelta: -25 });
  }

  if (world.domesticFactions && world.domesticFactions.length > 0) {
    const isAgrarianOrCoupMitigation =
      /(農村|救済|皇道|転任|配置転換|二・二六|鎮静|rural|relief|coup|reassign)/i.test(playerAction);
    const isNavalOrFleet = /(艦隊|ドック|空母|海軍|護衛|パレンバン|fleet|dock|navy|naval|carrier)/i.test(
      playerAction,
    );
    const isManchuriaOrControl = /(満州|製鉄|統制|五カ年|鞍山|manchukuo|steel|industrial)/i.test(
      playerAction,
    );

    if (isAgrarianOrCoupMitigation) {
      domesticFactionUpdates.push({ id: 'kodo', loyaltyDelta: 22 });
      domesticFactionUpdates.push({ id: 'court', loyaltyDelta: 8 });
      stressUpdates.push({ id: 'kodo_coup', pressureDelta: -36 });
    } else if (arch.kind === 'diplomacy') {
      domesticFactionUpdates.push({ id: 'court', loyaltyDelta: 7 });
      domesticFactionUpdates.push({ id: 'kodo', loyaltyDelta: 4 });
      stressUpdates.push({ id: 'kodo_coup', pressureDelta: -10 });
    } else if (arch.kind === 'military') {
      domesticFactionUpdates.push({ id: 'fleet', loyaltyDelta: 10 });
      domesticFactionUpdates.push({ id: 'court', loyaltyDelta: -10 });
      if (stateTarget === 'CHN_NORTH') {
        stressUpdates.push({ id: 'north_china_friction', pressureDelta: 18 });
      }
    }

    if (isNavalOrFleet) {
      domesticFactionUpdates.push({ id: 'fleet', loyaltyDelta: 8 });
      domesticFactionUpdates.push({ id: 'air', loyaltyDelta: 6 });
    }
    if (isManchuriaOrControl) {
      domesticFactionUpdates.push({ id: 'tosei', loyaltyDelta: 9 });
    }
  }

  if (stateTarget === 'CHN_NORTH' && arch.kind === 'diplomacy') {
    stressUpdates.push({ id: 'north_china_friction', pressureDelta: -28 });
  }

  if (world.sealanes && world.sealanes.length > 0) {
    const tensionMetric = world.metrics.find((m) => m.id === 'tension');
    const projectedTension = (tensionMetric?.value ?? 60) + (arch.kind === 'military' ? 11 : -6);

    if (territoryTransfers.some((t) => t.stateId === 'IDN_SUMATRA') || projectedTension >= 86) {
      sealaneUpdates.push({
        id: 'pacific_scrap',
        active: false,
        statusDesc:
          lang === 'ja'
            ? '緊張激化に伴い米国西海岸からの石油・屑鉄船積み停止'
            : 'US West Coast crude and scrap shipments frozen amid escalation',
      });
    } else if (
      /(パレンバン|スマトラ|シーレーン|共同通商|palembang|sumatra|oil\s+lane|navigation\s+pact)/i.test(
        playerAction,
      ) &&
      arch.kind !== 'military'
    ) {
      sealaneUpdates.push({
        id: 'indies',
        active: true,
        statusDesc:
          lang === 'ja'
            ? '長期通商協定によりパレンバン原油航路の安全運航を確認'
            : 'Long-term trade accord guarantees smooth Palembang tanker transits',
      });
    }
  }

  if (/(ドック|工廠|新設|製鉄|増設|合成石油|dock|shipyard|steelworks|synthetic)/i.test(playerAction)) {
    const isSynthetic = /(合成石油|synthetic)/i.test(playerAction);
    newProject = {
      id: `proj-t${nextTurn}`,
      name: isSynthetic
        ? lang === 'ja'
          ? '石炭液化・人造石油プラント建設計画'
          : 'Coal Liquefaction Synthetic Fuel Plant'
        : lang === 'ja'
          ? '横須賀・呉 護衛艦艇ドック増設事業'
          : 'Yokosuka-Kure Escort Dockyard Expansion',
      category: isSynthetic ? 'energy' : 'dock',
      totalMonths: 10,
      benefit: isSynthetic
        ? lang === 'ja'
          ? '石油輸入依存の低減と戦略備蓄基盤強化'
          : 'Reduces crude import vulnerability'
        : lang === 'ja'
          ? '商船護衛艦・空母整備能力の恒常向上'
          : 'Expands convoy escort and carrier slipways',
    };
  }

  return {
    ...(territoryTransfers.length > 0 ? { territoryTransfers } : {}),
    ...(domesticFactionUpdates.length > 0 ? { domesticFactionUpdates } : {}),
    ...(sealaneUpdates.length > 0 ? { sealaneUpdates } : {}),
    ...(stressUpdates.length > 0 ? { stressUpdates } : {}),
    ...(newProject ? { newProject } : {}),
  };
}

/**
 * Local zero-API-key simulator driven by story beats, command validation, and causal alignment.
 */
export function generateDemoTurn(
  world: WorldState,
  playerAction: string,
  lang: Language,
): TurnDelta {
  const validation = validatePlayerCommand(playerAction, lang);
  if (!validation.valid) {
    return {
      rejected: true,
      rejectionReason: validation.reason,
      narrative: '',
      dateAdvance: world.date,
      metricDeltas: [],
      regionUpdates: [],
      factionUpdates: [],
      news: [],
      socialPosts: [],
      characterMessages: [],
      suggestedActions: world.suggestedActions,
    };
  }

  const nextTurn = world.turn + 1;
  const beatIdx = world.storyBeatIndex ?? Math.max(0, world.turn - 1);
  const currentBeat = getStoryBeat(world.presetId, beatIdx, lang);
  const nextBeat = getStoryBeat(world.presetId, beatIdx + 1, lang);

  const arch = detectArchetype(playerAction);
  const nextDate = advanceDateLabel(world.date, world.dateUnitHint, nextTurn);
  const cleanSummary = summarizeActionForQuote(playerAction, lang, 26);

  const mentionedRegion = matchRegionFromAction(world, playerAction);
  const beatRegion = currentBeat
    ? world.regions.find((r) => r.id === currentBeat.focusRegionId)
    : null;
  const targetRegion =
    mentionedRegion ?? beatRegion ?? world.regions[nextTurn % world.regions.length];

  const mentionedFaction = matchFactionFromAction(world, playerAction);
  const beatFaction = currentBeat
    ? world.factions.find((f) => f.id === currentBeat.focusFactionId)
    : null;
  const targetFaction =
    mentionedFaction ?? beatFaction ?? world.factions[(nextTurn + 1) % world.factions.length];

  const mentionedNpc = matchCharacterFromAction(world, playerAction);
  const beatNpc = currentBeat
    ? world.characters.find((c) => c.id === currentBeat.leadCharacterId)
    : null;
  const leadNpc = mentionedNpc ?? beatNpc ?? world.characters[nextTurn % world.characters.length];
  const secondaryNpc =
    world.characters.find((c) => c.id !== leadNpc.id) ?? leadNpc;

  const metricDeltas = world.metrics.map((m) => ({
    id: m.id,
    delta: pickMetricDelta(m.id, m.polarity, arch, nextTurn),
    reason: cleanSummary,
  }));

  const isJa = lang === 'ja';
  const hookLine = currentBeat?.eventHook ?? '';

  const narrativeByKind: Record<ActionArchetype['kind'], string> = isJa
    ? {
        diplomacy: `「${cleanSummary}」の指令が発令され、${targetRegion.name}を巡る外交ラインが即座に動き出した。${targetFaction.name}は条件の精査に入っており、現地では偶発衝突の回避に向けた暫定ルールが共有され始めている。\n\n${hookLine ? `折しも${hookLine}` : ''}次の局面で履行保証をどこまで引き出せるかが、合意定着の鍵となる。`,
        military: `「${cleanSummary}」により、${targetRegion.name}の警戒・配備レベルが一段引き上げられた。前方態勢は締まったものの、${targetFaction.name}は対抗姿勢を強めており、周辺ルートの緊張が明確に上昇している。\n\n${hookLine ? `${hookLine} ` : ''}軍事抑止の優位を外交上の着地点へ繋げられるか、迅速な制御が求められる。`,
        economy: `「${cleanSummary}」に基づく重点配分と実務支援が${targetRegion.name}で発効した。物流・供給ボトルネックの緩和が指標にも表れ始めた一方、${targetFaction.name}との負担割合や権益調整が次の交渉課題として浮上している。\n\n${hookLine ? `${hookLine} ` : ''}現場の回復ペースを維持しつつ、政治的摩擦を抑え込む手が問われる。`,
        covert: `極秘措置「${cleanSummary}」に基づき、${targetRegion.name}の監査・情報ラインが稼働した。${targetFaction.name}内部の動きや裏ルートの実態が可視化された一方、相手方にも探知の兆候があり、情報の切り出し方には慎重な見極めが要る。\n\n${hookLine}`,
        general: `指令「${cleanSummary}」が執行され、${targetRegion.name}を中心に新たな局面へ移行した。${targetFaction.name}が対応を協議する中、地域の安定度と主要指標に確かな変化が刻まれている。\n\n${hookLine}`,
      }
    : {
        diplomacy: `Following "${cleanSummary}", diplomatic channels centered on ${targetRegion.name} moved into active negotiation. ${targetFaction.name} is reviewing terms while operational deconfliction protocols take hold.\n\n${hookLine} Locking in verification guarantees next turn will determine whether the thaw endures.`,
        military: `Executing "${cleanSummary}" escalated forward posture across ${targetRegion.name}. Operational readiness tightened, yet ${targetFaction.name} responded with matching patrols, raising friction across nearby corridors.\n\n${hookLine} Converting deterrence into a controlled off-ramp is now critical.`,
        economy: `Targeted allocations under "${cleanSummary}" went live in ${targetRegion.name}. Bottlenecks began easing across core infrastructure, while ${targetFaction.name} presses for clearer burden-sharing terms.\n\n${hookLine} Sustaining operational recovery while managing political pushback defines the next step.`,
        covert: `Quiet intelligence measures under "${cleanSummary}" illuminated irregular activity around ${targetRegion.name}. ${targetFaction.name} appears alert to probing, making selective use of your findings crucial.\n\n${hookLine}`,
        general: `Your directive ("${cleanSummary}") reshaped developments in ${targetRegion.name}. ${targetFaction.name} is recalibrating its posture as measurable shifts ripple across key indicators.\n\n${hookLine}`,
      };

  const newsHeadline =
    mentionedRegion || !currentBeat
      ? isJa
        ? {
            diplomacy: `${targetRegion.name}を巡り対話枠組みが前進、${targetFaction.shortName}が協議入り`,
            military: `${targetRegion.name}周辺で警備・展開態勢を強化、${targetFaction.shortName}が警戒`,
            economy: `${targetRegion.name}向け重点支援・整備策が発動、現場指標に回復の兆し`,
            covert: `${targetRegion.name}の監査・情報ラインで異例の動き、関係各局が精査`,
            general: `${targetRegion.name}で新局面、統括指令を受け関係勢力が対応協議`,
          }[arch.kind]
        : {
            diplomacy: `Talks advance over ${targetRegion.name} as ${targetFaction.shortName} engages`,
            military: `Security posture rises near ${targetRegion.name}; ${targetFaction.shortName} reacts`,
            economy: `Relief and logistics surge deployed to ${targetRegion.name}`,
            covert: `Audit and telemetry shifts flagged around ${targetRegion.name}`,
            general: `${targetRegion.name} enters new phase after latest executive order`,
          }[arch.kind]
      : currentBeat.newsHeadlineByKind[arch.kind];

  const newsSummary = isJa
    ? `${targetRegion.name}における最新措置（${cleanSummary}）を受け、${targetFaction.name}の動向と現場安定度に変化が生じた。関係筋は次の数ターンが目標達成のヤマ場になると見ている。`
    : `Following new action in ${targetRegion.name} (${cleanSummary}), ${targetFaction.name} adjusted its posture as regional stability shifted ahead of the upcoming turn deadline.`;

  const socialPosts: TurnDelta['socialPosts'] = isJa
    ? [
        {
          author: `${targetRegion.name}・現地デスク`,
          handle: `@wire_${targetRegion.id}`,
          role: '現地記者',
          content: `${targetRegion.name}で「${cleanSummary}」の実務動き出しを確認。${targetFaction.shortName}側の反応が落ち着くか、今夜が山。`,
          sentiment: arch.kind === 'military' ? 'alarmed' : 'neutral',
          likes: 184 + nextTurn * 21,
          reposts: 62 + nextTurn * 7,
          tags: [targetRegion.name.split('・')[0], '現地発'],
        },
        {
          author: '政策・市場ウォッチャー',
          handle: '@policy_desk',
          role: '市民アナリスト',
          content:
            arch.kind === 'economy' || arch.kind === 'diplomacy'
              ? `${cleanSummary}は筋が通っている。あとは${targetFaction.shortName}が約束を履行するかどうかだけだ。`
              : `${targetRegion.name}での強硬姿勢はリスクも大きい。一般市民や物流への巻き添えを最小限にしてほしい。`,
          sentiment: arch.kind === 'economy' || arch.kind === 'diplomacy' ? 'support' : 'critical',
          likes: 276 + nextTurn * 24,
          reposts: 88 + nextTurn * 9,
          tags: ['世論', targetFaction.shortName],
        },
      ]
    : [
        {
          author: `${targetRegion.name} Desk`,
          handle: `@wire_${targetRegion.id}`,
          role: 'Field Correspondent',
          content: `Confirmed operational rollout around ${targetRegion.name} ("${cleanSummary}"). Watching how ${targetFaction.shortName} responds over the next hours.`,
          sentiment: arch.kind === 'military' ? 'alarmed' : 'neutral',
          likes: 158 + nextTurn * 18,
          reposts: 51 + nextTurn * 6,
          tags: [targetRegion.id, 'live'],
        },
        {
          author: 'Civic Ledger',
          handle: '@policy_desk',
          role: 'Policy Analyst',
          content:
            arch.kind === 'economy' || arch.kind === 'diplomacy'
              ? `Measured steps on ${cleanSummary} relieve immediate pressure—execution discipline matters next.`
              : `Escalation around ${targetRegion.name} carries real civic costs. Leadership needs a clear off-ramp.`,
          sentiment: arch.kind === 'economy' || arch.kind === 'diplomacy' ? 'support' : 'critical',
          likes: 245 + nextTurn * 20,
          reposts: 79 + nextTurn * 8,
          tags: ['analysis', targetFaction.shortName],
        },
      ];

  const charMsgText = isJa
    ? `${targetRegion.name}の現場報告です。「${cleanSummary}」への${targetFaction.shortName}の反応を踏まえ、次ターンに向けて${secondaryNpc.name}とも連携ルートを詰めています。次の一手をご指示ください。`
    : `Field update from ${targetRegion.name}: ${targetFaction.shortName} has registered "${cleanSummary}". I am coordinating follow-up options with ${secondaryNpc.name} ahead of the next cycle.`;

  const suggestedActions = nextBeat
    ? nextBeat.suggestedActions
    : isJa
      ? [
          `${targetFaction.shortName}の代表者と${targetRegion.name}の共同運用細則を詰める`,
          `残る不安定拠点の供給・インフラ網を補強し、目標達成を前倒しする`,
          `${secondaryNpc.name}へ裏付け調査を命じ、次手の障害を取り除く`,
        ]
      : [
          `Negotiate operational specifics with ${targetFaction.shortName} over ${targetRegion.name}`,
          `Reinforce logistics across remaining low-stability sectors to hit mission targets`,
          `Task ${secondaryNpc.name} with verifying rival compliance before the next deadline`,
        ];

  const anchorMutations = computeAnchorMutations(
    world,
    playerAction,
    arch,
    nextTurn,
    cleanSummary,
    lang,
  );

  return {
    narrative: narrativeByKind[arch.kind],
    dateAdvance: nextDate,
    metricDeltas,
    regionUpdates: [
      {
        id: targetRegion.id,
        stabilityDelta: arch.stabilityShift,
        statusNote: isJa
          ? `T${nextTurn}: ${cleanSummary}`
          : `T${nextTurn}: ${cleanSummary}`,
      },
    ],
    factionUpdates: [
      {
        id: targetFaction.id,
        relationDelta: arch.relationShift,
        stanceNote: isJa
          ? `${cleanSummary}に対する次手を見極め中`
          : `Assessing response to ${cleanSummary}`,
      },
    ],
    news: [
      {
        headline: newsHeadline,
        summary: newsSummary,
        outlet: world.pressName,
        severity: arch.kind === 'military' ? 'breaking' : 'major',
      },
    ],
    socialPosts,
    characterMessages: [
      {
        characterId: leadNpc.id,
        text: charMsgText,
        trustDelta: arch.kind === 'diplomacy' || arch.kind === 'economy' ? 3 : -1,
      },
    ],
    suggestedActions,
    ...anchorMutations,
  };
}

/**
 * In-character NPC direct-message reply without breaking the fourth wall (no "metric balance" jargon).
 */
export function generateDemoNpcReply(
  world: WorldState,
  character: Character,
  playerMessage: string,
  lang: Language,
): NpcReplyDelta {
  const faction = world.factions.find((f) => f.id === character.factionId);
  const topNews = world.news[0]?.headline ?? world.subtitle;
  const cleanMsg = summarizeActionForQuote(playerMessage, lang, 24);
  const arch = detectArchetype(playerMessage);
  const warmTone = character.trust >= 25;
  const waryTone = character.trust < 0;

  if (lang === 'ja') {
    const opener = warmTone
      ? `了解しました。`
      : waryTone
        ? `率直に申し上げますが、条件次第です。`
        : `受け止めました。`;
    const bodyByKind: Record<ActionKind, string> = {
      diplomacy: `「${cleanMsg}」の筋書きであれば、${faction ? faction.shortName : '関係筋'}の窓口へ非公式に打診できます。先ほどの報道（${topNews.slice(0, 26)}…）で周囲も神経質になっている今こそ、現実的な着地点を提示する好機です。`,
      military: `「${cleanMsg}」の態勢移行は現場指揮官へ共有します。ただし強硬策は${faction ? faction.shortName : '相手側'}の反発を招きやすいため、退き際と連絡線だけは手元に残しておきます。`,
      economy: `「${cleanMsg}」に必要な実務手当と輸送枠の試算を直ちに進めます。現場が動けるうちに裏付けを整え、${world.date}の節目までに形にしましょう。`,
      covert: `ご指示の調査案件（${cleanMsg}）は暗号化ラインで少数精鋭に回します。表に出る前の一次裏付けが取れ次第、すぐこの回線へ報告します。`,
      general: `「${cleanMsg}」については${faction ? faction.shortName : '当方'}の担当部署で直ちに検討に入ります。最新の情勢変化も織り込み、次の決断材料を揃えておきます。`,
    };
    return {
      reply: `${opener}${bodyByKind[arch.kind]}`,
      trustDelta: waryTone && arch.kind === 'military' ? -2 : 3,
    };
  }

  const opener = warmTone
    ? 'Understood.'
    : waryTone
      ? 'I will speak plainly—this depends on concrete guarantees.'
      : 'Message received.';
  return {
    reply: `${opener} Regarding "${cleanMsg}", I am briefing ${faction ? faction.shortName : 'our desk'} immediately. Given the latest developments ("${topNews.slice(0, 30)}..."), we will prepare actionable options before ${world.date} closes.`,
    trustDelta: waryTone && arch.kind === 'military' ? -2 : 3,
  };
}
