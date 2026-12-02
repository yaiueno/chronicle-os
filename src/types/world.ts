export type WindowId =
  | 'command'
  | 'map'
  | 'press'
  | 'pulse'
  | 'comms'
  | 'metrics'
  | 'studio'
  | 'settings';

export type Language = 'ja' | 'en';
export type ThemeMode = 'daylight' | 'night';
export type LayoutMode = 'tile' | 'floating';
export type LLMProvider = 'demo' | 'openai-compatible' | 'gemini' | 'ollama';

export interface LLMConfig {
  provider: LLMProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  outputLanguage: Language;
  temperature: number;
}

export interface MetricDef {
  id: string;
  name: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  previousValue: number;
  history: number[];
  polarity: 'higher_better' | 'lower_better' | 'neutral';
  description: string;
}

export interface RegionNode {
  id: string;
  name: string;
  x: number;
  y: number;
  controllerId: string;
  stability: number;
  importance: 'capital' | 'hub' | 'flashpoint' | 'outpost';
  neighbors: string[];
  statusNote: string;
  updatedTurn?: number;
}

export interface Faction {
  id: string;
  name: string;
  shortName: string;
  color: string;
  relation: number;
  power: number;
  stanceNote: string;
}

export interface DispatchMessage {
  id: string;
  sender: 'npc' | 'player';
  text: string;
  turn: number;
  date: string;
}

export interface Character {
  id: string;
  name: string;
  title: string;
  factionId: string;
  avatarColor: string;
  bio: string;
  trust: number;
  unread: number;
  messages: DispatchMessage[];
}

export interface NewsArticle {
  id: string;
  turn: number;
  date: string;
  headline: string;
  summary: string;
  outlet: string;
  severity: 'breaking' | 'major' | 'minor';
}

export type SocialSentiment = 'support' | 'critical' | 'neutral' | 'alarmed';

export interface SocialPost {
  id: string;
  turn: number;
  date: string;
  author: string;
  handle: string;
  role: string;
  content: string;
  sentiment: SocialSentiment;
  likes: number;
  reposts: number;
  tags: string[];
}

export interface TimelineEntry {
  id: string;
  turn: number;
  date: string;
  action: string;
  narrative: string;
  metricChanges: Array<{ id: string; name: string; delta: number }>;
}

export interface WorldSnapshot {
  turn: number;
  date: string;
  summary: string;
  stateJson: string;
}

export interface ObjectiveCondition {
  metricId: string;
  op: '<=' | '>=';
  target: number;
  label: string;
}

export interface WorldObjective {
  title: string;
  deadlineTurn: number;
  winConditions: ObjectiveCondition[];
  loseConditions: ObjectiveCondition[];
  status: 'active' | 'victory' | 'defeat';
  outcomeSummary?: string;
}

export interface GeoMapPresetView {
  id: string;
  labelJa: string;
  labelEn: string;
  lon: number;
  lat: number;
  zoom: number;
}

export interface GeoMapConfig {
  geojsonUrl: string;
  initialCenter: [number, number];
  initialZoom: number;
  playerFactionId: string;
  presets?: GeoMapPresetView[];
}

export interface StateOverride {
  factionId: string;
  controllerName?: string;
  defense?: string | number;
  statusNote?: string;
  updatedTurn: number;
}

export interface DomesticFactionAnchor {
  id: string;
  name: string;
  loyalty: number;
  coupRisk: 'none' | 'warning' | 'critical';
  stance: string;
}

export interface SealaneAnchor {
  id: string;
  name: string;
  active: boolean;
  supplyLabel: string;
  statusDesc: string;
  coords: Array<[number, number]>;
}

export interface NationalProjectAnchor {
  id: string;
  name: string;
  category: string;
  monthsRemaining: number;
  totalMonths: number;
  status: 'in_progress' | 'completed';
  benefit: string;
}

export interface StressAnchor {
  id: string;
  name: string;
  pressure: number;
  threshold: number;
  status: 'dormant' | 'accumulating' | 'critical' | 'triggered' | 'resolved';
  mitigationHint: string;
}

export interface ScheduledWorldEvent {
  id: string;
  triggerTurn: number;
  promptNote: string;
  fallbackTerritoryTransfers?: Array<{
    stateId: string;
    newFactionId: string;
    controllerName?: string;
    statusNote?: string;
  }>;
}

export interface WorldState {
  id: string;
  presetId?: string;
  worldLanguage?: Language;
  title: string;
  subtitle: string;
  era: string;
  genre: string;
  premise: string;
  playerRole: string;
  mapSubtitle: string;
  pressName: string;
  pulseName: string;
  turn: number;
  date: string;
  dateUnitHint: string;
  updatedAt: number;
  storyBeatIndex?: number;
  objective?: WorldObjective;
  geoMap?: GeoMapConfig;
  stateOverrides?: Record<string, StateOverride>;
  domesticFactions?: DomesticFactionAnchor[];
  sealanes?: SealaneAnchor[];
  nationalProjects?: NationalProjectAnchor[];
  stressAnchors?: StressAnchor[];
  scheduledEvents?: ScheduledWorldEvent[];
  metrics: MetricDef[];
  regions: RegionNode[];
  factions: Faction[];
  characters: Character[];
  news: NewsArticle[];
  socialPosts: SocialPost[];
  timeline: TimelineEntry[];
  suggestedActions: string[];
  snapshots: WorldSnapshot[];
}

export interface WorldPackV1 {
  format: 'chronicle-world-pack';
  version: 1;
  exportedAt: string;
  world: WorldState;
}

export interface TurnDelta {
  rejected?: boolean;
  rejectionReason?: string;
  narrative: string;
  dateAdvance: string;
  metricDeltas: Array<{ id: string; delta: number; reason: string }>;
  regionUpdates: Array<{
    id: string;
    stabilityDelta?: number;
    controllerId?: string;
    statusNote?: string;
  }>;
  factionUpdates: Array<{
    id: string;
    relationDelta?: number;
    powerDelta?: number;
    stanceNote?: string;
  }>;
  news: Array<{
    headline: string;
    summary: string;
    outlet: string;
    severity: 'breaking' | 'major' | 'minor';
  }>;
  socialPosts: Array<{
    author: string;
    handle: string;
    role: string;
    content: string;
    sentiment: SocialSentiment;
    likes: number;
    reposts: number;
    tags: string[];
  }>;
  characterMessages: Array<{
    characterId: string;
    text: string;
    trustDelta?: number;
  }>;
  suggestedActions: string[];
  territoryTransfers?: Array<{
    stateId: string;
    newFactionId: string;
    controllerName?: string;
    statusNote?: string;
  }>;
  domesticFactionUpdates?: Array<{
    id: string;
    loyaltyDelta: number;
    stance?: string;
  }>;
  sealaneUpdates?: Array<{
    id: string;
    active: boolean;
    statusDesc?: string;
  }>;
  stressUpdates?: Array<{
    id: string;
    pressureDelta: number;
  }>;
  newProject?: {
    id: string;
    name: string;
    category: string;
    totalMonths: number;
    benefit: string;
  };
}

export interface NpcReplyDelta {
  reply: string;
  trustDelta: number;
  briefingNote?: string;
}
