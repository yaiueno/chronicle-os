import type { Character, Language, WorldState } from '../types/world';

function buildWorldDigest(world: WorldState): string {
  const metrics = world.metrics
    .map((m) => `- ${m.id} (${m.name}): ${m.value}${m.unit} [range ${m.min}..${m.max}]`)
    .join('\n');

  const factions = world.factions
    .map((f) => `- ${f.id} (${f.name}): relation=${f.relation}, power=${f.power}, stance="${f.stanceNote}"`)
    .join('\n');

  const regions = world.regions
    .map((r) => `- ${r.id} (${r.name}): controller=${r.controllerId}, stability=${r.stability}, note="${r.statusNote}"`)
    .join('\n');

  const characters = world.characters
    .map((c) => `- ${c.id} (${c.name}, ${c.title}, faction=${c.factionId}, trust=${c.trust})`)
    .join('\n');

  const recentEvents = world.timeline
    .slice(0, 4)
    .map((t) => `Turn ${t.turn} (${t.date}) | Action: ${t.action} => ${t.narrative}`)
    .join('\n');

  const anchorLines: string[] = [];
  if (world.stateOverrides && Object.keys(world.stateOverrides).length > 0) {
    anchorLines.push(
      `TERRITORY OVERRIDES:\n${Object.entries(world.stateOverrides)
        .map(([id, ov]) => `- ${id}: faction=${ov.factionId}, note="${ov.statusNote ?? ''}"`)
        .join('\n')}`,
    );
  }
  if (world.domesticFactions && world.domesticFactions.length > 0) {
    anchorLines.push(
      `DOMESTIC FACTIONS:\n${world.domesticFactions
        .map((d) => `- ${d.id} (${d.name}): loyalty=${d.loyalty}, risk=${d.coupRisk}`)
        .join('\n')}`,
    );
  }
  if (world.sealanes && world.sealanes.length > 0) {
    anchorLines.push(
      `SEALANES:\n${world.sealanes
        .map((s) => `- ${s.id} (${s.name}): active=${s.active}, supply="${s.supplyLabel}"`)
        .join('\n')}`,
    );
  }
  if (world.stressAnchors && world.stressAnchors.length > 0) {
    anchorLines.push(
      `STRESS ANCHORS:\n${world.stressAnchors
        .map((s) => `- ${s.id} (${s.name}): pressure=${s.pressure}/${s.threshold}, status=${s.status}`)
        .join('\n')}`,
    );
  }

  return [
    `WORLD: ${world.title} — ${world.subtitle}`,
    `ERA / GENRE: ${world.era} / ${world.genre}`,
    `PLAYER ROLE: ${world.playerRole}`,
    `CURRENT TURN: ${world.turn} | CURRENT DATE: ${world.date} (step hint: ${world.dateUnitHint})`,
    `PREMISE: ${world.premise}`,
    `\nMETRICS:\n${metrics}`,
    `\nFACTIONS:\n${factions}`,
    `\nREGIONS:\n${regions}`,
    `\nCHARACTERS:\n${characters}`,
    ...(anchorLines.length > 0 ? [`\nSTATE ANCHORS:\n${anchorLines.join('\n')}`] : []),
    `\nRECENT TIMELINE:\n${recentEvents || 'Initial turn.'}`,
  ].join('\n');
}

export function buildTurnPrompt(
  world: WorldState,
  playerAction: string,
  outputLanguage: Language,
): { system: string; user: string } {
  const langLabel =
    outputLanguage === 'ja'
      ? 'Japanese (日本語). All prose, headlines, social posts, character messages, and suggestedActions MUST be written in natural, idiomatic Japanese.'
      : 'English. All prose, headlines, social posts, character messages, and suggestedActions MUST be written in crisp, natural English.';

  const system = `You are the simulation kernel of ChronicleOS, an interactive living-world simulator.
Advance the simulation by ONE logical turn in response to the player's command.
Ground every consequence in the current state: cause believable tradeoffs, multi-faction reactions, regional ripple effects, and diverse public opinion.

OUTPUT LANGUAGE: ${langLabel}

STRICT OUTPUT FORMAT:
Respond with ONLY a single valid JSON object matching this exact schema (no markdown commentary outside JSON):
{
  "narrative": "2-4 rich paragraphs describing immediate outcomes, diplomatic or tactical shifts, and emerging dilemmas.",
  "dateAdvance": "Next date string after '${world.date}' respecting '${world.dateUnitHint}'",
  "metricDeltas": [
    { "id": "<existing metric id>", "delta": <number>, "reason": "<short cause>" }
  ],
  "regionUpdates": [
    { "id": "<existing region id>", "stabilityDelta": <number optional>, "controllerId": "<existing faction id optional>", "statusNote": "<concise updated status optional>" }
  ],
  "factionUpdates": [
    { "id": "<existing faction id>", "relationDelta": <number optional>, "powerDelta": <number optional>, "stanceNote": "<concise stance update optional>" }
  ],
  "news": [
    { "headline": "<punchy headline>", "summary": "<2-3 sentence report>", "outlet": "<in-world outlet name>", "severity": "breaking" | "major" | "minor" }
  ],
  "socialPosts": [
    { "author": "<display name>", "handle": "@handle", "role": "<citizen/analyst/journalist/soldier>", "content": "<realistic post>", "sentiment": "support" | "critical" | "neutral" | "alarmed", "likes": <int>, "reposts": <int>, "tags": ["tag1", "tag2"] }
  ],
  "characterMessages": [
    { "characterId": "<existing character id>", "text": "<direct briefing or reaction to player>", "trustDelta": <int -10..10> }
  ],
  "suggestedActions": ["<action option 1>", "<action option 2>", "<action option 3>"],
  "territoryTransfers": [
    { "stateId": "<GeoJSON state id e.g. CHN_NORTH, DEU_RHINE, IDN_SUMATRA>", "newFactionId": "<faction id>", "controllerName": "<optional>", "statusNote": "<optional>" }
  ],
  "domesticFactionUpdates": [
    { "id": "<existing domestic faction id>", "loyaltyDelta": <int>, "stance": "<optional>" }
  ],
  "sealaneUpdates": [
    { "id": "<existing sealane id>", "active": <boolean>, "statusDesc": "<optional>" }
  ],
  "stressUpdates": [
    { "id": "<existing stress id>", "pressureDelta": <int> }
  ]
}

Include 1-2 news items, 2-3 socialPosts with varied sentiment, 1-2 characterMessages from relevant NPCs, and exactly 3 concise suggestedActions. Only reference existing IDs. Omit territoryTransfers/anchor updates if unchanged.
For stressUpdates: when the player takes mitigating, diplomatic, or relief actions directly targeting a stress anchor (such as rural relief for coup pressure, North China accord, or European deterrence), reduce that anchor's pressure (-15 to -35) so de-escalation visibly lowers alerts instead of monotonically rising.`;

  const historicalTriggerNote =
    world.presetId === 'storm-1936' &&
    world.turn + 1 === 3 &&
    !world.stateOverrides?.DEU_RHINE
      ? `\n\nHISTORICAL EVENT TRIGGER (March 1936 / Turn 3): German forces remilitarize the Rhineland (DEU_RHINE). You MUST include { "stateId": "DEU_RHINE", "newFactionId": "germany", "controllerName": "${outputLanguage === 'ja' ? 'ドイツ国（ラインラント進駐）' : 'Germany (Remilitarized)'}" } in territoryTransfers.`
      : '';

  const user = `${buildWorldDigest(world)}${historicalTriggerNote}

PLAYER COMMAND FOR THIS TURN:
"""
${playerAction}
"""

Generate the TurnDelta JSON now.`;

  return { system, user };
}

export function buildNpcReplyPrompt(
  world: WorldState,
  character: Character,
  playerMessage: string,
  outputLanguage: Language,
): { system: string; user: string } {
  const langLabel =
    outputLanguage === 'ja' ? 'Japanese (日本語)' : 'English';

  const recentDialogue = character.messages
    .slice(-8)
    .map((m) => `[${m.sender === 'player' ? world.playerRole : character.name}] (${m.date}): ${m.text}`)
    .join('\n');

  const system = `You roleplay as ${character.name} (${character.title}, faction: ${character.factionId}) inside the simulation "${world.title}".
Character bio: ${character.bio}
Current trust toward the player (${world.playerRole}): ${character.trust} (-100 to +100).
Output language: ${langLabel}.
Stay strictly in character, reference current world events concisely, and respond with ONLY a JSON object:
{
  "reply": "<your in-character direct message, 1-3 short paragraphs>",
  "trustDelta": <integer between -10 and 10>
}`;

  const user = `CURRENT DATE: ${world.date} (Turn ${world.turn})
KEY METRICS: ${world.metrics.map((m) => `${m.name}=${m.value}${m.unit}`).join(', ')}
RECENT HEADLINE: ${world.news[0]?.headline ?? 'None'}

RECENT CONVERSATION:
${recentDialogue || '(No prior messages)'}

NEW MESSAGE FROM PLAYER:
"""
${playerMessage}
"""`;

  return { system, user };
}

export function buildWorldGenPrompt(
  concept: string,
  era: string,
  outputLanguage: Language,
): { system: string; user: string } {
  const langLabel =
    outputLanguage === 'ja' ? 'Japanese (日本語)' : 'English';

  const system = `You are a scenario architect for ChronicleOS.
Create an original, playable living-world simulation pack based on the user's premise.
Do NOT use copyrighted franchise names, characters, or trademarks.
Output language: ${langLabel}.

Respond with ONLY a single JSON object with these fields:
{
  "title": "<short world title>",
  "subtitle": "<one-line hook>",
  "era": "<era string>",
  "genre": "<genre tag>",
  "premise": "<2-3 sentence starting situation>",
  "playerRole": "<role of player>",
  "mapSubtitle": "<region map caption>",
  "pressName": "<main news publication name>",
  "pulseName": "<in-world social network name>",
  "date": "<starting date>",
  "dateUnitHint": "<e.g. +1 week per turn>",
  "metrics": [4 objects each with id, name, unit, value, min, max, polarity ("higher_better"|"lower_better"|"neutral"), description],
  "factions": [3 or 4 objects each with id, name, shortName, color (hex), relation (-100..100), power (0..100), stanceNote],
  "regions": [6 or 7 objects each with id, name, x (12..88), y (15..85), controllerId (existing faction id), stability (0..100), importance ("capital"|"hub"|"flashpoint"|"outpost"), neighbors (array of region ids), statusNote],
  "characters": [3 or 4 objects each with id, name, title, factionId, avatarColor (hex), bio, trust (-100..100), initialMessage],
  "news": [2 initial objects with headline, summary, outlet, severity],
  "socialPosts": [3 initial objects with author, handle, role, content, sentiment, likes, reposts, tags],
  "suggestedActions": [3 distinct opening commands]
}`;

  const user = `CONCEPT: ${concept}
ERA / SETTING: ${era || 'Near future or alternate history'}

Generate a balanced, spatially spread map (avoid overlapping x,y coordinates) and rich starting state JSON.`;

  return { system, user };
}
