import { DEFAULT_LLM_CONFIG } from '../llm/client';
import type { Language, LayoutMode, LLMConfig, ThemeMode, WorldState } from '../types/world';

const DB_NAME = 'chronicle-os-db';
const DB_VERSION = 1;
const STORE_WORLDS = 'worlds';

const LS_CONFIG_KEY = 'chronicle_os_llm_config_v1';
const LS_LOCAL_CFG_FP_KEY = 'chronicle_os_local_cfg_fp_v1';
const LS_ACTIVE_WORLD_KEY = 'chronicle_os_active_world_id_v1';
const LS_PREFS_KEY = 'chronicle_os_ui_prefs_v1';

export interface UIPreferences {
  language: Language;
  theme: ThemeMode;
  layout: LayoutMode;
}

const memoryWorldStore = new Map<string, WorldState>();

function hasIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_WORLDS)) {
        db.createObjectStore(STORE_WORLDS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveWorldToDB(world: WorldState): Promise<void> {
  memoryWorldStore.set(world.id, world);
  if (!hasIndexedDB()) return;

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_WORLDS, 'readwrite');
    tx.objectStore(STORE_WORLDS).put(world);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save world'));
  });
  db.close();
}

export async function listWorldsFromDB(): Promise<WorldState[]> {
  if (!hasIndexedDB()) {
    return Array.from(memoryWorldStore.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  const db = await openDB();
  const list = await new Promise<WorldState[]>((resolve, reject) => {
    const tx = db.transaction(STORE_WORLDS, 'readonly');
    const req = tx.objectStore(STORE_WORLDS).getAll();
    req.onsuccess = () => resolve((req.result as WorldState[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('Failed to list worlds'));
  });
  db.close();
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteWorldFromDB(worldId: string): Promise<void> {
  memoryWorldStore.delete(worldId);
  if (!hasIndexedDB()) return;

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_WORLDS, 'readwrite');
    tx.objectStore(STORE_WORLDS).delete(worldId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete world'));
  });
  db.close();
}

export function loadLLMConfig(): LLMConfig {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_LLM_CONFIG };
  try {
    const raw = localStorage.getItem(LS_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_LLM_CONFIG };
    const parsed = JSON.parse(raw) as Partial<LLMConfig>;
    return {
      ...DEFAULT_LLM_CONFIG,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_LLM_CONFIG };
  }
}

export function saveLLMConfig(config: LLMConfig): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(LS_CONFIG_KEY, JSON.stringify(config));
}

export function hasSavedLLMConfig(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem(LS_CONFIG_KEY) !== null;
}

export function getAppliedLocalConfigFingerprint(): string | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(LS_LOCAL_CFG_FP_KEY);
}

export function saveAppliedLocalConfigFingerprint(fp: string): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(LS_LOCAL_CFG_FP_KEY, fp);
}

export async function loadLocalRuntimeConfig(): Promise<Partial<LLMConfig> | null> {
  if (typeof fetch !== 'function') return null;
  try {
    const res = await fetch('./local-config.json', { cache: 'no-store' });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.toLowerCase().includes('json')) return null;
    const data = (await res.json()) as unknown;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const record = data as Record<string, unknown>;
    const provider = record.provider;
    if (
      provider !== 'demo' &&
      provider !== 'openai-compatible' &&
      provider !== 'gemini' &&
      provider !== 'ollama'
    ) {
      return null;
    }
    return data as Partial<LLMConfig>;
  } catch {
    return null;
  }
}

export function loadActiveWorldId(): string | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(LS_ACTIVE_WORLD_KEY);
}

export function saveActiveWorldId(id: string): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(LS_ACTIVE_WORLD_KEY, id);
}

export function loadUIPrefs(): UIPreferences {
  const defaults: UIPreferences = {
    language: 'ja',
    theme: 'daylight',
    layout: 'tile',
  };
  if (typeof localStorage === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(LS_PREFS_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<UIPreferences>) };
  } catch {
    return defaults;
  }
}

export function saveUIPrefs(prefs: UIPreferences): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(LS_PREFS_KEY, JSON.stringify(prefs));
}
