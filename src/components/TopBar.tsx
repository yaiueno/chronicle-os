import {
  Compass,
  ImageDown,
  Moon,
  Sun,
} from 'lucide-react';
import type { UIStrings } from '../i18n/strings';
import type {
  Language,
  LayoutMode,
  LLMProvider,
  MetricDef,
  ThemeMode,
  WorldState,
} from '../types/world';

interface TopBarProps {
  world: WorldState;
  provider: LLMProvider;
  language: Language;
  theme: ThemeMode;
  layout: LayoutMode;
  strings: UIStrings;
  isBusy: boolean;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onSetLayout: (mode: LayoutMode) => void;
  onExportPng: () => void;
  onOpenSettings: () => void;
  onOpenMetrics: () => void;
}

function getMetricDeltaBadge(metric: MetricDef): { text: string; tone: 'good' | 'bad' | 'neutral' } {
  const diff = Number((metric.value - metric.previousValue).toFixed(1));
  if (diff === 0) return { text: '0', tone: 'neutral' };
  const sign = diff > 0 ? '+' : '';
  const isGood =
    metric.polarity === 'higher_better'
      ? diff > 0
      : metric.polarity === 'lower_better'
        ? diff < 0
        : true;
  return {
    text: `${sign}${diff}`,
    tone: metric.polarity === 'neutral' ? 'neutral' : isGood ? 'good' : 'bad',
  };
}

export function TopBar({
  world,
  provider,
  language,
  theme,
  layout,
  strings,
  isBusy,
  onToggleLanguage,
  onToggleTheme,
  onSetLayout,
  onExportPng,
  onOpenSettings,
  onOpenMetrics,
}: TopBarProps) {
  const isDemo = provider === 'demo';
  const showTurnDeltas = world.turn > 1;

  return (
    <header
      className="h-12 shrink-0 flex items-center justify-between gap-2 px-3 select-none border-b"
      style={{
        backgroundColor: 'var(--bg-chrome)',
        color: 'var(--ink-on-chrome)',
        borderColor: 'rgba(255,255,255,0.1)',
      }}
    >
      {/* Left: Brand + World & Date/Turn */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="w-7 h-7 rounded flex items-center justify-center border"
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              borderColor: 'rgba(255,255,255,0.18)',
            }}
          >
            <Compass className="w-4 h-4 text-[#8FC1EA]" />
          </span>
          <span className="font-semibold text-sm tracking-tight hidden sm:inline">
            {strings.appName}
          </span>
        </div>

        <span className="text-white/25 hidden sm:inline">/</span>

        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="text-xs sm:text-sm font-medium truncate max-w-[140px] sm:max-w-[230px]">
            {world.title}
          </span>
          <span
            className="font-mono-tabular text-[11px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded border shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: 'rgba(255,255,255,0.08)',
              borderColor: 'rgba(255,255,255,0.16)',
            }}
          >
            <span className="hidden sm:inline">{world.date} · </span>T{world.turn}
          </span>
          {isBusy && (
            <span className="text-xs text-[#8FC1EA] font-mono-tabular animate-pulse hidden md:inline whitespace-nowrap">
              ● SIM
            </span>
          )}
        </div>
      </div>

      {/* Center: Live 4 Metrics Strip (desktop) */}
      <button
        type="button"
        onClick={onOpenMetrics}
        title={strings.windows.metrics}
        className="hidden xl:flex items-center gap-3 px-2.5 py-1 rounded border transition-colors hover:bg-white/10 cursor-pointer"
        style={{
          borderColor: 'rgba(255,255,255,0.12)',
          backgroundColor: 'rgba(255,255,255,0.04)',
        }}
      >
        {world.metrics.slice(0, 4).map((m) => {
          const delta = getMetricDeltaBadge(m);
          const deltaColor =
            delta.tone === 'good'
              ? '#6AD1A3'
              : delta.tone === 'bad'
                ? '#F28B6B'
                : '#A9B4C0';
          return (
            <div key={m.id} className="flex items-center gap-1.5 text-xs whitespace-nowrap">
              <span style={{ color: 'var(--ink-on-chrome-muted)' }}>{m.name}</span>
              <span className="font-mono-tabular font-semibold">
                {m.value}
                {m.unit}
              </span>
              {showTurnDeltas && delta.text !== '0' && (
                <span
                  className="font-mono-tabular text-[11px]"
                  style={{ color: deltaColor }}
                >
                  ({delta.text})
                </span>
              )}
            </div>
          );
        })}
      </button>

      {/* Right: Provider Pill + Export + Segmented Layout + Language + Theme */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          className="px-2 py-1 rounded text-xs font-medium border flex items-center gap-1.5 cursor-pointer transition-colors hover:bg-white/10 whitespace-nowrap"
          style={{
            borderColor: isDemo ? 'rgba(255,255,255,0.2)' : 'rgba(106, 209, 163, 0.45)',
            backgroundColor: isDemo ? 'rgba(255,255,255,0.07)' : 'rgba(31, 111, 80, 0.25)',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: isDemo ? '#E4B85D' : '#6AD1A3' }}
          />
          <span className="hidden md:inline">
            {isDemo ? strings.demoBadge : `${strings.byokBadge} (${provider})`}
          </span>
          <span className="md:hidden">{isDemo ? 'Demo' : 'BYOK'}</span>
        </button>

        <button
          type="button"
          onClick={onExportPng}
          title={strings.exportPngTitle}
          aria-label={strings.exportPngTitle}
          className="p-1.5 rounded border border-white/15 hover:bg-white/10 cursor-pointer hidden sm:flex items-center justify-center"
        >
          <ImageDown className="w-3.5 h-3.5" />
        </button>

        {/* B6 Fix: Explicit 2-state segmented layout control */}
        <div
          role="group"
          aria-label="Window layout mode"
          className="hidden lg:flex items-center rounded border border-white/15 overflow-hidden text-[11px]"
          style={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
        >
          <button
            type="button"
            onClick={() => onSetLayout('tile')}
            className="px-2 py-1 cursor-pointer transition-colors whitespace-nowrap"
            style={{
              backgroundColor: layout === 'tile' ? 'rgba(91, 155, 213, 0.35)' : 'transparent',
              color: layout === 'tile' ? '#FFFFFF' : 'var(--ink-on-chrome-muted)',
              fontWeight: layout === 'tile' ? 600 : 400,
            }}
          >
            {strings.layoutTileShort}
          </button>
          <button
            type="button"
            onClick={() => onSetLayout('floating')}
            className="px-2 py-1 cursor-pointer transition-colors border-l border-white/10 whitespace-nowrap"
            style={{
              backgroundColor: layout === 'floating' ? 'rgba(91, 155, 213, 0.35)' : 'transparent',
              color: layout === 'floating' ? '#FFFFFF' : 'var(--ink-on-chrome-muted)',
              fontWeight: layout === 'floating' ? 600 : 400,
            }}
          >
            {strings.layoutFloatShort}
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label="Toggle UI language"
          className="px-2 py-1 rounded text-xs font-mono-tabular border border-white/15 hover:bg-white/10 cursor-pointer"
        >
          {language === 'ja' ? 'JA' : 'EN'}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'daylight' ? strings.themeNight : strings.themeDaylight}
          aria-label="Toggle theme"
          className="p-1.5 rounded border border-white/15 hover:bg-white/10 cursor-pointer"
        >
          {theme === 'daylight' ? (
            <Moon className="w-3.5 h-3.5" />
          ) : (
            <Sun className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
