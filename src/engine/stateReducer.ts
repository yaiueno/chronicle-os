import type {
  DispatchMessage,
  NewsArticle,
  ObjectiveCondition,
  SocialPost,
  TimelineEntry,
  TurnDelta,
  WorldObjective,
  WorldState,
} from '../types/world';

const MAX_SNAPSHOTS = 20;
const MAX_METRIC_HISTORY = 24;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function makeSnapshot(world: WorldState, summary: string): {
  turn: number;
  date: string;
  summary: string;
  stateJson: string;
} {
  const stripped: WorldState = {
    ...world,
    snapshots: [],
  };
  return {
    turn: world.turn,
    date: world.date,
    summary,
    stateJson: JSON.stringify(stripped),
  };
}

export function isConditionMet(world: WorldState, cond: ObjectiveCondition): boolean {
  const metric = world.metrics.find((m) => m.id === cond.metricId);
  if (!metric) return false;
  return cond.op === '<=' ? metric.value <= cond.target : metric.value >= cond.target;
}

/**
 * Evaluate scenario win/loss objective conditions after a turn updates metrics.
 */
export function evaluateObjective(world: WorldState): WorldObjective | undefined {
  if (!world.objective) return undefined;
  const obj = world.objective;
  const ja = (world.worldLanguage ?? 'ja') === 'ja';

  const lostByMetric = obj.loseConditions.some((c) => isConditionMet(world, c));
  if (lostByMetric) {
    return {
      ...obj,
      status: 'defeat',
      outcomeSummary: ja
        ? '危機指標が限界値を超過し、想定した統治・抑止ラインを維持できませんでした。ロールバックまたは再挑戦が可能です。'
        : 'Critical thresholds were breached before stability could hold. Roll back a turn or launch a fresh scenario.',
    };
  }

  const wonAll =
    obj.winConditions.length > 0 && obj.winConditions.every((c) => isConditionMet(world, c));
  if (wonAll) {
    return {
      ...obj,
      status: 'victory',
      outcomeSummary: ja
        ? `Turn ${world.turn} で目標条件をすべて達成しました。このまま継続プレイして長期展開を試すこともできます。`
        : `All mission targets cleared at Turn ${world.turn}. You may continue playing freely or export this World Pack.`,
    };
  }

  if (world.turn >= obj.deadlineTurn && obj.status === 'active') {
    return {
      ...obj,
      status: 'defeat',
      outcomeSummary: ja
        ? `期限（Turn ${obj.deadlineTurn}）までに全目標を達成できませんでした。過去ターンから分岐をやり直せます。`
        : `Deadline (Turn ${obj.deadlineTurn}) elapsed without meeting every target. Restore an earlier turn to branch.`,
    };
  }

  return obj;
}

/**
 * Apply a TurnDelta immutably to WorldState, recording a rollback snapshot first.
 */
export function applyTurnDelta(
  world: WorldState,
  playerAction: string,
  delta: TurnDelta,
): WorldState {
  if (delta.rejected) {
    return world;
  }

  const nextTurn = world.turn + 1;
  const nextDate = delta.dateAdvance || world.date;

  const preTurnSnapshot = makeSnapshot(
    world,
    world.timeline[0]?.action || world.subtitle,
  );
  const nextSnapshots = [...world.snapshots, preTurnSnapshot].slice(-MAX_SNAPSHOTS);

  const metricChanges: TimelineEntry['metricChanges'] = [];
  const metricDeltaMap = new Map(delta.metricDeltas.map((m) => [m.id, m]));

  const nextMetrics = world.metrics.map((metric) => {
    const md = metricDeltaMap.get(metric.id);
    const rawDelta = md ? md.delta : 0;
    const nextValue = Number(clamp(metric.value + rawDelta, metric.min, metric.max).toFixed(1));
    const actualDelta = Number((nextValue - metric.value).toFixed(1));
    if (actualDelta !== 0) {
      metricChanges.push({
        id: metric.id,
        name: metric.name,
        delta: actualDelta,
      });
    }
    return {
      ...metric,
      previousValue: metric.value,
      value: nextValue,
      history: [...metric.history, nextValue].slice(-MAX_METRIC_HISTORY),
    };
  });

  const factionIds = new Set(world.factions.map((f) => f.id));
  const regionMap = new Map(delta.regionUpdates.map((r) => [r.id, r]));
  const nextRegions = world.regions.map((region) => {
    const upd = regionMap.get(region.id);
    if (!upd) return region;
    const nextController =
      upd.controllerId && factionIds.has(upd.controllerId)
        ? upd.controllerId
        : region.controllerId;
    const nextStability =
      upd.stabilityDelta !== undefined
        ? Math.round(clamp(region.stability + upd.stabilityDelta, 0, 100))
        : region.stability;
    return {
      ...region,
      controllerId: nextController,
      stability: nextStability,
      statusNote: upd.statusNote || region.statusNote,
      updatedTurn: nextTurn,
    };
  });

  const factionMap = new Map(delta.factionUpdates.map((f) => [f.id, f]));
  const nextFactions = world.factions.map((faction) => {
    const upd = factionMap.get(faction.id);
    if (!upd) return faction;
    return {
      ...faction,
      relation:
        upd.relationDelta !== undefined
          ? Math.round(clamp(faction.relation + upd.relationDelta, -100, 100))
          : faction.relation,
      power:
        upd.powerDelta !== undefined
          ? Math.round(clamp(faction.power + upd.powerDelta, 0, 100))
          : faction.power,
      stanceNote: upd.stanceNote || faction.stanceNote,
    };
  });

  const charMsgMap = new Map<string, Array<{ text: string; trustDelta: number }>>();
  for (const cm of delta.characterMessages) {
    const list = charMsgMap.get(cm.characterId) ?? [];
    list.push({ text: cm.text, trustDelta: cm.trustDelta ?? 0 });
    charMsgMap.set(cm.characterId, list);
  }

  const nextCharacters = world.characters.map((char, idx) => {
    const incoming = charMsgMap.get(char.id);
    if (!incoming || incoming.length === 0) return char;
    const totalTrustDelta = incoming.reduce((acc, item) => acc + item.trustDelta, 0);
    const addedMsgs: DispatchMessage[] = incoming.map((item, msgIdx) => ({
      id: `msg-t${nextTurn}-${idx}-${msgIdx}-${Date.now()}`,
      sender: 'npc',
      text: item.text,
      turn: nextTurn,
      date: nextDate,
    }));
    return {
      ...char,
      trust: Math.round(clamp(char.trust + totalTrustDelta, -100, 100)),
      unread: char.unread + addedMsgs.length,
      messages: [...char.messages, ...addedMsgs],
    };
  });

  const addedNews: NewsArticle[] = delta.news.map((item, idx) => ({
    id: `news-t${nextTurn}-${idx}-${Date.now()}`,
    turn: nextTurn,
    date: nextDate,
    headline: item.headline,
    summary: item.summary,
    outlet: item.outlet,
    severity: item.severity,
  }));

  const addedPosts: SocialPost[] = delta.socialPosts.map((item, idx) => ({
    id: `post-t${nextTurn}-${idx}-${Date.now()}`,
    turn: nextTurn,
    date: nextDate,
    author: item.author,
    handle: item.handle,
    role: item.role,
    content: item.content,
    sentiment: item.sentiment,
    likes: item.likes,
    reposts: item.reposts,
    tags: item.tags,
  }));

  const newTimelineEntry: TimelineEntry = {
    id: `turn-${nextTurn}-${Date.now()}`,
    turn: nextTurn,
    date: nextDate,
    action: playerAction,
    narrative: delta.narrative,
    metricChanges,
  };

  const nextStateOverrides = { ...(world.stateOverrides ?? {}) };
  if (delta.territoryTransfers) {
    for (const tr of delta.territoryTransfers) {
      nextStateOverrides[tr.stateId] = {
        factionId: tr.newFactionId,
        controllerName: tr.controllerName,
        statusNote: tr.statusNote,
        updatedTurn: nextTurn,
      };
    }
  }
  if (
    world.presetId === 'storm-1936' &&
    nextTurn === 3 &&
    !nextStateOverrides.DEU_RHINE
  ) {
    const ja = (world.worldLanguage ?? 'ja') === 'ja';
    nextStateOverrides.DEU_RHINE = {
      factionId: 'germany',
      controllerName: ja ? 'ドイツ国（ラインラント進駐）' : 'Germany (Remilitarized)',
      statusNote: ja
        ? '独軍がラインラント非武装地帯へ電撃進駐、英仏が激震'
        : 'German forces enter the Rhineland, shaking London and Paris',
      updatedTurn: nextTurn,
    };
  }

  const nextDomesticFactions = world.domesticFactions
    ? world.domesticFactions.map((df) => {
        const upd = delta.domesticFactionUpdates?.find((u) => u.id === df.id);
        if (!upd) return df;
        const loyalty = Math.round(clamp(df.loyalty + upd.loyaltyDelta, 0, 100));
        const coupRisk: typeof df.coupRisk =
          loyalty <= 35 ? 'critical' : loyalty <= 50 ? 'warning' : 'none';
        return {
          ...df,
          loyalty,
          coupRisk,
          stance: upd.stance || df.stance,
        };
      })
    : undefined;

  const nextSealanes = world.sealanes
    ? world.sealanes.map((sl) => {
        const upd = delta.sealaneUpdates?.find((u) => u.id === sl.id);
        if (!upd) return sl;
        return {
          ...sl,
          active: upd.active,
          statusDesc: upd.statusDesc || sl.statusDesc,
        };
      })
    : undefined;

  const projectCompletionNews: NewsArticle[] = [];
  let nextProjects = world.nationalProjects
    ? world.nationalProjects.map((proj) => {
        if (proj.status === 'completed') return proj;
        const rem = Math.max(0, proj.monthsRemaining - 1);
        const completed = rem === 0;
        if (completed) {
          projectCompletionNews.push({
            id: `news-proj-${proj.id}-t${nextTurn}`,
            turn: nextTurn,
            date: nextDate,
            headline:
              (world.worldLanguage ?? 'ja') === 'ja'
                ? `${proj.name} が竣工・稼働開始`
                : `${proj.name} Completed & Operational`,
            summary: proj.benefit,
            outlet: world.pressName,
            severity: 'major',
          });
        }
        return {
          ...proj,
          monthsRemaining: rem,
          status: completed ? ('completed' as const) : ('in_progress' as const),
        };
      })
    : undefined;

  if (delta.newProject) {
    const existing = nextProjects ?? [];
    if (!existing.some((p) => p.id === delta.newProject!.id)) {
      nextProjects = [
        ...existing,
        {
          id: delta.newProject.id,
          name: delta.newProject.name,
          category: delta.newProject.category,
          monthsRemaining: delta.newProject.totalMonths,
          totalMonths: delta.newProject.totalMonths,
          status: 'in_progress',
          benefit: delta.newProject.benefit,
        },
      ];
    }
  }

  const nextStresses = world.stressAnchors
    ? world.stressAnchors.map((st) => {
        const upd = delta.stressUpdates?.find((u) => u.id === st.id);
        if (!upd) return st;
        const pressure = Math.round(clamp(st.pressure + upd.pressureDelta, 0, 100));
        const status: typeof st.status =
          pressure <= 35
            ? 'resolved'
            : pressure >= st.threshold
              ? 'critical'
              : pressure >= st.threshold - 15
                ? 'accumulating'
                : 'dormant';
        return { ...st, pressure, status };
      })
    : undefined;

  const nextWorld: WorldState = {
    ...world,
    turn: nextTurn,
    date: nextDate,
    updatedAt: Date.now(),
    storyBeatIndex: (world.storyBeatIndex ?? 0) + 1,
    metrics: nextMetrics,
    regions: nextRegions,
    factions: nextFactions,
    characters: nextCharacters,
    stateOverrides: Object.keys(nextStateOverrides).length > 0 ? nextStateOverrides : world.stateOverrides,
    domesticFactions: nextDomesticFactions,
    sealanes: nextSealanes,
    nationalProjects: nextProjects,
    stressAnchors: nextStresses,
    news: [...addedNews, ...projectCompletionNews, ...world.news].slice(0, 80),
    socialPosts: [...addedPosts, ...world.socialPosts].slice(0, 120),
    timeline: [newTimelineEntry, ...world.timeline].slice(0, 80),
    suggestedActions:
      delta.suggestedActions.length > 0 ? delta.suggestedActions : world.suggestedActions,
    snapshots: nextSnapshots,
  };

  return {
    ...nextWorld,
    objective: evaluateObjective(nextWorld),
  };
}

/**
 * Append a player DM and NPC reply to a character thread.
 */
export function applyCharacterDialogue(
  world: WorldState,
  characterId: string,
  playerText: string,
  npcReply: string,
  trustDelta: number,
): WorldState {
  const now = Date.now();
  return {
    ...world,
    updatedAt: now,
    characters: world.characters.map((char) => {
      if (char.id !== characterId) return char;
      const playerMsg: DispatchMessage = {
        id: `dm-p-${now}`,
        sender: 'player',
        text: playerText,
        turn: world.turn,
        date: world.date,
      };
      const npcMsg: DispatchMessage = {
        id: `dm-n-${now + 1}`,
        sender: 'npc',
        text: npcReply,
        turn: world.turn,
        date: world.date,
      };
      return {
        ...char,
        trust: Math.round(clamp(char.trust + trustDelta, -100, 100)),
        unread: 0,
        messages: [...char.messages, playerMsg, npcMsg],
      };
    }),
  };
}

export function markCharacterRead(world: WorldState, characterId: string): WorldState {
  return {
    ...world,
    characters: world.characters.map((c) =>
      c.id === characterId ? { ...c, unread: 0 } : c,
    ),
  };
}

/**
 * Restore the WorldState from a saved snapshot at targetTurn, preserving older snapshots only.
 */
export function rollbackToTurn(world: WorldState, targetTurn: number): WorldState {
  const idx = world.snapshots.findIndex((s) => s.turn === targetTurn);
  if (idx === -1) {
    throw new Error(`Snapshot for turn ${targetTurn} not found`);
  }
  const snap = world.snapshots[idx];
  const parsed = JSON.parse(snap.stateJson) as WorldState;
  return {
    ...parsed,
    updatedAt: Date.now(),
    snapshots: world.snapshots.slice(0, idx),
  };
}
