import type { UIStrings } from '../i18n/strings';
import type { MetricDef, WorldState } from '../types/world';

interface MetricsAppProps {
  world: WorldState;
  strings: UIStrings;
}

function Sparkline({ metric }: { metric: MetricDef }) {
  const w = 180;
  const h = 44;
  const pad = 4;
  const pts = metric.history.length > 0 ? metric.history : [metric.value];
  const span = Math.max(1, metric.max - metric.min);

  const coords = pts.map((v, i) => {
    const x = pts.length === 1 ? w / 2 : pad + (i / (pts.length - 1)) * (w - pad * 2);
    const ratio = (v - metric.min) / span;
    const y = h - pad - ratio * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const strokeColor =
    metric.polarity === 'lower_better'
      ? 'var(--accent-signal)'
      : metric.polarity === 'higher_better'
        ? 'var(--accent-positive)'
        : 'var(--accent-primary)';

  const last = coords[coords.length - 1]?.split(',') ?? ['0', '0'];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-11 overflow-visible">
      <line
        x1={pad}
        y1={h / 2}
        x2={w - pad}
        y2={h / 2}
        stroke="var(--border-subtle)"
        strokeDasharray="2 2"
        strokeWidth="1"
      />
      {coords.length > 1 && (
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={coords.join(' ')}
        />
      )}
      <circle cx={Number(last[0])} cy={Number(last[1])} r="3" fill={strokeColor} />
    </svg>
  );
}

export function MetricsApp({ world, strings }: MetricsAppProps) {
  const showTurnDeltas = world.turn > 1;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-5">
      {/* Core Indicators */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
          {strings.metrics.indicatorsHeading}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {world.metrics.map((m) => {
            const diff = Number((m.value - m.previousValue).toFixed(1));
            const isGood =
              m.polarity === 'higher_better'
                ? diff > 0
                : m.polarity === 'lower_better'
                  ? diff < 0
                  : true;
            return (
              <div
                key={m.id}
                className="p-3 rounded border space-y-2"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold">{m.name}</span>
                  <div className="flex items-baseline gap-1.5 font-mono-tabular">
                    <span className="text-lg font-bold">
                      {m.value}
                      {m.unit}
                    </span>
                    {!showTurnDeltas ? (
                      <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {strings.metrics.initialValue}
                      </span>
                    ) : (
                      diff !== 0 && (
                        <span
                          className="text-xs font-medium"
                          style={{
                            color:
                              m.polarity === 'neutral'
                                ? 'var(--ink-muted)'
                                : isGood
                                  ? 'var(--accent-positive)'
                                  : 'var(--accent-signal)',
                          }}
                        >
                          {diff > 0 ? `+${diff}` : diff}
                        </span>
                      )
                    )}
                  </div>
                </div>

                <Sparkline metric={m} />

                <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  <span className="truncate">{m.description}</span>
                  <span className="font-mono-tabular shrink-0 ml-2">
                    {m.min}..{m.max}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Factions */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
          {strings.metrics.factionsHeading}
        </h3>
        <div className="space-y-2.5">
          {world.factions.map((f) => {
            const relPct = Math.round(((f.relation + 100) / 200) * 100);
            return (
              <div
                key={f.id}
                className="p-3 rounded border space-y-2"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: f.color }}
                    />
                    <span className="text-sm font-semibold truncate">{f.name}</span>
                  </div>
                  <span className="text-xs font-mono-tabular shrink-0" style={{ color: 'var(--ink-muted)' }}>
                    {strings.metrics.power}: {f.power}
                  </span>
                </div>

                <p className="text-xs m-0" style={{ color: 'var(--ink-muted)' }}>
                  {f.stanceNote}
                </p>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono-tabular">
                    <span style={{ color: 'var(--ink-muted)' }}>{strings.metrics.relation}</span>
                    <span>{f.relation >= 0 ? `+${f.relation}` : f.relation}</span>
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden relative"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${relPct}%`,
                        backgroundColor:
                          f.relation >= 15
                            ? 'var(--accent-positive)'
                            : f.relation <= -15
                              ? 'var(--accent-signal)'
                              : 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Domestic Factions & Coup Risk */}
      {world.domesticFactions && world.domesticFactions.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
            {strings.metrics.domesticFactionsHeading}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {world.domesticFactions.map((df) => {
              const riskColor =
                df.coupRisk === 'critical'
                  ? 'var(--accent-signal)'
                  : df.coupRisk === 'warning'
                    ? '#D97706'
                    : 'var(--accent-positive)';
              return (
                <div
                  key={df.id}
                  className="p-3 rounded border space-y-1.5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor:
                      df.coupRisk === 'critical'
                        ? 'var(--accent-signal)'
                        : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{df.name}</span>
                    <span
                      className="text-[10px] font-mono-tabular font-semibold px-1.5 py-0.5 rounded shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        color: riskColor,
                      }}
                    >
                      {strings.metrics.coupRiskLabels[df.coupRisk]}
                    </span>
                  </div>
                  <p className="text-[11px] m-0 leading-snug" style={{ color: 'var(--ink-muted)' }}>
                    {df.stance}
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono-tabular">
                      <span style={{ color: 'var(--ink-muted)' }}>{strings.metrics.loyaltyLabel}</span>
                      <span>{df.loyalty}%</span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(0, Math.min(100, df.loyalty))}%`,
                          backgroundColor: riskColor,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Accumulating Stress Anchors */}
      {world.stressAnchors && world.stressAnchors.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
            {strings.metrics.stressHeading}
          </h3>
          <div className="space-y-2">
            {world.stressAnchors.map((sa) => {
              const pct = Math.max(
                0,
                Math.min(100, Math.round((sa.pressure / Math.max(1, sa.threshold)) * 100)),
              );
              const isAlert = sa.status === 'critical' || sa.status === 'triggered';
              const barColor = isAlert
                ? 'var(--accent-signal)'
                : sa.status === 'resolved'
                  ? 'var(--accent-positive)'
                  : sa.status === 'dormant'
                    ? 'var(--accent-primary)'
                    : '#D97706';
              return (
                <div
                  key={sa.id}
                  className="p-3 rounded border space-y-1.5"
                  style={{
                    backgroundColor: isAlert ? 'var(--accent-signal-soft)' : 'var(--bg-elevated)',
                    borderColor: isAlert ? 'var(--accent-signal)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{sa.name}</span>
                    <span
                      className="text-[11px] font-mono-tabular font-semibold shrink-0"
                      style={{ color: barColor }}
                    >
                      {sa.pressure} / {sa.threshold}
                    </span>
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                  <p className="text-[11px] m-0" style={{ color: 'var(--ink-muted)' }}>
                    {sa.mitigationHint}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Maritime Sealanes */}
      {world.sealanes && world.sealanes.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
            {strings.metrics.sealanesHeading}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {world.sealanes.map((lane) => (
              <div
                key={lane.id}
                className="p-3 rounded border space-y-1.5"
                style={{
                  backgroundColor: lane.active ? 'var(--bg-elevated)' : 'var(--accent-signal-soft)',
                  borderColor: lane.active ? 'var(--border-subtle)' : 'var(--accent-signal)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{lane.name}</span>
                  <span
                    className="text-[10px] font-mono-tabular font-semibold px-1.5 py-0.5 rounded shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: lane.active ? 'var(--accent-positive)' : 'var(--accent-signal)',
                    }}
                  >
                    {lane.active ? strings.metrics.activeLane : strings.metrics.blockedLane}
                  </span>
                </div>
                <div className="text-[11px] font-mono-tabular" style={{ color: 'var(--accent-primary)' }}>
                  {lane.supplyLabel}
                </div>
                <p className="text-[11px] m-0 leading-snug" style={{ color: 'var(--ink-muted)' }}>
                  {lane.statusDesc}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* National Projects */}
      {world.nationalProjects && world.nationalProjects.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-semibold m-0" style={{ color: 'var(--ink-muted)' }}>
            {strings.metrics.projectsHeading}
          </h3>
          <div className="space-y-2">
            {world.nationalProjects.map((proj) => {
              const done = proj.status === 'completed' || proj.monthsRemaining <= 0;
              const pct = done
                ? 100
                : Math.max(
                    0,
                    Math.min(
                      100,
                      Math.round(
                        ((proj.totalMonths - proj.monthsRemaining) / Math.max(1, proj.totalMonths)) * 100,
                      ),
                    ),
                  );
              return (
                <div
                  key={proj.id}
                  className="p-3 rounded border space-y-1.5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: done ? 'var(--accent-positive)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{proj.name}</span>
                    <span
                      className="text-[11px] font-mono-tabular font-semibold shrink-0"
                      style={{
                        color: done ? 'var(--accent-positive)' : 'var(--accent-primary)',
                      }}
                    >
                      {done
                        ? strings.metrics.completedLabel
                        : `${proj.monthsRemaining}${strings.metrics.monthsRemainingUnit}`}
                    </span>
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: done ? 'var(--accent-positive)' : 'var(--accent-primary)',
                      }}
                    />
                  </div>
                  <p className="text-[11px] m-0" style={{ color: 'var(--ink-muted)' }}>
                    {proj.benefit}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
