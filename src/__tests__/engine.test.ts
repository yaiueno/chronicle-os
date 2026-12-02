import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildCustomWorld } from '../engine/customWorldBuilder';
import {
  advanceDateLabel,
  generateDemoNpcReply,
  generateDemoTurn,
  summarizeActionForQuote,
  validatePlayerCommand,
} from '../engine/demoEngine';
import { extractJsonString, parseNpcReplyDelta, parseTurnDelta } from '../engine/jsonParser';
import {
  applyCharacterDialogue,
  applyTurnDelta,
  evaluateObjective,
  rollbackToTurn,
} from '../engine/stateReducer';
import { importWorldPack, serializeWorldPack } from '../engine/worldPack';
import { runTurnSimulation, testLLMConnection } from '../llm/client';
import { createPresetWorld } from '../presets';
import { GEO_FACTION_STYLES } from '../presets/storm1936';
import type { LLMConfig } from '../types/world';

describe('jsonParser', () => {
  it('extracts JSON wrapped in prose and markdown fences', () => {
    const raw = `Here is the simulation output:\n\`\`\`json\n{"narrative": "Peace holds.", "dateAdvance": "2027-04-19", "metricDeltas": [{"id": "stability", "delta": 4, "reason": "summit"}],}\n\`\`\`\nEnd of message.`;
    const extracted = extractJsonString(raw);
    expect(extracted.startsWith('{')).toBe(true);
    const delta = parseTurnDelta(raw);
    expect(delta.narrative).toBe('Peace holds.');
    expect(delta.metricDeltas[0]?.delta).toBe(4);
  });

  it('throws on missing narrative', () => {
    expect(() => parseTurnDelta('{"dateAdvance": "2027-05-01"}')).toThrow(/narrative/i);
  });

  it('falls back gracefully for plain-text NPC reply', () => {
    const res = parseNpcReplyDelta('Hold the repair vessel near Yonaguni for 12 hours.');
    expect(res.reply).toContain('Yonaguni');
    expect(res.trustDelta).toBe(1);
  });
});

describe('demoEngine v0.2 fixes', () => {
  it('advances dates in exact alignment with dateUnitHint (B1 fix)', () => {
    expect(advanceDateLabel('2027-04-12', '1ターン = +7日', 2)).toBe('2027-04-19');
    expect(advanceDateLabel('2027-04-19', '+7 days per turn', 3)).toBe('2027-04-26');
    expect(advanceDateLabel('1868年1月', '1ターン = +1ヶ月', 2)).toBe('1868年2月');
    expect(advanceDateLabel('Jan 1868', '+1 month per turn', 2)).toBe('Feb 1868');
    expect(advanceDateLabel('2089 · Sol 104', '1ターン = +12 Sol', 2)).toBe('2089 · Sol 116');
  });

  it('summarizes action quotes without nested quotes or mid-token breakage (B4 fix)', () => {
    const input = '通商圏（ETB）の仲介で「中立ケーブル査察・修理枠組み」を提案し、大陸司令部とのホットラインを開く';
    const summary26 = summarizeActionForQuote(input, 'ja', 26);
    expect(summary26).not.toContain('「');
    expect(summary26).not.toContain('」');
    expect(summary26).toContain('中立ケーブル査察');

    const summary14 = summarizeActionForQuote(input, 'ja', 14);
    expect(summary14).not.toContain('中立ケ');
    expect(summary14).toMatch(/の仲介/);
  });

  it('rejects meaningless spam and test placeholder commands without advancing turn', () => {
    for (const spam of ['ああああテストテスト意味のない入力', 'aaaa', 'test', 'asdf qwer']) {
      const check = validatePlayerCommand(spam, 'ja');
      expect(check.valid).toBe(false);

      const world = createPresetWorld('pacific-2027', 'ja');
      const delta = generateDemoTurn(world, spam, 'ja');
      expect(delta.rejected).toBe(true);
      const next = applyTurnDelta(world, spam, delta);
      expect(next).toBe(world);
    }
  });

  it('produces non-repeating story-beat suggestions across consecutive turns', () => {
    let world = createPresetWorld('pacific-2027', 'ja');
    const seenSuggestions: string[][] = [world.suggestedActions];

    const commands = [
      '通商圏の仲介で中立ケーブル査察を提案する',
      '台北の半導体輸送向けにグアム衛星迂回帯域を開放する',
      'シンガポール滞留船団向けに共同商業安全回廊を設定する',
    ];

    for (const cmd of commands) {
      const delta = generateDemoTurn(world, cmd, 'ja');
      expect(delta.rejected).not.toBe(true);
      expect(delta.suggestedActions).toHaveLength(3);
      expect(delta.suggestedActions).not.toEqual(seenSuggestions[seenSuggestions.length - 1]);
      seenSuggestions.push(delta.suggestedActions);
      world = applyTurnDelta(world, cmd, delta);
    }
    expect(world.turn).toBe(4);
    expect(world.date).toBe('2027-05-03');
  });

  it('keeps NPC replies in character without meta-jargon', () => {
    const world = createPresetWorld('pacific-2027', 'ja');
    const npc = world.characters[0];
    const reply = generateDemoNpcReply(world, npc, '太平洋丸の安全確保と護衛方針を協議したい', 'ja');
    expect(reply.reply).not.toContain('数値バランス');
    expect(reply.reply.length).toBeGreaterThan(20);
  });
});

describe('stateReducer & objectives', () => {
  it('advances turn, clamps metrics, updates timeline, and rolls back cleanly', () => {
    const initial = createPresetWorld('pacific-2027', 'en');
    expect(initial.turn).toBe(1);

    const delta1 = generateDemoTurn(initial, 'Open emergency diplomatic summit in Singapore', 'en');
    const turn2 = applyTurnDelta(initial, 'Open emergency diplomatic summit in Singapore', delta1);

    expect(turn2.turn).toBe(2);
    expect(turn2.date).toBe('2027-04-19');
    expect(turn2.snapshots).toHaveLength(1);
    expect(turn2.timeline[0]?.turn).toBe(2);

    for (const m of turn2.metrics) {
      expect(m.value).toBeGreaterThanOrEqual(m.min);
      expect(m.value).toBeLessThanOrEqual(m.max);
      expect(m.history.length).toBe(initial.metrics[0].history.length + 1);
    }

    const delta2 = generateDemoTurn(turn2, 'Deploy naval escorts to Bashi Channel', 'en');
    const turn3 = applyTurnDelta(turn2, 'Deploy naval escorts to Bashi Channel', delta2);
    expect(turn3.turn).toBe(3);

    const restored = rollbackToTurn(turn3, 1);
    expect(restored.turn).toBe(1);
    expect(restored.date).toBe(initial.date);
    expect(restored.snapshots).toHaveLength(0);
  });

  it('evaluates victory and defeat objective states accurately', () => {
    const world = createPresetWorld('pacific-2027', 'en');
    const winningWorld = {
      ...world,
      turn: 4,
      metrics: world.metrics.map((m) =>
        m.id === 'tension'
          ? { ...m, value: 42 }
          : m.id === 'economy'
            ? { ...m, value: 74 }
            : m,
      ),
    };
    const winObj = evaluateObjective(winningWorld);
    expect(winObj?.status).toBe('victory');

    const losingWorld = {
      ...world,
      turn: 3,
      metrics: world.metrics.map((m) =>
        m.id === 'tension' ? { ...m, value: 93 } : m,
      ),
    };
    const loseObj = evaluateObjective(losingWorld);
    expect(loseObj?.status).toBe('defeat');
  });

  it('records NPC dialogue and adjusts trust within bounds', () => {
    const world = createPresetWorld('meiji-1868', 'ja');
    const npc = world.characters[0];
    const reply = generateDemoNpcReply(world, npc, '無血開城への協力を頼みたい', 'ja');
    const updated = applyCharacterDialogue(world, npc.id, '無血開城への協力を頼みたい', reply.reply, 200);
    const updatedNpc = updated.characters.find((c) => c.id === npc.id)!;
    expect(updatedNpc.trust).toBe(100);
    expect(updatedNpc.unread).toBe(0);
    expect(updatedNpc.messages.length).toBe(npc.messages.length + 2);
  });
});

describe('customWorldBuilder & worldPack', () => {
  it('generates domain-tailored regions and metrics for custom maritime/energy prompt', () => {
    const world = buildCustomWorld(
      '海洋都市連合エネルギー危機',
      '2032年・海洋未来',
      '海洋都市連合が潮流発電ケーブルの損傷とエネルギー危機に直面している。',
      'ja',
    );
    expect(world.regions.length).toBeGreaterThanOrEqual(5);
    expect(world.regions.some((r) => r.name.includes('潮流') || r.name.includes('環礁'))).toBe(true);
    expect(world.metrics[1]?.name).toContain('電力');
    expect(world.objective?.winConditions.length).toBe(2);
  });

  it('round-trips a WorldState through WorldPackV1 serialization', () => {
    const world = createPresetWorld('aegis-2089', 'en');
    const json = serializeWorldPack(world);
    const imported = importWorldPack(json);
    expect(imported.title).toBe(world.title);
    expect(imported.regions).toHaveLength(world.regions.length);
    expect(imported.objective?.title).toBe(world.objective?.title);
    expect(imported.id).not.toBe(world.id);
  });

  it('rejects malformed WorldPack files with clear errors', () => {
    expect(() => importWorldPack('{not json')).toThrow(/Invalid JSON/i);
    expect(() => importWorldPack('{"format":"chronicle-world-pack","version":2,"world":{}}')).toThrow(/version/i);
    expect(() => importWorldPack('{"title":"Only title"}')).toThrow(/missing required field/i);
  });
});

describe('LLM client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('runs demo mode turn without network fetch', async () => {
    const world = createPresetWorld('pacific-2027', 'ja');
    const cfg: LLMConfig = {
      provider: 'demo',
      baseUrl: '',
      apiKey: '',
      model: 'local',
      outputLanguage: 'ja',
      temperature: 0.7,
    };
    const delta = await runTurnSimulation(world, '衛星通信の緊急確保を命じる', cfg);
    expect(delta.narrative.length).toBeGreaterThan(20);
    expect(delta.suggestedActions.length).toBe(3);
  });

  it('falls back when OpenAI-compatible provider rejects response_format with 400', async () => {
    const world = createPresetWorld('pacific-2027', 'en');
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('response_format unsupported', { status: 400 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    narrative: 'Backchannel deal held.',
                    dateAdvance: '2027-04-19',
                    metricDeltas: [{ id: 'tension', delta: -5, reason: 'talks' }],
                    regionUpdates: [],
                    factionUpdates: [],
                    news: [],
                    socialPosts: [],
                    characterMessages: [],
                    suggestedActions: ['Verify cable splice', 'Brief coalition', 'Hold line'],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    vi.stubGlobal('fetch', mockFetch);

    const cfg: LLMConfig = {
      provider: 'openai-compatible',
      baseUrl: 'https://api.example.com/v1',
      apiKey: 'sk-test-123',
      model: 'test-model',
      outputLanguage: 'en',
      temperature: 0.7,
    };

    const delta = await runTurnSimulation(world, 'Initiate quiet talks', cfg);
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(delta.narrative).toBe('Backchannel deal held.');
  });

  it('reports clear auth error on 401 during connection test', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(new Response('Unauthorized', { status: 401 })),
    );
    const cfg: LLMConfig = {
      provider: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: 'bad-key',
      model: 'gemini-2.5-flash',
      outputLanguage: 'en',
      temperature: 0.7,
    };
    const res = await testLLMConnection(cfg, 'en');
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/Authentication failed/i);
  });

  it('skips Gemini thought parts when parsing Gemini 4 Hydrogen turn output', async () => {
    const world = createPresetWorld('storm-1936', 'ja');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    { thought: true, text: 'Internal deliberation not valid JSON' },
                    {
                      text: JSON.stringify({
                        narrative: '華北での外交交渉により緊張が緩和した。',
                        dateAdvance: '1936年2月',
                        metricDeltas: [{ id: 'tension', delta: -6, reason: 'accord' }],
                        regionUpdates: [],
                        factionUpdates: [],
                        news: [],
                        socialPosts: [],
                        characterMessages: [],
                        suggestedActions: [
                          '交渉を継続する',
                          '農村救済を進める',
                          '呉ドックを視察する',
                        ],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );
    const cfg: LLMConfig = {
      provider: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: 'test-gemini-key-123',
      model: 'gemini-4-hydrogen',
      outputLanguage: 'ja',
      temperature: 0.75,
    };
    const delta = await runTurnSimulation(world, '華北との外交協議を開く', cfg);
    expect(delta.narrative).toContain('緊張が緩和');
    expect(delta.metricDeltas[0]?.delta).toBe(-6);
  });

  it('rejects meaningless spam before calling remote BYOK LLM API', async () => {
    const world = createPresetWorld('storm-1936', 'ja');
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const cfg: LLMConfig = {
      provider: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      apiKey: 'test-gemini-key-123',
      model: 'gemini-4-hydrogen',
      outputLanguage: 'ja',
      temperature: 0.75,
    };
    const delta = await runTurnSimulation(world, 'ああああテスト', cfg);
    expect(delta.rejected).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('v0.3 GeoJSON state-split & storm-1936', () => {
  it('validates the 187-state GeoJSON dataset and faction style registry', async () => {
    const fsMod = 'node:fs';
    const { readFileSync } = await import(/* @vite-ignore */ fsMod);
    const geoUrl = new URL('../../public/maps/world_1936_states.geojson', import.meta.url);
    const raw = JSON.parse(readFileSync(geoUrl, 'utf8')) as {
      type: string;
      features: Array<{ id?: string; properties: { name?: string; faction?: string } }>;
    };

    expect(raw.type).toBe('FeatureCollection');
    expect(raw.features).toHaveLength(187);

    const ids = new Set(raw.features.map((f) => f.id));
    for (const requiredId of [
      'MNK',
      'CHN_NORTH',
      'YEN',
      'CHN_CENTRAL',
      'CHN_SOUTH',
      'CHN_WEST',
      'DEU_RHINE',
      'IDN_SUMATRA',
    ]) {
      expect(ids.has(requiredId)).toBe(true);
    }

    for (const f of raw.features) {
      expect(f.properties.name).toBeTruthy();
      expect(GEO_FACTION_STYLES[f.properties.faction ?? 'neutral']).toBeDefined();
    }
  });

  it('initializes storm-1936 with geoMap and all 4 national state anchors', () => {
    const world = createPresetWorld('storm-1936', 'ja');
    expect(world.geoMap?.geojsonUrl).toBe('./maps/world_1936_states.geojson');
    expect(world.geoMap?.presets?.length).toBeGreaterThanOrEqual(4);
    expect(world.domesticFactions).toHaveLength(5);
    expect(world.sealanes).toHaveLength(2);
    expect(world.nationalProjects).toHaveLength(2);
    expect(world.stressAnchors).toHaveLength(3);
  });

  it('transfers state ownership dynamically and advances projects/stresses across turns', () => {
    const w1 = createPresetWorld('storm-1936', 'ja');
    const invadeOrder = '【華北（CHN_NORTH）侵攻・進駐】主力部隊を展開し、華北の実効支配を確立する';
    const d1 = generateDemoTurn(w1, invadeOrder, 'ja');
    expect(d1.rejected).not.toBe(true);
    expect(
      d1.territoryTransfers?.some(
        (t) => t.stateId === 'CHN_NORTH' && t.newFactionId === 'japan',
      ),
    ).toBe(true);

    const w2 = applyTurnDelta(w1, invadeOrder, d1);
    expect(w2.turn).toBe(2);
    expect(w2.date).toBe('1936年2月');
    expect(w2.stateOverrides?.CHN_NORTH?.factionId).toBe('japan');
    expect(w2.nationalProjects?.[0]?.monthsRemaining).toBe(17);

    const appeaseOrder = '皇道派の説得と東北農村救済予算を執行する';
    const d2 = generateDemoTurn(w2, appeaseOrder, 'ja');
    const w3 = applyTurnDelta(w2, appeaseOrder, d2);
    expect(w3.turn).toBe(3);
    expect(w3.stateOverrides?.DEU_RHINE?.factionId).toBe('germany');
    expect(w3.stressAnchors?.find((s) => s.id === 'kodo_coup')?.pressure ?? 999).toBeLessThan(85);
    expect(w3.domesticFactions?.find((f) => f.id === 'kodo')?.loyalty ?? 0).toBeGreaterThan(35);

    const rolled = rollbackToTurn(w3, 1);
    expect(rolled.turn).toBe(1);
    expect(rolled.stateOverrides?.CHN_NORTH).toBeUndefined();
    expect(rolled.stateOverrides?.DEU_RHINE).toBeUndefined();
  });

  it('guarantees DEU_RHINE transition on storm-1936 Turn 3 even when BYOK omits territoryTransfers', () => {
    const w1 = createPresetWorld('storm-1936', 'ja');
    const w2 = { ...w1, turn: 2, date: '1936年2月' };
    const minimalByokDelta = parseTurnDelta(
      JSON.stringify({
        narrative: '独軍がラインラントへ進駐した。',
        dateAdvance: '1936年3月',
        metricDeltas: [{ id: 'tension', delta: 8, reason: 'Rhineland' }],
      }),
    );
    const w3 = applyTurnDelta(w2, '欧州情勢を注視しつつ国内整備を進める', minimalByokDelta);
    expect(w3.turn).toBe(3);
    expect(w3.stateOverrides?.DEU_RHINE?.factionId).toBe('germany');
  });

  it('parses TurnDelta v0.3 anchor extensions in jsonParser', () => {
    const payload = JSON.stringify({
      narrative: 'North China secured and Kure expansion accelerated.',
      dateAdvance: 'Feb 1936',
      metricDeltas: [{ id: 'stability', delta: 3, reason: 'order' }],
      territoryTransfers: [
        { stateId: 'CHN_NORTH', newFactionId: 'japan', statusNote: 'Military occupation' },
      ],
      domesticFactionUpdates: [{ id: 'kodo', loyaltyDelta: 12 }],
      sealaneUpdates: [{ id: 'indies', active: true, statusDesc: 'Escorts active' }],
      stressUpdates: [{ id: 'kodo_coup', pressureDelta: -15 }],
      newProject: {
        id: 'fushun_synfuel',
        name: 'Fushun Synthetic Fuel Plant',
        category: 'resource',
        totalMonths: 12,
        benefit: '+15% domestic synthetic fuel output',
      },
    });
    const parsed = parseTurnDelta(payload);
    expect(parsed.territoryTransfers?.[0]?.stateId).toBe('CHN_NORTH');
    expect(parsed.territoryTransfers?.[0]?.newFactionId).toBe('japan');
    expect(parsed.domesticFactionUpdates?.[0]?.loyaltyDelta).toBe(12);
    expect(parsed.sealaneUpdates?.[0]?.active).toBe(true);
    expect(parsed.stressUpdates?.[0]?.pressureDelta).toBe(-15);
    expect(parsed.newProject?.id).toBe('fushun_synfuel');
    expect(parsed.newProject?.totalMonths).toBe(12);
  });
});
