import { Download, FolderOpen, Plus, Settings, Sparkles, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { buildCustomWorld } from '../engine/customWorldBuilder';
import { importWorldPack, serializeWorldPack } from '../engine/worldPack';
import type { UIStrings } from '../i18n/strings';
import { WORLD_PRESETS } from '../presets';
import type { Language, LLMProvider, WorldState } from '../types/world';

interface WorldStudioAppProps {
  currentWorld: WorldState;
  savedWorlds: WorldState[];
  language: Language;
  provider: LLMProvider;
  strings: UIStrings;
  isGenerating: boolean;
  onLaunchPreset: (presetId: string) => void;
  onLoadSavedWorld: (world: WorldState) => void;
  onDeleteSavedWorld: (worldId: string) => void;
  onImportWorld: (world: WorldState) => void;
  onGenerateAiWorld: (concept: string, era: string) => Promise<void>;
  onOpenSettings: () => void;
}

export function WorldStudioApp({
  currentWorld,
  savedWorlds,
  language,
  provider,
  strings,
  isGenerating,
  onLaunchPreset,
  onLoadSavedWorld,
  onDeleteSavedWorld,
  onImportWorld,
  onGenerateAiWorld,
  onOpenSettings,
}: WorldStudioAppProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [eraInput, setEraInput] = useState('');
  const [premiseInput, setPremiseInput] = useState('');
  const [studioNotice, setStudioNotice] = useState<string | null>(null);

  const handleExport = () => {
    const json = serializeWorldPack(currentWorld);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug =
      currentWorld.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'world';
    a.href = url;
    a.download = `${slug}.chronicle.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const world = importWorldPack(text);
      onImportWorld(world);
      setStudioNotice(null);
    } catch (err) {
      setStudioNotice(err instanceof Error ? err.message : String(err));
    } finally {
      e.target.value = '';
    }
  };

  const handleCreateCustom = () => {
    const title = titleInput.trim();
    const premise = premiseInput.trim();
    if (!title || !premise) return;
    const customWorld = buildCustomWorld(title, eraInput.trim(), premise, language);
    onImportWorld(customWorld);
    setTitleInput('');
    setEraInput('');
    setPremiseInput('');
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-6">
      {studioNotice && (
        <div
          className="p-3 rounded border text-xs"
          style={{
            backgroundColor: 'var(--accent-signal-soft)',
            borderColor: 'var(--accent-signal)',
            color: 'var(--accent-signal)',
          }}
        >
          {studioNotice}
        </div>
      )}

      {/* Built-in Presets */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
          {strings.studio.presetsHeading}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {WORLD_PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="p-3.5 rounded border flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: preset.accent }}
                  />
                  <h4 className="text-sm font-bold m-0">{preset.title}</h4>
                </div>
                <div className="text-[11px] font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                  {language === 'ja' ? preset.eraJa : preset.eraEn}
                </div>
                <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--ink-muted)' }}>
                  {language === 'ja' ? preset.descJa : preset.descEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLaunchPreset(preset.id)}
                className="w-full py-1.5 px-3 rounded text-xs font-semibold text-white cursor-pointer hover:opacity-90"
                style={{ backgroundColor: preset.accent }}
              >
                {strings.studio.loadPreset}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* World Pack v1 Export / Import */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
          {strings.studio.packHeading}
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-2 rounded border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{strings.studio.exportBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{strings.studio.importBtn}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.chronicle.json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>

      {/* Saved Worlds */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
          {strings.studio.savedHeading} ({savedWorlds.length})
        </h3>
        <div className="space-y-2">
          {savedWorlds.map((w) => {
            const isCurrent = w.id === currentWorld.id;
            return (
              <div
                key={w.id}
                className="p-3 rounded border flex items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: isCurrent ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate">{w.title}</span>
                    {isCurrent && (
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                        style={{
                          backgroundColor: 'var(--accent-primary-soft)',
                          color: 'var(--accent-primary)',
                        }}
                      >
                        {strings.studio.currentBadge}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono-tabular" style={{ color: 'var(--ink-muted)' }}>
                    {w.date} · Turn {w.turn} · {w.era}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {!isCurrent && (
                    <button
                      type="button"
                      onClick={() => onLoadSavedWorld(w)}
                      className="px-2.5 py-1 rounded border text-xs font-medium flex items-center gap-1 cursor-pointer"
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>{strings.studio.loadSave}</span>
                    </button>
                  )}
                  {savedWorlds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteSavedWorld(w.id)}
                      aria-label={strings.studio.deleteSave}
                      className="p-1.5 rounded border cursor-pointer"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--accent-signal)',
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom World Builder + AI Generator */}
      <section
        className="p-4 rounded border space-y-3"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
          {strings.studio.createHeading}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs block">
            <span style={{ color: 'var(--ink-muted)' }}>{strings.studio.worldTitleLabel}</span>
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              className="w-full rounded border px-2.5 py-1.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            />
          </label>
          <label className="space-y-1 text-xs block">
            <span style={{ color: 'var(--ink-muted)' }}>{strings.studio.eraLabel}</span>
            <input
              type="text"
              value={eraInput}
              onChange={(e) => setEraInput(e.target.value)}
              className="w-full rounded border px-2.5 py-1.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            />
          </label>
        </div>

        <label className="space-y-1 text-xs block">
          <span style={{ color: 'var(--ink-muted)' }}>{strings.studio.premiseLabel}</span>
          <textarea
            rows={2}
            value={premiseInput}
            onChange={(e) => setPremiseInput(e.target.value)}
            className="w-full rounded border px-2.5 py-1.5 text-sm resize-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!titleInput.trim() || !premiseInput.trim()}
            onClick={handleCreateCustom}
            className="px-3.5 py-1.5 rounded border text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{strings.studio.createCustomBtn}</span>
          </button>

          {provider === 'demo' ? (
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-3.5 py-1.5 rounded border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{
                borderColor: 'var(--accent-primary)',
                color: 'var(--accent-primary)',
                backgroundColor: 'var(--accent-primary-soft)',
              }}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{strings.studio.setupByokBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isGenerating || (!titleInput.trim() && !premiseInput.trim())}
              onClick={() => onGenerateAiWorld(`${titleInput} ${premiseInput}`.trim(), eraInput)}
              className="px-3.5 py-1.5 rounded text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isGenerating ? strings.studio.generatingAi : strings.studio.generateAiBtn}</span>
            </button>
          )}
        </div>

        {provider === 'demo' && (
          <p className="text-[11px] m-0 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {strings.studio.demoNoteForAi}
          </p>
        )}
      </section>
    </div>
  );
}
