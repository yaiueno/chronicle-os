import type { NpcReplyDelta, SocialSentiment, TurnDelta } from '../types/world';

/**
 * Extract the outermost valid JSON object string from messy LLM output
 * (handles markdown fences, leading prose, trailing commas, and smart quotes).
 */
export function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('Empty response from model');
  }

  // Prefer fenced ```json ... ``` or ``` ... ``` block when present
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf('{');
  if (firstBrace === -1) {
    throw new Error('No JSON object found in model output');
  }

  let depth = 0;
  let inString = false;
  let escaped = false;
  let endBrace = -1;

  for (let i = firstBrace; i < candidate.length; i++) {
    const ch = candidate[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      if (inString) escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          endBrace = i;
          break;
        }
      }
    }
  }

  if (endBrace === -1) {
    throw new Error('Unterminated JSON object in model output');
  }

  return candidate.slice(firstBrace, endBrace + 1);
}

/**
 * Parse JSON string with light repair for trailing commas before } or ].
 */
export function parseSafeJsonObject(raw: string): Record<string, unknown> {
  const jsonSlice = extractJsonString(raw);
  try {
    const parsed: unknown = JSON.parse(jsonSlice);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    throw new Error('Parsed JSON is not an object');
  } catch {
    const repaired = jsonSlice
      .replace(/,\s*([}\]])/g, '$1')
      .replace(/[\u201C\u201D]/g, '"');
    const parsed: unknown = JSON.parse(repaired);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    throw new Error('Parsed JSON is not an object');
  }
}

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v.trim() : fallback;
}

function asNumber(v: unknown, fallback = 0): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function normalizeSeverity(v: unknown): 'breaking' | 'major' | 'minor' {
  if (v === 'breaking' || v === 'major' || v === 'minor') return v;
  return 'major';
}

function normalizeSentiment(v: unknown): SocialSentiment {
  if (v === 'support' || v === 'critical' || v === 'neutral' || v === 'alarmed') {
    return v;
  }
  return 'neutral';
}

/**
 * Parse and normalize a TurnDelta from raw LLM JSON text.
 */
export function parseTurnDelta(raw: string, fallbackDate = 'Next Cycle'): TurnDelta {
  const obj = parseSafeJsonObject(raw);
  const narrative = asString(obj.narrative);
  if (!narrative) {
    throw new Error('TurnDelta is missing required "narrative" text');
  }

  const dateAdvance = asString(obj.dateAdvance, fallbackDate);

  const metricDeltas = asArray(obj.metricDeltas)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = asString(r.id);
      if (!id) return null;
      return {
        id,
        delta: asNumber(r.delta, 0),
        reason: asString(r.reason, ''),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const regionUpdates = asArray(obj.regionUpdates)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = asString(r.id);
      if (!id) return null;
      const out: TurnDelta['regionUpdates'][number] = { id };
      if (r.stabilityDelta !== undefined) {
        out.stabilityDelta = asNumber(r.stabilityDelta, 0);
      }
      const controllerId = asString(r.controllerId);
      if (controllerId) out.controllerId = controllerId;
      const statusNote = asString(r.statusNote);
      if (statusNote) out.statusNote = statusNote;
      return out;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const factionUpdates = asArray(obj.factionUpdates)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = asString(r.id);
      if (!id) return null;
      const out: TurnDelta['factionUpdates'][number] = { id };
      if (r.relationDelta !== undefined) {
        out.relationDelta = asNumber(r.relationDelta, 0);
      }
      if (r.powerDelta !== undefined) {
        out.powerDelta = asNumber(r.powerDelta, 0);
      }
      const stanceNote = asString(r.stanceNote);
      if (stanceNote) out.stanceNote = stanceNote;
      return out;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const news = asArray(obj.news)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const headline = asString(r.headline);
      if (!headline) return null;
      return {
        headline,
        summary: asString(r.summary, headline),
        outlet: asString(r.outlet, 'Wire Desk'),
        severity: normalizeSeverity(r.severity),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const socialPosts = asArray(obj.socialPosts)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const content = asString(r.content);
      if (!content) return null;
      const author = asString(r.author, 'Citizen Observer');
      const handleRaw = asString(r.handle, '@observer');
      return {
        author,
        handle: handleRaw.startsWith('@') ? handleRaw : `@${handleRaw}`,
        role: asString(r.role, 'Observer'),
        content,
        sentiment: normalizeSentiment(r.sentiment),
        likes: Math.max(0, Math.round(asNumber(r.likes, 42))),
        reposts: Math.max(0, Math.round(asNumber(r.reposts, 11))),
        tags: asArray(r.tags)
          .map((t) => asString(t))
          .filter(Boolean)
          .slice(0, 4),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const characterMessages = asArray(obj.characterMessages)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const characterId = asString(r.characterId);
      const text = asString(r.text);
      if (!characterId || !text) return null;
      return {
        characterId,
        text,
        trustDelta: r.trustDelta !== undefined ? asNumber(r.trustDelta, 0) : 0,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const suggestedActions = asArray(obj.suggestedActions)
    .map((item) => asString(item))
    .filter(Boolean)
    .slice(0, 4);

  const territoryTransfers = asArray(obj.territoryTransfers)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const stateId = asString(r.stateId);
      const newFactionId = asString(r.newFactionId);
      if (!stateId || !newFactionId) return null;
      return {
        stateId,
        newFactionId,
        controllerName: asString(r.controllerName) || undefined,
        statusNote: asString(r.statusNote) || undefined,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const domesticFactionUpdates = asArray(obj.domesticFactionUpdates)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = asString(r.id);
      if (!id) return null;
      return {
        id,
        loyaltyDelta: asNumber(r.loyaltyDelta, 0),
        stance: asString(r.stance) || undefined,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const sealaneUpdates = asArray(obj.sealaneUpdates)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = asString(r.id);
      if (!id || typeof r.active !== 'boolean') return null;
      return {
        id,
        active: r.active,
        statusDesc: asString(r.statusDesc) || undefined,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const stressUpdates = asArray(obj.stressUpdates)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = asString(r.id);
      if (!id) return null;
      return {
        id,
        pressureDelta: asNumber(r.pressureDelta, 0),
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  let newProject: TurnDelta['newProject'];
  if (obj.newProject && typeof obj.newProject === 'object') {
    const p = obj.newProject as Record<string, unknown>;
    const id = asString(p.id);
    const name = asString(p.name);
    if (id && name) {
      newProject = {
        id,
        name,
        category: asString(p.category, 'dock'),
        totalMonths: Math.max(1, Math.round(asNumber(p.totalMonths, 12))),
        benefit: asString(p.benefit, ''),
      };
    }
  }

  return {
    narrative,
    dateAdvance,
    metricDeltas,
    regionUpdates,
    factionUpdates,
    news,
    socialPosts,
    characterMessages,
    suggestedActions,
    ...(territoryTransfers.length > 0 ? { territoryTransfers } : {}),
    ...(domesticFactionUpdates.length > 0 ? { domesticFactionUpdates } : {}),
    ...(sealaneUpdates.length > 0 ? { sealaneUpdates } : {}),
    ...(stressUpdates.length > 0 ? { stressUpdates } : {}),
    ...(newProject ? { newProject } : {}),
  };
}

/**
 * Parse an NPC direct-message reply payload.
 */
export function parseNpcReplyDelta(raw: string): NpcReplyDelta {
  try {
    const obj = parseSafeJsonObject(raw);
    const reply = asString(obj.reply);
    if (!reply) {
      throw new Error('Empty reply');
    }
    return {
      reply,
      trustDelta: Math.max(-15, Math.min(15, Math.round(asNumber(obj.trustDelta, 0)))),
      briefingNote: asString(obj.briefingNote) || undefined,
    };
  } catch {
    // Graceful fallback if a model answers in plain text despite JSON prompt
    const clean = raw.replace(/```[\s\S]*?```/g, '').trim();
    if (!clean) {
      throw new Error('NPC returned an empty response');
    }
    return {
      reply: clean,
      trustDelta: 1,
    };
  }
}
