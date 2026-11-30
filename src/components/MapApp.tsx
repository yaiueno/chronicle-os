import { MapPin, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { UIStrings } from '../i18n/strings';
import type { Language, WorldState } from '../types/world';
import { GeoMapView } from './GeoMapView';

interface MapAppProps {
  world: WorldState;
  language: Language;
  strings: UIStrings;
  isSimulating: boolean;
  onExecuteTurn: (action: string) => void;
  onOpenComms: () => void;
}

const toSvgX = (x: number) => x * 1.24 + 8;
const toSvgY = (y: number) => y * 0.92 + 3;

function TerrainBackdrop({ presetId }: { presetId?: string }) {
  if (presetId === 'pacific-2027') {
    return (
      <g opacity="0.55">
        {/* Stylized Continental Coastline */}
        <path
          d="M 4 4 L 50 4 L 46 22 L 38 35 L 34 52 L 22 66 L 14 82 L 4 86 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.4"
        />
        {/* Stylized Japanese Archipelago */}
        <path
          d="M 88 30 L 114 14 L 122 18 L 106 32 L 90 36 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.4"
        />
        {/* Okinawa / Ryukyu Arc */}
        <path
          d="M 74 37 L 82 35 L 80 41 L 72 42 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.35"
        />
        {/* Taiwan Island */}
        <path
          d="M 57 38 L 63 39 L 61 49 L 56 47 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.38"
        />
        {/* Luzon / Philippines */}
        <path
          d="M 68 62 L 77 63 L 78 78 L 69 76 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.38"
        />
        {/* Malay Peninsula */}
        <path
          d="M 16 74 L 28 74 L 33 88 L 24 91 L 18 82 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.38"
        />
        {/* Marianas / Guam Reef */}
        <circle
          cx={toSvgX(84)}
          cy={toSvgY(65)}
          r="5"
          fill="none"
          stroke="var(--border-subtle)"
          strokeDasharray="1 1.2"
          strokeWidth="0.35"
        />
        {/* Trench Contour */}
        <path
          d="M 96 42 Q 112 58 108 88"
          fill="none"
          stroke="var(--accent-primary)"
          strokeOpacity="0.22"
          strokeWidth="0.5"
          strokeDasharray="2 1.8"
        />
      </g>
    );
  }

  if (presetId === 'meiji-1868') {
    return (
      <g opacity="0.65">
        {/* Ezo / Hokkaido */}
        <path
          d="M 98 10 L 118 8 L 122 20 L 104 23 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.4"
        />
        {/* Honshu Stylized */}
        <path
          d="M 46 60 L 66 52 L 82 36 L 98 25 L 106 28 L 104 48 L 96 56 L 76 58 L 56 68 L 42 66 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.42"
        />
        {/* Shikoku */}
        <path
          d="M 45 68 L 57 67 L 55 75 L 44 74 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.38"
        />
        {/* Kyushu */}
        <path
          d="M 24 66 L 38 66 L 36 82 L 22 78 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-subtle)"
          strokeWidth="0.4"
        />
      </g>
    );
  }

  if (presetId === 'aegis-2089') {
    return (
      <g opacity="0.55">
        {/* Rotating Habitat Cylinder & Structural Rings */}
        <ellipse
          cx="70"
          cy="50"
          rx="48"
          ry="34"
          fill="var(--bg-surface)"
          fillOpacity="0.4"
          stroke="var(--border-strong)"
          strokeWidth="0.45"
        />
        <ellipse
          cx="70"
          cy="50"
          rx="34"
          ry="23"
          fill="none"
          stroke="var(--border-subtle)"
          strokeDasharray="1.6 1.4"
          strokeWidth="0.35"
        />
        <line
          x1="14"
          y1="50"
          x2="126"
          y2="50"
          stroke="var(--accent-primary)"
          strokeOpacity="0.28"
          strokeWidth="0.45"
        />
        <line
          x1="70"
          y1="10"
          x2="70"
          y2="90"
          stroke="var(--accent-primary)"
          strokeOpacity="0.28"
          strokeWidth="0.45"
        />
        {/* Radiator Wings */}
        <rect
          x="104"
          y="22"
          width="14"
          height="16"
          fill="none"
          stroke="var(--accent-signal)"
          strokeOpacity="0.35"
          strokeWidth="0.4"
        />
      </g>
    );
  }

  // Custom world concentric tactical radar backdrop
  return (
    <g opacity="0.45">
      <circle
        cx="70"
        cy="50"
        r="38"
        fill="var(--bg-surface)"
        fillOpacity="0.35"
        stroke="var(--border-subtle)"
        strokeWidth="0.4"
      />
      <circle
        cx="70"
        cy="50"
        r="22"
        fill="none"
        stroke="var(--border-subtle)"
        strokeDasharray="1.4 1.4"
        strokeWidth="0.35"
      />
    </g>
  );
}

export function MapApp({
  world,
  language,
  strings,
  isSimulating,
  onExecuteTurn,
  onOpenComms,
}: MapAppProps) {
  if (world.geoMap) {
    return (
      <GeoMapView
        world={world}
        language={language}
        strings={strings}
        isSimulating={isSimulating}
        onExecuteTurn={onExecuteTurn}
        onOpenComms={onOpenComms}
      />
    );
  }
  return <SchematicMapView world={world} strings={strings} />;
}

function SchematicMapView({ world, strings }: { world: WorldState; strings: UIStrings }) {
  const [selectedId, setSelectedId] = useState<string>(
    () => world.regions.find((r) => r.importance === 'flashpoint')?.id ?? world.regions[0]?.id ?? '',
  );

  useEffect(() => {
    if (!world.regions.some((r) => r.id === selectedId)) {
      setSelectedId(world.regions[0]?.id ?? '');
    }
  }, [world.id, world.regions, selectedId]);

  const selected = world.regions.find((r) => r.id === selectedId) ?? world.regions[0];
  const factionMap = new Map(world.factions.map((f) => [f.id, f]));
  const regionMap = new Map(world.regions.map((r) => [r.id, r]));

  const edges: Array<{ from: string; to: string; x1: number; y1: number; x2: number; y2: number }> = [];
  const seenEdges = new Set<string>();
  for (const r of world.regions) {
    for (const nId of r.neighbors) {
      const target = regionMap.get(nId);
      if (!target) continue;
      const key = [r.id, target.id].sort().join('::');
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
      edges.push({
        from: r.id,
        to: target.id,
        x1: r.x,
        y1: r.y,
        x2: target.x,
        y2: target.y,
      });
    }
  }

  const selectedFaction = selected ? factionMap.get(selected.controllerId) : undefined;

  return (
    <div className="flex flex-col md:flex-row h-full min-h-0">
      {/* SVG Cartographic Viewport */}
      <div
        className="flex flex-col flex-1 min-h-[210px] overflow-hidden border-b md:border-b-0 md:border-r"
        style={{
          backgroundColor: 'var(--map-water)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex-1 min-h-0 relative">
          <svg
            viewBox="0 0 140 100"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full select-none"
            role="img"
            aria-label={world.mapSubtitle}
          >
            {/* Graticule Grid */}
            {[20, 45, 70, 95, 120].map((pos) => (
              <line
                key={`vx-${pos}`}
                x1={pos}
                y1={4}
                x2={pos}
                y2={96}
                stroke="var(--map-grid)"
                strokeWidth="0.32"
                strokeDasharray="1.4 1.4"
              />
            ))}
            {[20, 40, 60, 80].map((pos) => (
              <line
                key={`hy-${pos}`}
                x1={4}
                y1={pos}
                x2={136}
                y2={pos}
                stroke="var(--map-grid)"
                strokeWidth="0.32"
                strokeDasharray="1.4 1.4"
              />
            ))}

            {/* Scenario Topography / Schematic Layer */}
            <TerrainBackdrop presetId={world.presetId} />

            {/* Outer Coordinate Frame */}
            <rect
              x="4"
              y="4"
              width="132"
              height="92"
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="0.4"
            />

            {/* Corridor Connections */}
            {edges.map((edge) => {
              const isHighlighted =
                selected && (edge.from === selected.id || edge.to === selected.id);
              return (
                <line
                  key={`${edge.from}-${edge.to}`}
                  x1={toSvgX(edge.x1)}
                  y1={toSvgY(edge.y1)}
                  x2={toSvgX(edge.x2)}
                  y2={toSvgY(edge.y2)}
                  stroke={isHighlighted ? 'var(--accent-primary)' : 'var(--border-strong)'}
                  strokeWidth={isHighlighted ? '0.75' : '0.42'}
                  strokeDasharray={isHighlighted ? '2.5 1.5' : '1.5 1.1'}
                  className={isHighlighted ? 'map-route-flow' : undefined}
                  opacity={isHighlighted ? 0.92 : 0.65}
                />
              );
            })}

            {/* Region Nodes & Stability Heat Halos */}
            {world.regions.map((region) => {
              const faction = factionMap.get(region.controllerId);
              const fill = faction?.color ?? '#1C4D7A';
              const isSelected = selected?.id === region.id;
              const isUpdated = region.updatedTurn === world.turn && world.turn > 1;
              const isFlashpoint = region.importance === 'flashpoint';
              const radius = region.importance === 'capital' ? 2.5 : 2.0;
              const sx = toSvgX(region.x);
              const sy = toSvgY(region.y);

              const heatColor =
                region.stability < 45
                  ? 'var(--accent-signal)'
                  : region.stability >= 70
                    ? 'var(--accent-positive)'
                    : 'var(--accent-primary)';
              const heatRadius = region.stability < 45 ? 7.5 : 5.2;

              return (
                <g
                  key={region.id}
                  onClick={() => setSelectedId(region.id)}
                  className="cursor-pointer"
                >
                  {/* Stability Heat Halo */}
                  <circle
                    cx={sx}
                    cy={sy}
                    r={heatRadius}
                    fill={heatColor}
                    fillOpacity={region.stability < 45 ? 0.16 : 0.09}
                  />

                  {(isFlashpoint || isUpdated) && (
                    <circle
                      cx={sx}
                      cy={sy}
                      r={radius + 1.5}
                      fill="none"
                      stroke={isUpdated ? 'var(--accent-primary)' : 'var(--accent-signal)'}
                      strokeWidth="0.48"
                      className="map-pulse-ring"
                    />
                  )}

                  {isSelected && (
                    <g>
                      <circle
                        cx={sx}
                        cy={sy}
                        r={radius + 1.8}
                        fill="none"
                        stroke="var(--ink-primary)"
                        strokeWidth="0.55"
                      />
                      <line
                        x1={sx - radius - 3}
                        y1={sy}
                        x2={sx - radius - 1}
                        y2={sy}
                        stroke="var(--ink-primary)"
                        strokeWidth="0.45"
                      />
                      <line
                        x1={sx + radius + 1}
                        y1={sy}
                        x2={sx + radius + 3}
                        y2={sy}
                        stroke="var(--ink-primary)"
                        strokeWidth="0.45"
                      />
                    </g>
                  )}

                  <circle
                    cx={sx}
                    cy={sy}
                    r={radius}
                    fill={fill}
                    stroke="var(--bg-elevated)"
                    strokeWidth="0.6"
                  />

                  <text
                    x={sx}
                    y={sy + radius + 3.6}
                    textAnchor="middle"
                    fontSize="3.1"
                    fontWeight={isSelected ? '700' : '500'}
                    fill="var(--ink-primary)"
                    paintOrder="stroke"
                    stroke="var(--map-water)"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  >
                    {region.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Dedicated Footer Legend Strip */}
        <div
          className="shrink-0 px-3 py-1.5 border-t flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {world.factions.map((f) => (
            <span key={f.id} className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: f.color }}
              />
              <span>{f.shortName}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Sector Inspector */}
      <aside className="w-full md:w-64 lg:w-60 xl:w-68 shrink-0 p-3 overflow-y-auto space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>{strings.map.inspectorTitle}</span>
          </div>
          {selected?.updatedTurn === world.turn && world.turn > 1 && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded font-medium"
              style={{
                backgroundColor: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              {strings.map.updatedBadge}
            </span>
          )}
        </div>

        {selected ? (
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold m-0">{selected.name}</h3>
                {selected.importance === 'flashpoint' && (
                  <ShieldAlert
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: 'var(--accent-signal)' }}
                  />
                )}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                  style={{ backgroundColor: selectedFaction?.color ?? '#1C4D7A' }}
                />
                <span style={{ color: 'var(--ink-muted)' }}>
                  {strings.map.controller}:{' '}
                  <strong style={{ color: 'var(--ink-primary)' }}>
                    {selectedFaction?.name ?? selected.controllerId}
                  </strong>
                </span>
              </div>
            </div>

            {/* Stability meter */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--ink-muted)' }}>{strings.map.stability}</span>
                <span className="font-mono-tabular font-semibold">{selected.stability}%</span>
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${selected.stability}%`,
                    backgroundColor:
                      selected.stability >= 60
                        ? 'var(--accent-positive)'
                        : selected.stability >= 40
                          ? 'var(--accent-primary)'
                          : 'var(--accent-signal)',
                  }}
                />
              </div>
            </div>

            <div
              className="p-2.5 rounded border text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="text-[11px] font-medium mb-1" style={{ color: 'var(--ink-muted)' }}>
                {strings.map.statusNote}
              </div>
              <div>{selected.statusNote}</div>
            </div>

            {/* Connected Nodes */}
            {selected.neighbors.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {strings.map.connections}
                </div>
                <div className="flex flex-wrap gap-1">
                  {selected.neighbors.map((nId) => {
                    const neighbor = regionMap.get(nId);
                    if (!neighbor) return null;
                    return (
                      <button
                        key={nId}
                        type="button"
                        onClick={() => setSelectedId(nId)}
                        className="px-2 py-0.5 rounded border text-[11px] cursor-pointer hover:opacity-80"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        {neighbor.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {strings.map.selectHint}
          </p>
        )}
      </aside>
    </div>
  );
}
