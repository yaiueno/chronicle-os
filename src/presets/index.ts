import { cloneWorldState } from '../engine/worldPack';
import type { Language, WorldState } from '../types/world';
import { buildAegis2089 } from './aegis2089';
import { buildMeiji1868 } from './meiji1868';
import { buildPacific2027 } from './pacific2027';
import { buildStorm1936 } from './storm1936';

export interface PresetMeta {
  id: string;
  title: string;
  eraJa: string;
  eraEn: string;
  descJa: string;
  descEn: string;
  accent: string;
  build: (lang: Language) => WorldState;
}

export const WORLD_PRESETS: PresetMeta[] = [
  {
    id: 'storm-1936',
    title: '1936: Eve of Storm',
    eraJa: '1936年・州割世界戦略',
    eraEn: '1936 · 187-State Grand Strategy',
    descJa: '中国5州・ラインラント・パレンバン油田を含む187領域ステート割世界図と4大国家アンカーで挑む大戦前夜シム。',
    descEn: '187-state GeoJSON world map with China splits, Rhineland, Palembang oil lanes, and live domestic faction anchors.',
    accent: '#9E2A2B',
    build: buildStorm1936,
  },
  {
    id: 'pacific-2027',
    title: 'Pacific Flashpoint 2027',
    eraJa: '2027年・近未来地政学',
    eraEn: '2027 · Geopolitical Crisis',
    descJa: 'バシ海峡の海底ケーブル同時断線と西太平洋の航路危機を捌く危機管理シム。',
    descEn: 'Manage subsea cable sabotage, shipping shocks, and naval standoffs across the First Island Chain.',
    accent: '#1C4D7A',
    build: buildPacific2027,
  },
  {
    id: 'meiji-1868',
    title: '1868: Dawn of Meiji',
    eraJa: '1868年・幕末維新分岐',
    eraEn: '1868 · Alternate Restoration',
    descJa: '鳥羽・伏見の緊張から列島統一と近代化を導く歴史改変・国家運営シム。',
    descEn: 'Navigate the Meiji transition between shogunal loyalists, conciliar domains, and foreign gunboats.',
    accent: '#B93815',
    build: buildMeiji1868,
  },
  {
    id: 'aegis-2089',
    title: 'Aegis-9: Orbital Colony',
    eraJa: '2089年・軌道コロニーSF',
    eraEn: '2089 · Hard Sci-Fi Colony',
    descJa: 'L4軌道居住区の冷却障害と地球公社の増税圧力を乗り切るハードSF自治シム。',
    descEn: 'Balance thermal margins, labor strikes, and independence politics at Lagrange L4.',
    accent: '#1F6F50',
    build: buildAegis2089,
  },
];

export function createPresetWorld(presetId: string, lang: Language = 'ja'): WorldState {
  const found = WORLD_PRESETS.find((p) => p.id === presetId) ?? WORLD_PRESETS[0];
  return cloneWorldState(found.build(lang));
}
