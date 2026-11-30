import type { WorldPackV1, WorldState } from '../types/world';

export function cloneWorldState(world: WorldState): WorldState {
  return JSON.parse(JSON.stringify(world)) as WorldState;
}

export function exportWorldPack(world: WorldState): WorldPackV1 {
  return {
    format: 'chronicle-world-pack',
    version: 1,
    exportedAt: new Date().toISOString(),
    world: cloneWorldState(world),
  };
}

export function serializeWorldPack(world: WorldState): string {
  return JSON.stringify(exportWorldPack(world), null, 2);
}

/**
 * Validate and import a JSON string representing either a WorldPackV1 or raw WorldState.
 */
export function importWorldPack(rawJson: string): WorldState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON syntax in World Pack file');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('World Pack must be a JSON object');
  }

  const record = parsed as Record<string, unknown>;
  let candidate: unknown = parsed;

  if (record.format === 'chronicle-world-pack') {
    if (record.version !== 1) {
      throw new Error(`Unsupported World Pack version: ${String(record.version)}`);
    }
    candidate = record.world;
  }

  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    throw new Error('World Pack is missing "world" object');
  }

  const w = candidate as Record<string, unknown>;
  const requiredStrings = ['title', 'date', 'premise', 'playerRole'];
  for (const key of requiredStrings) {
    if (typeof w[key] !== 'string' || !(w[key] as string).trim()) {
      throw new Error(`World Pack missing required field: "${key}"`);
    }
  }

  if (!Array.isArray(w.metrics) || w.metrics.length === 0) {
    throw new Error('World Pack must include at least one metric');
  }
  if (!Array.isArray(w.regions) || w.regions.length === 0) {
    throw new Error('World Pack must include at least one region');
  }
  if (!Array.isArray(w.factions) || w.factions.length === 0) {
    throw new Error('World Pack must include at least one faction');
  }

  const world = cloneWorldState(w as unknown as WorldState);
  return {
    ...world,
    id: `world-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: Date.now(),
    worldLanguage: world.worldLanguage ?? 'ja',
    storyBeatIndex: world.storyBeatIndex ?? 0,
    snapshots: Array.isArray(world.snapshots) ? world.snapshots : [],
    characters: Array.isArray(world.characters) ? world.characters : [],
    news: Array.isArray(world.news) ? world.news : [],
    socialPosts: Array.isArray(world.socialPosts) ? world.socialPosts : [],
    timeline: Array.isArray(world.timeline) ? world.timeline : [],
    suggestedActions: Array.isArray(world.suggestedActions) ? world.suggestedActions : [],
    pressName: world.pressName || 'World Chronicle',
    pulseName: world.pulseName || 'PulseWire',
    mapSubtitle: world.mapSubtitle || 'Strategic Sector Map',
    dateUnitHint: world.dateUnitHint || '+1 cycle per turn',
  };
}
