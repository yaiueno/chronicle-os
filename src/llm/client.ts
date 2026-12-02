import { generateDemoNpcReply, generateDemoTurn, validatePlayerCommand } from '../engine/demoEngine';
import { parseNpcReplyDelta, parseSafeJsonObject, parseTurnDelta } from '../engine/jsonParser';
import {
  buildNpcReplyPrompt,
  buildTurnPrompt,
  buildWorldGenPrompt,
} from '../engine/promptBuilder';
import type {
  Character,
  Language,
  LLMConfig,
  NpcReplyDelta,
  TurnDelta,
  WorldState,
} from '../types/world';

const REQUEST_TIMEOUT_MS = 90_000;

export const DEFAULT_LLM_CONFIG: LLMConfig = {
  provider: 'demo',
  baseUrl: 'https://openrouter.ai/api/v1',
  apiKey: '',
  model: 'google/gemini-2.5-flash',
  outputLanguage: 'ja',
  temperature: 0.75,
};

export const PROVIDER_DEFAULTS: Record<
  LLMConfig['provider'],
  { baseUrl: string; model: string }
> = {
  demo: { baseUrl: '', model: 'local-demo-engine' },
  'openai-compatible': {
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'google/gemini-2.5-flash',
  },
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-4-hydrogen',
  },
  ollama: {
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.2',
  },
};

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function buildFriendlyFetchError(err: unknown, provider: LLMConfig['provider']): Error {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return new Error(
      `Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s. Check model availability or try a faster model.`,
    );
  }
  if (err instanceof TypeError) {
    const hint =
      provider === 'ollama'
        ? 'Ensure Ollama is running locally with OLLAMA_ORIGINS="*" enabled for browser access.'
        : 'Network or CORS error blocked the browser request. Verify endpoint URL and network connectivity.';
    return new Error(hint);
  }
  if (err instanceof Error) return err;
  return new Error(String(err));
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  provider: LLMConfig['provider'],
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    throw buildFriendlyFetchError(err, provider);
  } finally {
    clearTimeout(timer);
  }
}

function interpretHttpError(status: number, bodyText: string, provider: LLMConfig['provider']): Error {
  const snippet = bodyText.slice(0, 220).replace(/\s+/g, ' ').trim();
  if (status === 401 || status === 403) {
    return new Error(`Authentication failed (${status}). Check your ${provider} API key.`);
  }
  if (status === 404) {
    return new Error(`Endpoint or model not found (404). Verify Base URL and model name.`);
  }
  if (status === 429) {
    return new Error(`Rate limit or quota exceeded (429). Wait briefly or switch provider/model.`);
  }
  return new Error(`Provider returned HTTP ${status}${snippet ? `: ${snippet}` : ''}`);
}

async function callOpenAICompatible(
  config: LLMConfig,
  system: string,
  user: string,
  useJsonFormat: boolean,
): Promise<string> {
  const baseUrl = normalizeBaseUrl(
    config.baseUrl || PROVIDER_DEFAULTS[config.provider].baseUrl,
  );
  const endpoint = `${baseUrl}/chat/completions`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey.trim()) {
    headers.Authorization = `Bearer ${config.apiKey.trim()}`;
  }
  if (baseUrl.includes('openrouter.ai')) {
    headers['HTTP-Referer'] =
      typeof window !== 'undefined' ? window.location.origin : 'https://chronicle-os.local';
    headers['X-Title'] = 'ChronicleOS';
  }

  const makePayload = (withJsonMode: boolean) => {
    const payload: Record<string, unknown> = {
      model: config.model || PROVIDER_DEFAULTS[config.provider].model,
      temperature: config.temperature,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    };
    if (withJsonMode) {
      payload.response_format = { type: 'json_object' };
    }
    return payload;
  };

  let res = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers,
      body: JSON.stringify(makePayload(useJsonFormat)),
    },
    config.provider,
  );

  // Some OpenAI-compatible models reject response_format: json_object with HTTP 400
  if (!res.ok && res.status === 400 && useJsonFormat) {
    res = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(makePayload(false)),
      },
      config.provider,
    );
  }

  const rawBody = await res.text();
  if (!res.ok) {
    throw interpretHttpError(res.status, rawBody, config.provider);
  }

  const data = JSON.parse(rawBody) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Model returned an empty completion payload.');
  }
  return content;
}

async function callGemini(
  config: LLMConfig,
  system: string,
  user: string,
  jsonMode: boolean,
): Promise<string> {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error('Gemini API key is missing. Add your key in Settings.');
  }
  const baseUrl = normalizeBaseUrl(config.baseUrl || PROVIDER_DEFAULTS.gemini.baseUrl);
  const model = encodeURIComponent(config.model || PROVIDER_DEFAULTS.gemini.model);
  const endpoint = `${baseUrl}/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const generationConfig: Record<string, unknown> = {
    temperature: config.temperature,
  };
  if (jsonMode) {
    generationConfig.responseMimeType = 'application/json';
  }

  const res = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig,
      }),
    },
    'gemini',
  );

  const rawBody = await res.text();
  if (!res.ok) {
    throw interpretHttpError(res.status, rawBody, 'gemini');
  }

  const data = JSON.parse(rawBody) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    }>;
  };
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const nonThoughtText = parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();
  const text = nonThoughtText || parts.find((p) => typeof p.text === 'string')?.text;
  if (!text) {
    throw new Error('Gemini returned no text candidates.');
  }
  return text;
}

async function invokeModel(
  config: LLMConfig,
  system: string,
  user: string,
  jsonMode = true,
): Promise<string> {
  if (config.provider === 'gemini') {
    return callGemini(config, system, user, jsonMode);
  }
  if (config.provider === 'openai-compatible' || config.provider === 'ollama') {
    return callOpenAICompatible(config, system, user, jsonMode);
  }
  throw new Error('Demo provider does not execute remote LLM calls.');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runTurnSimulation(
  world: WorldState,
  playerAction: string,
  config: LLMConfig,
): Promise<TurnDelta> {
  const validation = validatePlayerCommand(playerAction, config.outputLanguage);
  if (!validation.valid) {
    return {
      rejected: true,
      rejectionReason: validation.reason,
      narrative: validation.reason ?? '',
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

  if (config.provider === 'demo') {
    await delay(360);
    return generateDemoTurn(world, playerAction, config.outputLanguage);
  }

  if (config.provider === 'openai-compatible' && !config.apiKey.trim()) {
    throw new Error('API key is required for OpenAI-compatible / OpenRouter provider.');
  }

  const { system, user } = buildTurnPrompt(world, playerAction, config.outputLanguage);
  const raw = await invokeModel(config, system, user, true);
  return parseTurnDelta(raw, world.date);
}

export async function runNpcDialogue(
  world: WorldState,
  character: Character,
  playerMessage: string,
  config: LLMConfig,
): Promise<NpcReplyDelta> {
  if (config.provider === 'demo') {
    await delay(280);
    return generateDemoNpcReply(world, character, playerMessage, config.outputLanguage);
  }

  const { system, user } = buildNpcReplyPrompt(
    world,
    character,
    playerMessage,
    config.outputLanguage,
  );
  const raw = await invokeModel(config, system, user, true);
  return parseNpcReplyDelta(raw);
}

export async function generateCustomWorldWithLLM(
  concept: string,
  era: string,
  config: LLMConfig,
): Promise<WorldState> {
  if (config.provider === 'demo') {
    throw new Error('AI world generation requires a configured BYOK or Ollama provider in Settings.');
  }

  const { system, user } = buildWorldGenPrompt(concept, era, config.outputLanguage);
  const raw = await invokeModel(config, system, user, true);
  const obj = parseSafeJsonObject(raw);

  const now = Date.now();
  const str = (v: unknown, fallback: string) =>
    typeof v === 'string' && v.trim() ? v.trim() : fallback;

  const rawMetrics = Array.isArray(obj.metrics) ? obj.metrics : [];
  const rawFactions = Array.isArray(obj.factions) ? obj.factions : [];
  const rawRegions = Array.isArray(obj.regions) ? obj.regions : [];
  const rawChars = Array.isArray(obj.characters) ? obj.characters : [];
  const rawNews = Array.isArray(obj.news) ? obj.news : [];
  const rawSocial = Array.isArray(obj.socialPosts) ? obj.socialPosts : [];
  const rawActions = Array.isArray(obj.suggestedActions) ? obj.suggestedActions : [];

  const title = str(obj.title, concept.slice(0, 32));
  const date = str(obj.date, '2030-01-01');

  const factions = (rawFactions as Array<Record<string, unknown>>).map((f, i) => ({
    id: str(f.id, `faction-${i + 1}`),
    name: str(f.name, `Faction ${i + 1}`),
    shortName: str(f.shortName, `F${i + 1}`),
    color: str(f.color, ['#1C4D7A', '#B93815', '#1F6F50', '#7C5A2B'][i % 4]),
    relation: typeof f.relation === 'number' ? f.relation : 0,
    power: typeof f.power === 'number' ? f.power : 50,
    stanceNote: str(f.stanceNote, 'Watching developments'),
  }));

  const defaultFactionId = factions[0]?.id ?? 'faction-1';

  const regions = (rawRegions as Array<Record<string, unknown>>).map((r, i) => ({
    id: str(r.id, `region-${i + 1}`),
    name: str(r.name, `Sector ${i + 1}`),
    x: typeof r.x === 'number' ? Math.max(10, Math.min(90, r.x)) : 20 + ((i * 17) % 65),
    y: typeof r.y === 'number' ? Math.max(12, Math.min(88, r.y)) : 25 + ((i * 21) % 55),
    controllerId: str(r.controllerId, defaultFactionId),
    stability: typeof r.stability === 'number' ? r.stability : 65,
    importance: (['capital', 'hub', 'flashpoint', 'outpost'].includes(String(r.importance))
      ? String(r.importance)
      : 'hub') as WorldState['regions'][number]['importance'],
    neighbors: Array.isArray(r.neighbors) ? r.neighbors.map(String) : [],
    statusNote: str(r.statusNote, 'Operational'),
  }));

  const metrics = (rawMetrics as Array<Record<string, unknown>>).map((m, i) => {
    const val = typeof m.value === 'number' ? m.value : 50;
    return {
      id: str(m.id, `metric-${i + 1}`),
      name: str(m.name, `Metric ${i + 1}`),
      unit: str(m.unit, '%'),
      value: val,
      min: typeof m.min === 'number' ? m.min : 0,
      max: typeof m.max === 'number' ? m.max : 100,
      previousValue: val,
      history: [val, val],
      polarity: (['higher_better', 'lower_better', 'neutral'].includes(String(m.polarity))
        ? String(m.polarity)
        : 'higher_better') as WorldState['metrics'][number]['polarity'],
      description: str(m.description, ''),
    };
  });

  const characters = (rawChars as Array<Record<string, unknown>>).map((c, i) => {
    const initialText = str(c.initialMessage, '');
    return {
      id: str(c.id, `char-${i + 1}`),
      name: str(c.name, `Envoy ${i + 1}`),
      title: str(c.title, 'Advisor'),
      factionId: str(c.factionId, defaultFactionId),
      avatarColor: str(c.avatarColor, '#1C4D7A'),
      bio: str(c.bio, ''),
      trust: typeof c.trust === 'number' ? c.trust : 15,
      unread: initialText ? 1 : 0,
      messages: initialText
        ? [
            {
              id: `init-msg-${now}-${i}`,
              sender: 'npc' as const,
              text: initialText,
              turn: 1,
              date,
            },
          ]
        : [],
    };
  });

  const pressName = str(obj.pressName, 'Global Wire');
  const news = (rawNews as Array<Record<string, unknown>>).map((n, i) => ({
    id: `init-news-${now}-${i}`,
    turn: 1,
    date,
    headline: str(n.headline, `${title} opens new chapter`),
    summary: str(n.summary, str(obj.premise, concept)),
    outlet: str(n.outlet, pressName),
    severity: (['breaking', 'major', 'minor'].includes(String(n.severity))
      ? String(n.severity)
      : 'major') as WorldState['news'][number]['severity'],
  }));

  const socialPosts = (rawSocial as Array<Record<string, unknown>>).map((s, i) => ({
    id: `init-post-${now}-${i}`,
    turn: 1,
    date,
    author: str(s.author, 'Citizen'),
    handle: str(s.handle, `@citizen${i + 1}`),
    role: str(s.role, 'Observer'),
    content: str(s.content, 'Watching how leadership responds.'),
    sentiment: (['support', 'critical', 'neutral', 'alarmed'].includes(String(s.sentiment))
      ? String(s.sentiment)
      : 'neutral') as WorldState['socialPosts'][number]['sentiment'],
    likes: typeof s.likes === 'number' ? s.likes : 64,
    reposts: typeof s.reposts === 'number' ? s.reposts : 18,
    tags: Array.isArray(s.tags) ? s.tags.map(String) : ['world'],
  }));

  const premise = str(obj.premise, concept);
  return {
    id: `world-${now}`,
    worldLanguage: config.outputLanguage,
    title,
    subtitle: str(obj.subtitle, concept),
    era: str(obj.era, era || 'Custom Era'),
    genre: str(obj.genre, 'Custom Simulation'),
    premise,
    playerRole: str(obj.playerRole, 'Executive Director'),
    mapSubtitle: str(obj.mapSubtitle, 'Sector Network'),
    pressName,
    pulseName: str(obj.pulseName, 'PulseWire'),
    turn: 1,
    date,
    dateUnitHint: str(obj.dateUnitHint, '+1 week per turn'),
    updatedAt: now,
    metrics,
    regions,
    factions,
    characters,
    news,
    socialPosts,
    timeline: [
      {
        id: `turn-1-${now}`,
        turn: 1,
        date,
        action: config.outputLanguage === 'ja' ? '初期ブリーフィング開始' : 'Simulation Initialized',
        narrative: premise,
        metricChanges: [],
      },
    ],
    suggestedActions: rawActions.map(String).filter(Boolean).slice(0, 3),
    snapshots: [],
  };
}

export async function testLLMConnection(
  config: LLMConfig,
  lang: Language,
): Promise<{ ok: boolean; latencyMs: number; message: string }> {
  const start = Date.now();
  if (config.provider === 'demo') {
    return {
      ok: true,
      latencyMs: 1,
      message:
        lang === 'ja'
          ? 'ローカル Demo エンジンは常時利用可能です（APIキー不要）。'
          : 'Local Demo engine ready (no API key required).',
    };
  }

  try {
    const reply = await invokeModel(
      config,
      'Reply strictly with JSON: {"status":"ok"}',
      'Ping connection check.',
      true,
    );
    const parsed = parseSafeJsonObject(reply);
    const latencyMs = Date.now() - start;
    return {
      ok: Boolean(parsed),
      latencyMs,
      message:
        lang === 'ja'
          ? `接続成功 (${latencyMs}ms) — JSON応答を確認しました。`
          : `Connected (${latencyMs}ms) — verified JSON response.`,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}
