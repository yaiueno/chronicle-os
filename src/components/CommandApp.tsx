import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Flag,
  History,
  ImageDown,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { isConditionMet } from '../engine/stateReducer';
import type { UIStrings } from '../i18n/strings';
import type { WorldState } from '../types/world';

interface CommandAppProps {
  world: WorldState;
  strings: UIStrings;
  isSimulating: boolean;
  onExecuteTurn: (action: string) => void;
  onRollback: (targetTurn: number) => void;
  onExportPng: () => void;
}

export function CommandApp({
  world,
  strings,
  isSimulating,
  onExecuteTurn,
  onRollback,
  onExportPng,
}: CommandAppProps) {
  const [tab, setTab] = useState<'brief' | 'history'>('brief');
  const [commandInput, setCommandInput] = useState('');
  const [simElapsedSec, setSimElapsedSec] = useState(0);

  useEffect(() => {
    if (!isSimulating) {
      setSimElapsedSec(0);
      return;
    }
    const timer = setInterval(() => {
      setSimElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isSimulating]);

  const runningStageLabel =
    simElapsedSec < 5
      ? strings.command.runningStages[0]
      : simElapsedSec < 18
        ? strings.command.runningStages[1]
        : strings.command.runningStages[2];

  const latestTurn = world.timeline[0];
  const objective = world.objective;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = commandInput.trim();
    if (!text || isSimulating) return;
    onExecuteTurn(text);
    setCommandInput('');
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Sub-navigation bar */}
      <div
        className="flex items-center justify-between px-3 py-2 border-b shrink-0 gap-2 overflow-x-auto"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setTab('brief')}
            className="px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0"
            style={{
              backgroundColor: tab === 'brief' ? 'var(--bg-elevated)' : 'transparent',
              color: tab === 'brief' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              border:
                tab === 'brief' ? '1px solid var(--border-subtle)' : '1px solid transparent',
            }}
          >
            {strings.command.activeBrief}
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className="px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            style={{
              backgroundColor: tab === 'history' ? 'var(--bg-elevated)' : 'transparent',
              color: tab === 'history' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              border:
                tab === 'history' ? '1px solid var(--border-subtle)' : '1px solid transparent',
            }}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span>{strings.command.historyTab}</span>
            {world.snapshots.length > 0 && (
              <span className="font-mono-tabular text-[11px] opacity-75">
                ({world.snapshots.length})
              </span>
            )}
          </button>
        </div>

        <span
          className="text-[11px] font-mono-tabular truncate hidden sm:inline"
          style={{ color: 'var(--ink-muted)' }}
        >
          {world.playerRole}
        </span>
      </div>

      {tab === 'brief' ? (
        <>
          {/* Narrative & Active Situation */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3.5">
            {/* Scenario Objective & Stakes Panel */}
            {objective && (
              <div
                className="p-2.5 rounded border space-y-1.5"
                style={{
                  backgroundColor:
                    objective.status === 'victory'
                      ? 'var(--accent-positive-soft)'
                      : objective.status === 'defeat'
                        ? 'var(--accent-signal-soft)'
                        : 'var(--bg-elevated)',
                  borderColor:
                    objective.status === 'victory'
                      ? 'var(--accent-positive)'
                      : objective.status === 'defeat'
                        ? 'var(--accent-signal)'
                        : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold min-w-0">
                    <Flag
                      className="w-3.5 h-3.5 shrink-0"
                      style={{
                        color:
                          objective.status === 'victory'
                            ? 'var(--accent-positive)'
                            : objective.status === 'defeat'
                              ? 'var(--accent-signal)'
                              : 'var(--accent-primary)',
                      }}
                    />
                    <span className="truncate">{objective.title}</span>
                  </div>
                  <span
                    className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap font-semibold"
                    style={{
                      backgroundColor:
                        objective.status === 'victory'
                          ? 'var(--accent-positive)'
                          : objective.status === 'defeat'
                            ? 'var(--accent-signal)'
                            : 'var(--bg-subtle)',
                      color:
                        objective.status === 'active'
                          ? 'var(--ink-primary)'
                          : '#FFFFFF',
                    }}
                  >
                    {objective.status === 'victory'
                      ? strings.command.objectiveVictory
                      : objective.status === 'defeat'
                        ? strings.command.objectiveDefeat
                        : `T${world.turn} / T${objective.deadlineTurn}`}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {objective.winConditions.map((cond) => {
                    const met = isConditionMet(world, cond);
                    return (
                      <span
                        key={cond.metricId + cond.op}
                        className="flex items-center gap-1 text-[11px]"
                        style={{
                          color: met ? 'var(--accent-positive)' : 'var(--ink-muted)',
                        }}
                      >
                        {met ? (
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                        ) : (
                          <Circle className="w-3 h-3 shrink-0" />
                        )}
                        <span>{cond.label}</span>
                      </span>
                    );
                  })}
                </div>

                {objective.outcomeSummary && (
                  <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] leading-snug">{objective.outcomeSummary}</span>
                    <button
                      type="button"
                      onClick={onExportPng}
                      className="px-2 py-0.5 rounded border text-[11px] font-medium flex items-center gap-1 cursor-pointer shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-strong)',
                      }}
                    >
                      <ImageDown className="w-3 h-3" />
                      <span>{strings.command.exportPngBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Critical State Anchors Alert Strip */}
            {(() => {
              const criticalStresses = (world.stressAnchors ?? []).filter(
                (s) => s.status === 'critical' || s.status === 'triggered',
              );
              const blockedLanes = (world.sealanes ?? []).filter((l) => !l.active);
              if (criticalStresses.length === 0 && blockedLanes.length === 0) return null;
              const items = [
                ...criticalStresses.map((s) => `${s.name} (${s.pressure}/${s.threshold})`),
                ...blockedLanes.map((l) => l.name),
              ];
              return (
                <div
                  className="px-2.5 py-2 rounded border flex items-start gap-2 text-[11px] leading-snug"
                  style={{
                    backgroundColor: 'var(--accent-signal-soft)',
                    borderColor: 'var(--accent-signal)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <AlertTriangle
                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                    style={{ color: 'var(--accent-signal)' }}
                  />
                  <div className="min-w-0">
                    <span className="font-semibold" style={{ color: 'var(--accent-signal)' }}>
                      {strings.command.criticalAlertPrefix}:{' '}
                    </span>
                    <span>{items.join(' / ')}</span>
                  </div>
                </div>
              );
            })()}

            {latestTurn && (
              <article className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs min-w-0">
                  <span
                    className="font-mono-tabular font-semibold px-2 py-0.5 rounded whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-primary-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {strings.command.turnBadge} {latestTurn.turn} · {latestTurn.date}
                  </span>
                  <span className="truncate min-w-0" style={{ color: 'var(--ink-muted)' }}>
                    {latestTurn.action}
                  </span>
                </div>

                <div className="font-serif-editorial text-[15px] leading-[1.68] whitespace-pre-line max-w-[68ch]">
                  {latestTurn.narrative}
                </div>

                {latestTurn.metricChanges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {latestTurn.metricChanges.map((mc) => (
                      <span
                        key={mc.id}
                        className="text-[11px] font-mono-tabular px-2 py-0.5 rounded border whitespace-nowrap"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: mc.delta > 0 ? 'var(--accent-positive)' : 'var(--accent-signal)',
                        }}
                      >
                        {mc.name} {mc.delta > 0 ? `+${mc.delta}` : mc.delta}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            )}

            {/* Suggested Directives */}
            {world.suggestedActions.length > 0 && (
              <div
                className="pt-3 border-t space-y-2"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div
                  className="text-xs font-medium flex items-center gap-1.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{strings.command.suggestedHeading}</span>
                </div>
                <div className="space-y-1.5">
                  {world.suggestedActions.map((suggestion, i) => (
                    <button
                      key={i}
                      type="button"
                      disabled={isSimulating}
                      onClick={() => setCommandInput(suggestion)}
                      className="w-full text-left px-3 py-2 rounded border text-xs leading-relaxed transition-colors cursor-pointer disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Command Composer */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 p-3 border-t space-y-2"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <textarea
              rows={2}
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={strings.command.inputPlaceholder}
              disabled={isSimulating}
              className="w-full resize-none rounded border px-3 py-2 text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--ink-primary)',
              }}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono-tabular whitespace-nowrap" style={{ color: 'var(--ink-muted)' }}>
                {world.dateUnitHint}
              </span>
              <button
                type="submit"
                disabled={isSimulating || !commandInput.trim()}
                className="px-3.5 py-1.5 rounded text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-opacity whitespace-nowrap"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Play className="w-3.5 h-3.5" />
                <span>
                  {isSimulating
                    ? `${runningStageLabel}${simElapsedSec >= 3 ? ` (${simElapsedSec}s)` : ''}`
                    : strings.command.executeTurn}
                </span>
              </button>
            </div>
          </form>
        </>
      ) : (
        /* Timeline & Snapshot Rollback */
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3">
          {world.timeline.map((entry) => {
            const hasSnapshot = world.snapshots.some((s) => s.turn === entry.turn);
            return (
              <div
                key={entry.id}
                className="p-3 rounded border space-y-1.5"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-semibold whitespace-nowrap">
                    {strings.command.turnBadge} {entry.turn} · {entry.date}
                  </span>
                  {hasSnapshot && (
                    <button
                      type="button"
                      onClick={() => onRollback(entry.turn)}
                      className="px-2 py-0.5 rounded text-[11px] font-medium border flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{strings.command.rollbackBtn}</span>
                    </button>
                  )}
                </div>
                <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  {entry.action}
                </div>
                <p
                  className="font-serif-editorial text-xs leading-relaxed line-clamp-4 m-0"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {entry.narrative}
                </p>
              </div>
            );
          })}

          {world.snapshots.length === 0 && (
            <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--ink-muted)' }}>
              {strings.command.noSnapshots}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
