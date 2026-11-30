import {
  Activity,
  AlertTriangle,
  Globe2,
  Info,
  LayoutGrid,
  Map as MapIcon,
  Maximize2,
  MessageSquare,
  Minimize2,
  Newspaper,
  Radio,
  Settings,
  Terminal,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppDock } from './components/AppDock';
import { CommandApp } from './components/CommandApp';
import { CommsApp } from './components/CommsApp';
import { MapApp } from './components/MapApp';
import { MetricsApp } from './components/MetricsApp';
import { OSWindow, type FloatingRect } from './components/OSWindow';
import { PressApp } from './components/PressApp';
import { PulseApp } from './components/PulseApp';
import { SettingsApp } from './components/SettingsApp';
import { TopBar } from './components/TopBar';
import { WorldStudioApp } from './components/WorldStudioApp';
import { exportReportCardPng } from './engine/reportCard';
import {
  applyCharacterDialogue,
  applyTurnDelta,
  markCharacterRead,
  rollbackToTurn,
} from './engine/stateReducer';
import { UI_STRINGS } from './i18n/strings';
import {
  generateCustomWorldWithLLM,
  PROVIDER_DEFAULTS,
  runNpcDialogue,
  runTurnSimulation,
} from './llm/client';
import { createPresetWorld } from './presets';
import {
  deleteWorldFromDB,
  getAppliedLocalConfigFingerprint,
  listWorldsFromDB,
  loadActiveWorldId,
  loadLLMConfig,
  loadLocalRuntimeConfig,
  loadUIPrefs,
  saveActiveWorldId,
  saveAppliedLocalConfigFingerprint,
  saveLLMConfig,
  saveUIPrefs,
  saveWorldToDB,
} from './storage/db';
import type {
  Language,
  LayoutMode,
  LLMConfig,
  ThemeMode,
  WindowId,
  WorldState,
} from './types/world';

const CORE_WINDOWS: Set<WindowId> = new Set(['command', 'map', 'press', 'pulse']);

function computeFloatingRects(): Record<WindowId, FloatingRect> {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const deskW = Math.max(820, vw - 68);
  const deskH = Math.max(540, vh - 52);
  const pad = 10;

  const leftW = Math.max(340, Math.floor((deskW - pad * 3) * 0.34));
  const rightW = deskW - leftW - pad * 3;
  const topRightH = Math.max(260, Math.floor((deskH - pad * 3) * 0.55));
  const bottomRightH = deskH - topRightH - pad * 3;
  const halfRightW = Math.floor((rightW - pad) / 2);

  const modalW = Math.min(820, deskW - 48);
  const modalH = Math.min(600, deskH - 48);

  return {
    command: { x: pad, y: pad, w: leftW, h: deskH - pad * 2, z: 4, maximized: false, minimized: false },
    map: { x: leftW + pad * 2, y: pad, w: rightW, h: topRightH, z: 3, maximized: false, minimized: false },
    press: {
      x: leftW + pad * 2,
      y: topRightH + pad * 2,
      w: halfRightW,
      h: bottomRightH,
      z: 2,
      maximized: false,
      minimized: false,
    },
    pulse: {
      x: leftW + pad * 2 + halfRightW + pad,
      y: topRightH + pad * 2,
      w: rightW - halfRightW - pad,
      h: bottomRightH,
      z: 1,
      maximized: false,
      minimized: false,
    },
    comms: { x: 36, y: 24, w: modalW, h: modalH, z: 5, maximized: false, minimized: false },
    metrics: { x: 56, y: 36, w: modalW, h: modalH, z: 5, maximized: false, minimized: false },
    studio: { x: 28, y: 20, w: Math.min(860, deskW - 36), h: modalH, z: 5, maximized: false, minimized: false },
    settings: { x: 72, y: 32, w: Math.min(700, deskW - 48), h: modalH, z: 5, maximized: false, minimized: false },
  };
}

export function App() {
  const initialPrefs = useMemo(() => loadUIPrefs(), []);
  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [theme, setTheme] = useState<ThemeMode>(initialPrefs.theme);
  const [layout, setLayout] = useState<LayoutMode>(initialPrefs.layout);
  const [llmConfig, setLlmConfig] = useState<LLMConfig>(() => loadLLMConfig());

  const [world, setWorld] = useState<WorldState>(() =>
    createPresetWorld('storm-1936', initialPrefs.language),
  );
  const [savedWorlds, setSavedWorlds] = useState<WorldState[]>([]);
  const [activeWindow, setActiveWindow] = useState<WindowId>('command');
  const [mapFocused, setMapFocused] = useState(false);
  const [openWindows, setOpenWindows] = useState<Set<WindowId>>(
    () => new Set(['command', 'map', 'press', 'pulse']),
  );
  const [rects, setRects] = useState<Record<WindowId, FloatingRect>>(() => computeFloatingRects());
  const topZRef = useRef(10);

  const [unreadNews, setUnreadNews] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSendingDm, setIsSendingDm] = useState(false);
  const [isGeneratingWorld, setIsGeneratingWorld] = useState(false);
  const [toast, setToast] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );

  const strings = UI_STRINGS[language];

  // Hydrate worlds from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await listWorldsFromDB();
        if (cancelled) return;
        if (list.length > 0) {
          const activeId = loadActiveWorldId();
          const chosen = list.find((w) => w.id === activeId) ?? list[0];
          setSavedWorlds(list);
          setWorld(chosen);
        } else {
          const seed = createPresetWorld('storm-1936', initialPrefs.language);
          await saveWorldToDB(seed);
          if (!cancelled) {
            setSavedWorlds([seed]);
            setWorld(seed);
            saveActiveWorldId(seed.id);
          }
        }
      } catch {
        // Fallback already initialized in state
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialPrefs.language]);

  // Hydrate optional gitignored runtime ./local-config.json (e.g. local preview key)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const local = await loadLocalRuntimeConfig();
      if (cancelled || !local || !local.provider) return;
      const hasKey = typeof local.apiKey === 'string' && local.apiKey.trim().length > 0;
      if (!hasKey && local.provider === 'demo') return;

      const fp = `${local.provider}:${local.model ?? ''}`;
      const current = loadLLMConfig();
      if (!current.apiKey.trim() && getAppliedLocalConfigFingerprint() !== fp) {
        const defaults = PROVIDER_DEFAULTS[local.provider];
        const merged: LLMConfig = {
          ...current,
          ...defaults,
          ...local,
          provider: local.provider,
          outputLanguage: local.outputLanguage ?? current.outputLanguage,
        };
        setLlmConfig(merged);
        saveLLMConfig(merged);
        saveAppliedLocalConfigFingerprint(fp);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Watch viewport breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Sync theme, lang, and UI prefs
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.lang = language;
    saveUIPrefs({ language, theme, layout });
  }, [language, theme, layout]);

  const persistWorld = useCallback(async (nextWorld: WorldState) => {
    setWorld(nextWorld);
    saveActiveWorldId(nextWorld.id);
    setSavedWorlds((prev) => {
      const idx = prev.findIndex((w) => w.id === nextWorld.id);
      if (idx === -1) return [nextWorld, ...prev];
      const copy = [...prev];
      copy[idx] = nextWorld;
      return copy.sort((a, b) => b.updatedAt - a.updatedAt);
    });
    try {
      await saveWorldToDB(nextWorld);
    } catch {
      // Non-fatal persistence warning
    }
  }, []);

  const focusWindow = useCallback((id: WindowId) => {
    setActiveWindow(id);
    if (id === 'press') setUnreadNews(0);
    if (id === 'press' || id === 'pulse') setMapFocused(false);

    setOpenWindows((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    topZRef.current += 1;
    const nextZ = topZRef.current;
    setRects((prev) => ({
      ...prev,
      [id]: { ...prev[id], minimized: false, z: nextZ },
    }));
  }, []);

  const handleSetLayout = (mode: LayoutMode) => {
    if (mode === 'floating' && layout !== 'floating') {
      setRects(computeFloatingRects());
    }
    setLayout(mode);
  };

  const handleMoveWindow = useCallback((id: WindowId, x: number, y: number) => {
    setRects((prev) => ({
      ...prev,
      [id]: { ...prev[id], x, y },
    }));
  }, []);

  const handleToggleMaximize = useCallback((id: WindowId) => {
    setRects((prev) => ({
      ...prev,
      [id]: { ...prev[id], maximized: !prev[id].maximized },
    }));
  }, []);

  const handleMinimize = useCallback((id: WindowId) => {
    setRects((prev) => ({
      ...prev,
      [id]: { ...prev[id], minimized: true },
    }));
  }, []);

  const handleCloseWindow = useCallback((id: WindowId) => {
    setOpenWindows((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const handleExecuteTurn = async (action: string) => {
    if (!action.trim()) {
      setToast({ kind: 'error', text: strings.errors.emptyCommand });
      return;
    }
    setToast(null);
    setIsSimulating(true);
    try {
      const activeLang = llmConfig.outputLanguage || language;
      const delta = await runTurnSimulation(world, action, {
        ...llmConfig,
        outputLanguage: activeLang,
      });
      if (delta.rejected) {
        setToast({
          kind: 'error',
          text: delta.rejectionReason || strings.errors.emptyCommand,
        });
        return;
      }
      const nextWorld = applyTurnDelta(world, action, delta);
      if (delta.news.length > 0 && activeWindow !== 'press') {
        setUnreadNews((n) => n + delta.news.length);
      }
      await persistWorld(nextWorld);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setToast({ kind: 'error', text: `${strings.errors.actionFailedPrefix}${msg}` });
    } finally {
      setIsSimulating(false);
    }
  };

  const handleRollback = async (targetTurn: number) => {
    try {
      const restored = rollbackToTurn(world, targetTurn);
      await persistWorld(restored);
    } catch (err) {
      setToast({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleSelectCharacter = async (characterId: string) => {
    const updated = markCharacterRead(world, characterId);
    if (updated !== world) {
      await persistWorld(updated);
    }
  };

  const handleSendNpcMessage = async (characterId: string, text: string) => {
    const targetChar = world.characters.find((c) => c.id === characterId);
    if (!targetChar) return;
    setToast(null);
    setIsSendingDm(true);
    try {
      const replyDelta = await runNpcDialogue(world, targetChar, text, {
        ...llmConfig,
        outputLanguage: llmConfig.outputLanguage || language,
      });
      const updated = applyCharacterDialogue(
        world,
        characterId,
        text,
        replyDelta.reply,
        replyDelta.trustDelta,
      );
      await persistWorld(updated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setToast({ kind: 'error', text: `${strings.errors.actionFailedPrefix}${msg}` });
    } finally {
      setIsSendingDm(false);
    }
  };

  const handleLaunchPreset = async (presetId: string) => {
    const fresh = createPresetWorld(presetId, language);
    fresh.id = `world-${presetId}-${Date.now()}`;
    setUnreadNews(0);
    setToast(null);
    await persistWorld(fresh);
    focusWindow('command');
  };

  const handleLoadSavedWorld = async (target: WorldState) => {
    setUnreadNews(0);
    setToast(null);
    await persistWorld(target);
    focusWindow('command');
  };

  const handleDeleteSavedWorld = async (worldId: string) => {
    await deleteWorldFromDB(worldId);
    setSavedWorlds((prev) => prev.filter((w) => w.id !== worldId));
  };

  const handleImportWorld = async (imported: WorldState) => {
    setUnreadNews(0);
    setToast(null);
    await persistWorld(imported);
    focusWindow('command');
  };

  const handleGenerateAiWorld = async (concept: string, era: string) => {
    setToast(null);
    setIsGeneratingWorld(true);
    try {
      const generated = await generateCustomWorldWithLLM(concept, era, llmConfig);
      await persistWorld(generated);
      focusWindow('command');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setToast({ kind: 'error', text: `${strings.errors.actionFailedPrefix}${msg}` });
    } finally {
      setIsGeneratingWorld(false);
    }
  };

  const handleSaveConfig = (next: LLMConfig) => {
    setLlmConfig(next);
    saveLLMConfig(next);
  };

  const handleToggleLanguage = () => {
    const nextLang: Language = language === 'ja' ? 'en' : 'ja';
    setLanguage(nextLang);
    const updatedCfg: LLMConfig = { ...llmConfig, outputLanguage: nextLang };
    setLlmConfig(updatedCfg);
    saveLLMConfig(updatedCfg);

    if (world.turn === 1 && world.presetId && world.snapshots.length === 0) {
      const localized = createPresetWorld(world.presetId, nextLang);
      localized.id = world.id;
      void persistWorld(localized);
      setToast(null);
    } else {
      setToast({ kind: 'info', text: UI_STRINGS[nextLang].notices.langWorldKeep });
    }
  };

  const handleExportPng = () => {
    exportReportCardPng(world, theme, language);
  };

  const unreadComms = world.characters.reduce((sum, c) => sum + c.unread, 0);

  const renderWindowContent = (id: WindowId) => {
    switch (id) {
      case 'command':
        return (
          <CommandApp
            world={world}
            strings={strings}
            isSimulating={isSimulating}
            onExecuteTurn={handleExecuteTurn}
            onRollback={handleRollback}
            onExportPng={handleExportPng}
          />
        );
      case 'map':
        return (
          <MapApp
            world={world}
            language={language}
            strings={strings}
            isSimulating={isSimulating}
            onExecuteTurn={handleExecuteTurn}
            onOpenComms={() => focusWindow('comms')}
          />
        );
      case 'press':
        return <PressApp world={world} strings={strings} />;
      case 'pulse':
        return <PulseApp world={world} strings={strings} />;
      case 'comms':
        return (
          <CommsApp
            world={world}
            strings={strings}
            isSending={isSendingDm}
            onSelectCharacter={handleSelectCharacter}
            onSendMessage={handleSendNpcMessage}
          />
        );
      case 'metrics':
        return <MetricsApp world={world} strings={strings} />;
      case 'studio':
        return (
          <WorldStudioApp
            currentWorld={world}
            savedWorlds={savedWorlds}
            language={language}
            provider={llmConfig.provider}
            strings={strings}
            isGenerating={isGeneratingWorld}
            onLaunchPreset={handleLaunchPreset}
            onLoadSavedWorld={handleLoadSavedWorld}
            onDeleteSavedWorld={handleDeleteSavedWorld}
            onImportWorld={handleImportWorld}
            onGenerateAiWorld={handleGenerateAiWorld}
            onOpenSettings={() => focusWindow('settings')}
          />
        );
      case 'settings':
        return (
          <SettingsApp
            config={llmConfig}
            language={language}
            strings={strings}
            onSaveConfig={handleSaveConfig}
          />
        );
    }
  };

  const windowMeta = (id: WindowId) => {
    switch (id) {
      case 'command':
        return {
          title: strings.windows.command,
          subtitle: world.era,
          icon: <Terminal className="w-3.5 h-3.5" />,
          badge: `T${world.turn}`,
        };
      case 'map':
        return {
          title: strings.windows.map,
          subtitle: world.mapSubtitle,
          icon: <MapIcon className="w-3.5 h-3.5" />,
          badge: world.geoMap
            ? language === 'ja'
              ? '187州'
              : '187 States'
            : `${world.regions.length}`,
        };
      case 'press':
        return {
          title: strings.windows.press,
          subtitle: world.pressName,
          icon: <Newspaper className="w-3.5 h-3.5" />,
          badge: `${world.news.length}`,
        };
      case 'pulse':
        return {
          title: strings.windows.pulse,
          subtitle: world.pulseName,
          icon: <Radio className="w-3.5 h-3.5" />,
          badge: `${world.socialPosts.length}`,
        };
      case 'comms':
        return {
          title: strings.windows.comms,
          subtitle: `${world.characters.length}`,
          icon: <MessageSquare className="w-3.5 h-3.5" />,
          badge: unreadComms > 0 ? `${unreadComms}` : undefined,
        };
      case 'metrics':
        return {
          title: strings.windows.metrics,
          subtitle: world.title,
          icon: <Activity className="w-3.5 h-3.5" />,
        };
      case 'studio':
        return {
          title: strings.windows.studio,
          subtitle: 'World Pack v1',
          icon: <Globe2 className="w-3.5 h-3.5" />,
        };
      case 'settings':
        return {
          title: strings.windows.settings,
          subtitle: llmConfig.provider,
          icon: <Settings className="w-3.5 h-3.5" />,
        };
    }
  };

  const renderTileOSWindow = (id: WindowId, extraClass = '') => {
    const meta = windowMeta(id);
    const mapFocusBtn =
      id === 'map' && isDesktop && layout === 'tile' && CORE_WINDOWS.has(activeWindow) ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMapFocused((v) => !v);
          }}
          aria-label={mapFocused ? strings.mapFocusRestore : strings.mapFocusExpand}
          className="px-1.5 py-0.5 rounded text-[10px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
          style={{
            backgroundColor:
              activeWindow === 'map' ? 'rgba(255,255,255,0.16)' : 'var(--bg-elevated)',
            color: activeWindow === 'map' ? '#FFFFFF' : 'var(--ink-primary)',
          }}
        >
          {mapFocused ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          <span>{mapFocused ? strings.mapFocusRestore : strings.mapFocusExpand}</span>
        </button>
      ) : undefined;

    return (
      <OSWindow
        key={id}
        id={id}
        title={meta.title}
        subtitle={meta.subtitle}
        icon={meta.icon}
        badgeText={meta.badge}
        headerAction={mapFocusBtn}
        layoutMode="tile"
        isActive={activeWindow === id}
        className={extraClass}
        onFocus={focusWindow}
      >
        {renderWindowContent(id)}
      </OSWindow>
    );
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col">
      <TopBar
        world={world}
        provider={llmConfig.provider}
        language={language}
        theme={theme}
        layout={layout}
        strings={strings}
        isBusy={isSimulating || isSendingDm || isGeneratingWorld}
        onToggleLanguage={handleToggleLanguage}
        onToggleTheme={() => setTheme((t) => (t === 'daylight' ? 'night' : 'daylight'))}
        onSetLayout={handleSetLayout}
        onExportPng={handleExportPng}
        onOpenSettings={() => focusWindow('settings')}
        onOpenMetrics={() => focusWindow('metrics')}
      />

      {/* Global Notification Toast */}
      {toast && (
        <div
          role={toast.kind === 'error' ? 'alert' : 'status'}
          className="fixed top-14 right-4 z-50 max-w-md px-3.5 py-2.5 rounded border shadow-lg flex items-start gap-2.5 text-xs"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor:
              toast.kind === 'error' ? 'var(--accent-signal)' : 'var(--accent-primary)',
            color: 'var(--ink-primary)',
          }}
        >
          {toast.kind === 'error' ? (
            <AlertTriangle
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--accent-signal)' }}
            />
          ) : (
            <Info
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--accent-primary)' }}
            />
          )}
          <span className="flex-1 leading-relaxed">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="p-0.5 cursor-pointer opacity-70 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main OS Body */}
      <div className="flex-1 min-h-0 flex">
        <AppDock
          activeWindow={activeWindow}
          openWindows={openWindows}
          unreadComms={unreadComms}
          unreadNews={unreadNews}
          strings={strings}
          onSelectWindow={focusWindow}
        />

        <main className="flex-1 min-w-0 min-h-0 desk-backdrop relative overflow-hidden pb-14 lg:pb-0">
          {!isDesktop ? (
            <div className="h-full p-2">
              {renderTileOSWindow(activeWindow, 'h-full')}
            </div>
          ) : layout === 'tile' ? (
            CORE_WINDOWS.has(activeWindow) ? (
              <div className="h-full p-2.5 grid grid-cols-12 gap-2.5 min-h-0">
                <div className="col-span-4 h-full min-h-0 flex flex-col">
                  {renderTileOSWindow('command', 'h-full')}
                </div>
                <div className="col-span-8 h-full min-h-0 flex flex-col gap-2.5">
                  {mapFocused ? (
                    <div className="h-full min-h-0 flex flex-col">
                      {renderTileOSWindow('map', 'h-full')}
                    </div>
                  ) : (
                    <>
                      <div className="h-[56%] min-h-0 flex flex-col">
                        {renderTileOSWindow('map', 'h-full')}
                      </div>
                      <div className="h-[44%] min-h-0 grid grid-cols-2 gap-2.5">
                        {renderTileOSWindow('press', 'h-full')}
                        {renderTileOSWindow('pulse', 'h-full')}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full p-2.5 grid grid-cols-12 gap-2.5 min-h-0">
                <div className="col-span-4 h-full min-h-0 flex flex-col">
                  {renderTileOSWindow('command', 'h-full')}
                </div>
                <div className="col-span-8 h-full min-h-0 flex flex-col gap-2">
                  <div className="flex items-center justify-between px-1 shrink-0">
                    <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                      {strings.windows[activeWindow]}
                    </span>
                    <button
                      type="button"
                      onClick={() => focusWindow('map')}
                      className="px-2.5 py-1 rounded border text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>
                        {language === 'ja' ? '4画面コマンドビューへ戻る' : 'Return to 4-Pane Desk'}
                      </span>
                    </button>
                  </div>
                  <div className="flex-1 min-h-0 flex flex-col">
                    {renderTileOSWindow(activeWindow, 'h-full')}
                  </div>
                </div>
              </div>
            )
          ) : (
            <div className="h-full w-full relative overflow-auto">
              {(Object.keys(rects) as WindowId[]).map((id) => {
                if (!openWindows.has(id) || rects[id].minimized) return null;
                const meta = windowMeta(id);
                return (
                  <OSWindow
                    key={id}
                    id={id}
                    title={meta.title}
                    subtitle={meta.subtitle}
                    icon={meta.icon}
                    badgeText={meta.badge}
                    layoutMode="floating"
                    isActive={activeWindow === id}
                    rect={rects[id]}
                    onFocus={focusWindow}
                    onMove={handleMoveWindow}
                    onToggleMaximize={handleToggleMaximize}
                    onMinimize={handleMinimize}
                    onClose={handleCloseWindow}
                  >
                    {renderWindowContent(id)}
                  </OSWindow>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
export default App;
