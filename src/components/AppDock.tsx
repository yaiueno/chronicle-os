import {
  Activity,
  Globe2,
  Map as MapIcon,
  MessageSquare,
  Newspaper,
  Radio,
  Settings,
  Terminal,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { UIStrings } from '../i18n/strings';
import type { WindowId } from '../types/world';

interface AppDockProps {
  activeWindow: WindowId;
  openWindows: Set<WindowId>;
  unreadComms: number;
  unreadNews: number;
  strings: UIStrings;
  onSelectWindow: (id: WindowId) => void;
}

const DOCK_ITEMS: Array<{
  id: WindowId;
  Icon: ComponentType<{ className?: string }>;
  shortEn: string;
  shortJa: string;
}> = [
  { id: 'command', Icon: Terminal, shortEn: 'Cmd', shortJa: '指令' },
  { id: 'map', Icon: MapIcon, shortEn: 'Map', shortJa: '地図' },
  { id: 'press', Icon: Newspaper, shortEn: 'Press', shortJa: '紙面' },
  { id: 'pulse', Icon: Radio, shortEn: 'Pulse', shortJa: 'SNS' },
  { id: 'comms', Icon: MessageSquare, shortEn: 'Comms', shortJa: '連絡' },
  { id: 'metrics', Icon: Activity, shortEn: 'Stats', shortJa: '指標' },
  { id: 'studio', Icon: Globe2, shortEn: 'World', shortJa: '世界' },
  { id: 'settings', Icon: Settings, shortEn: 'LLM', shortJa: '設定' },
];

export function AppDock({
  activeWindow,
  openWindows,
  unreadComms,
  unreadNews,
  strings,
  onSelectWindow,
}: AppDockProps) {
  const isJa = strings.turnLabel === 'ターン';

  return (
    <>
      {/* Desktop Left Rail */}
      <nav
        aria-label="OS App Dock"
        className="hidden lg:flex flex-col justify-between w-16 shrink-0 py-2 px-1.5 border-r select-none"
        style={{
          backgroundColor: 'var(--bg-chrome)',
          borderColor: 'rgba(255,255,255,0.1)',
          color: 'var(--ink-on-chrome)',
        }}
      >
        <div className="flex flex-col gap-1">
          {DOCK_ITEMS.map(({ id, Icon, shortEn, shortJa }) => {
            const isActive = activeWindow === id;
            const isOpen = openWindows.has(id);
            const badge = id === 'comms' ? unreadComms : id === 'press' ? unreadNews : 0;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectWindow(id)}
                title={strings.windows[id]}
                className="relative flex flex-col items-center justify-center py-2 px-1 rounded transition-colors cursor-pointer"
                style={{
                  backgroundColor: isActive
                    ? 'rgba(91, 155, 213, 0.24)'
                    : isOpen
                      ? 'rgba(255, 255, 255, 0.06)'
                      : 'transparent',
                  color: isActive ? '#FFFFFF' : 'var(--ink-on-chrome-muted)',
                  border: isActive
                    ? '1px solid rgba(143, 193, 234, 0.45)'
                    : '1px solid transparent',
                }}
              >
                <Icon className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-medium leading-none">
                  {isJa ? shortJa : shortEn}
                </span>
                {badge > 0 && (
                  <span
                    className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-mono-tabular font-semibold flex items-center justify-center text-white"
                    style={{ backgroundColor: 'var(--accent-signal)' }}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="text-[10px] text-center font-mono-tabular text-white/35 pb-1">
          v0.3
        </div>
      </nav>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile App Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-14 flex items-center justify-around px-1 border-t overflow-x-auto"
        style={{
          backgroundColor: 'var(--bg-chrome)',
          borderColor: 'rgba(255,255,255,0.12)',
          color: 'var(--ink-on-chrome)',
        }}
      >
        {DOCK_ITEMS.map(({ id, Icon, shortEn, shortJa }) => {
          const isActive = activeWindow === id;
          const badge = id === 'comms' ? unreadComms : id === 'press' ? unreadNews : 0;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectWindow(id)}
              className="relative flex flex-col items-center justify-center min-w-[44px] py-1 px-1.5 rounded cursor-pointer"
              style={{
                color: isActive ? '#8FC1EA' : 'var(--ink-on-chrome-muted)',
                backgroundColor: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
              }}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="text-[10px] leading-none">{isJa ? shortJa : shortEn}</span>
              {badge > 0 && (
                <span
                  className="absolute top-0.5 right-0.5 min-w-[14px] h-3.5 px-0.5 rounded-full text-[9px] font-mono-tabular flex items-center justify-center text-white"
                  style={{ backgroundColor: 'var(--accent-signal)' }}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
