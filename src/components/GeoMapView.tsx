import {
  Crosshair,
  Flame,
  Layers,
  MessageSquare,
  Minus,
  Play,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Handshake,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { UIStrings } from '../i18n/strings';
import { GEO_FACTION_STYLES } from '../presets/storm1936';
import type { Language, WorldState } from '../types/world';

interface RawGeoFeature {
  type: 'Feature';
  id?: string;
  properties: {
    name?: string;
    name_ja?: string;
    faction?: string;
    controller?: string;
    capital?: string;
    resources?: string;
    defense?: string | number;
    garrison?: string;
    situation?: string;
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
}

interface RawGeoCollection {
  type: 'FeatureCollection';
  features: RawGeoFeature[];
}

interface CompiledFeature {
  id: string;
  props: RawGeoFeature['properties'];
  pathD: string;
  cx: number;
  cy: number;
}

interface GeoMapViewProps {
  world: WorldState;
  language: Language;
  strings: UIStrings;
  isSimulating: boolean;
  onExecuteTurn: (action: string) => void;
  onOpenComms: () => void;
}

const SVG_W = 1000;
const SVG_H = 460;
const LAT_MAX = 82;
const LAT_MIN = -58;

function projectLon(lon: number): number {
  return ((lon + 180) / 360) * SVG_W;
}

function projectLat(lat: number): number {
  const clamped = Math.max(LAT_MIN, Math.min(LAT_MAX, lat));
  return ((LAT_MAX - clamped) / (LAT_MAX - LAT_MIN)) * SVG_H;
}

function compileRing(ring: number[][]): { d: string; area: number; cx: number; cy: number } {
  if (ring.length < 3) return { d: '', area: 0, cx: 0, cy: 0 };
  const parts: string[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < ring.length; i++) {
    const x = projectLon(ring[i][0]);
    const y = projectLat(ring[i][1]);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    parts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  parts.push('Z');
  const area = Math.max(0, (maxX - minX) * (maxY - minY));
  return {
    d: parts.join(' '),
    area,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

function compileFeatures(collection: RawGeoCollection): CompiledFeature[] {
  const result: CompiledFeature[] = [];

  for (const feat of collection.features) {
    const id = feat.id || feat.properties?.name || '';
    if (!id || id === 'ATA') continue;

    const polys =
      feat.geometry.type === 'Polygon'
        ? [feat.geometry.coordinates as number[][][]]
        : (feat.geometry.coordinates as number[][][][]);

    const dParts: string[] = [];
    let bestArea = -1;
    let bestCx = 500;
    let bestCy = 230;

    for (const poly of polys) {
      if (!poly || poly.length === 0) continue;
      for (let rIdx = 0; rIdx < poly.length; rIdx++) {
        const compiled = compileRing(poly[rIdx]);
        if (!compiled.d) continue;
        dParts.push(compiled.d);
        if (rIdx === 0 && compiled.area > bestArea) {
          bestArea = compiled.area;
          bestCx = compiled.cx;
          bestCy = compiled.cy;
        }
      }
    }

    if (dParts.length > 0) {
      result.push({
        id,
        props: feat.properties ?? {},
        pathD: dParts.join(' '),
        cx: bestCx,
        cy: bestCy,
      });
    }
  }

  return result;
}

function buildSealanePath(coords: Array<[number, number]>): string {
  if (coords.length < 2) return '';
  const cmds: string[] = [];
  let prevLon = coords[0][0];
  let prevLat = coords[0][1];
  cmds.push(`M${projectLon(prevLon).toFixed(1)},${projectLat(prevLat).toFixed(1)}`);

  for (let i = 1; i < coords.length; i++) {
    const [lon, lat] = coords[i];
    const diff = lon - prevLon;
    if (Math.abs(diff) > 180) {
      // Split across Pacific antimeridian cleanly
      const distToEdge = diff < 0 ? 180 - prevLon : prevLon + 180;
      const distFromOtherEdge = diff < 0 ? lon + 180 : 180 - lon;
      const ratio = distToEdge / Math.max(1, distToEdge + distFromOtherEdge);
      const midLat = prevLat + (lat - prevLat) * ratio;
      const exitLon = diff < 0 ? 180 : -180;
      const enterLon = diff < 0 ? -180 : 180;
      cmds.push(`L${projectLon(exitLon).toFixed(1)},${projectLat(midLat).toFixed(1)}`);
      cmds.push(`M${projectLon(enterLon).toFixed(1)},${projectLat(midLat).toFixed(1)}`);
    }
    cmds.push(`L${projectLon(lon).toFixed(1)},${projectLat(lat).toFixed(1)}`);
    prevLon = lon;
    prevLat = lat;
  }

  return cmds.join(' ');
}

const FEATURED_LABEL_IDS = new Set([
  'JPN',
  'MNK',
  'CHN_NORTH',
  'YEN',
  'CHN_CENTRAL',
  'CHN_SOUTH',
  'CHN_WEST',
  'IDN_SUMATRA',
  'DEU',
  'DEU_RHINE',
  'GBR',
  'FRA',
  'RUS',
  'ITA',
  'USA',
  'IND',
  'AUS',
]);

const LABEL_OFFSETS: Record<string, { dx?: number; dy?: number; shortJa?: string; shortEn?: string }> = {
  JPN: { dx: 6, dy: -2, shortJa: '日本', shortEn: 'Japan' },
  MNK: { shortJa: '満州国', shortEn: 'Manchukuo' },
  CHN_NORTH: { dy: -2, shortJa: '華北', shortEn: 'N.China' },
  YEN: { dx: -5, dy: 2, shortJa: '延安', shortEn: 'Yan’an' },
  CHN_CENTRAL: { dx: 4, dy: 2, shortJa: '南京・華中', shortEn: 'Nanjing' },
  CHN_SOUTH: { dy: 3, shortJa: '華南', shortEn: 'S.China' },
  CHN_WEST: { dx: -4, shortJa: '重慶', shortEn: 'Chongqing' },
  IDN_SUMATRA: { dx: -4, dy: 2, shortJa: 'パレンバン', shortEn: 'Palembang' },
  DEU: { dx: 4, shortJa: 'ドイツ', shortEn: 'Germany' },
  DEU_RHINE: { dx: -6, dy: 4, shortJa: 'ラインラント', shortEn: 'Rhineland' },
  GBR: { dx: -5, shortJa: '英国', shortEn: 'UK' },
  FRA: { dy: 3, shortJa: '仏', shortEn: 'France' },
  RUS: { dx: -40, dy: 18, shortJa: 'ソ連', shortEn: 'USSR' },
  ITA: { dy: 4, shortJa: '伊', shortEn: 'Italy' },
  USA: { shortJa: '米国', shortEn: 'USA' },
  IND: { shortJa: '英領インド', shortEn: 'India' },
  AUS: { shortJa: '豪州', shortEn: 'Australia' },
};

const FLASHPOINT_IDS = new Set([
  'CHN_NORTH',
  'YEN',
  'DEU_RHINE',
  'IDN_SUMATRA',
  'MNK',
  'ESP',
  'ETH',
]);

const geoJsonCache = new Map<string, CompiledFeature[]>();

export function GeoMapView({
  world,
  language,
  strings,
  isSimulating,
  onExecuteTurn,
  onOpenComms,
}: GeoMapViewProps) {
  const geoCfg = world.geoMap!;
  const [features, setFeatures] = useState<CompiledFeature[]>(
    () => geoJsonCache.get(geoCfg.geojsonUrl) ?? [],
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>('CHN_NORTH');
  const [hoverInfo, setHoverInfo] = useState<{ id: string; label: string; faction: string } | null>(
    null,
  );
  const [overlayMode, setOverlayMode] = useState<'political' | 'tension'>('political');
  const [orderDraft, setOrderDraft] = useState('');

  const [cam, setCam] = useState<{ lon: number; lat: number; zoom: number }>({
    lon: geoCfg.initialCenter[0],
    lat: geoCfg.initialCenter[1],
    zoom: geoCfg.initialZoom,
  });

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origLon: number;
    origLat: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    setCam({
      lon: geoCfg.initialCenter[0],
      lat: geoCfg.initialCenter[1],
      zoom: geoCfg.initialZoom,
    });
  }, [world.id, geoCfg.initialCenter, geoCfg.initialZoom]);

  useEffect(() => {
    let cancelled = false;
    const cached = geoJsonCache.get(geoCfg.geojsonUrl);
    if (cached) {
      setFeatures(cached);
      return;
    }

    fetch(geoCfg.geojsonUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading map`);
        return res.json() as Promise<RawGeoCollection>;
      })
      .then((json) => {
        const compiled = compileFeatures(json);
        geoJsonCache.set(geoCfg.geojsonUrl, compiled);
        if (!cancelled) {
          setFeatures(compiled);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : String(err));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [geoCfg.geojsonUrl]);

  const overrides = world.stateOverrides ?? {};
  const featureMap = useMemo(() => new Map(features.map((f) => [f.id, f])), [features]);
  const selectedFeature = featureMap.get(selectedId) ?? features[0];

  const getEffectiveFaction = (f: CompiledFeature): string =>
    overrides[f.id]?.factionId ?? f.props.faction ?? 'neutral';

  const getDisplayName = (f: CompiledFeature): string =>
    language === 'ja' ? f.props.name_ja || f.props.name || f.id : f.props.name || f.id;

  const viewBox = useMemo(() => {
    const vw = SVG_W / cam.zoom;
    const vh = SVG_H / cam.zoom;
    const cx = projectLon(cam.lon);
    const cy = projectLat(cam.lat);
    const vx = Math.max(0, Math.min(SVG_W - vw, cx - vw / 2));
    const vy = Math.max(0, Math.min(SVG_H - vh, cy - vh / 2));
    return `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`;
  }, [cam]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origLon: cam.lon,
      origLat: cam.lat,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    if (!dragRef.current.moved) return;

    const svgEl = e.currentTarget;
    const rect = svgEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const lonDelta = (-dx / rect.width) * (360 / cam.zoom);
    const latDelta = (dy / rect.height) * ((LAT_MAX - LAT_MIN) / cam.zoom);

    setCam((prev) => ({
      ...prev,
      lon: Math.max(-175, Math.min(175, dragRef.current!.origLon + lonDelta)),
      lat: Math.max(-45, Math.min(72, dragRef.current!.origLat + latDelta)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.22 : 0.82;
    setCam((prev) => ({
      ...prev,
      zoom: Math.max(1, Math.min(8, Number((prev.zoom * factor).toFixed(2)))),
    }));
  };

  const selectState = (id: string) => {
    if (dragRef.current?.moved) return;
    setSelectedId(id);
  };

  const fillTacticalTemplate = (
    kind: 'invade' | 'defend' | 'diplomacy' | 'covert',
  ) => {
    if (!selectedFeature) return;
    const name = getDisplayName(selectedFeature);
    const id = selectedFeature.id;
    const ja = language === 'ja';

    const templates = ja
      ? {
          invade: `【${name}（${id}）侵攻・進駐】主力部隊を展開し、${name}の実効支配を確立する`,
          defend: `【${name}（${id}）防衛・増援】${name}の守備兵力と要塞防備を強化し、国境の安定を固める`,
          diplomacy: `【${name}（${id}）外交・密約】${name}の指導層と停戦・通商協定を交渉し緊張を緩和する`,
          covert: `【${name}（${id}）特務工作】現地協力派を支援し、${name}内部の勢力図を水面下で揺さぶる`,
        }
      : {
          invade: `[${id}] Advance forces into ${name} to establish direct control`,
          defend: `[${id}] Reinforce garrisons and fortify strategic positions across ${name}`,
          diplomacy: `[${id}] Negotiate a bilateral trade and ceasefire accord with ${name} leadership`,
          covert: `[${id}] Conduct covert intelligence and pro-aligned backing inside ${name}`,
        };
    setOrderDraft(templates[kind]);
  };

  const handleExecuteFromDrawer = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = orderDraft.trim();
    if (!cmd || isSimulating) return;
    onExecuteTurn(cmd);
    setOrderDraft('');
  };

  const selectedEffFaction = selectedFeature ? getEffectiveFaction(selectedFeature) : 'neutral';
  const selectedFactionStyle = GEO_FACTION_STYLES[selectedEffFaction] ?? GEO_FACTION_STYLES.neutral;
  const selectedOverride = selectedFeature ? overrides[selectedFeature.id] : undefined;

  return (
    <div className="flex flex-col md:flex-row h-full min-h-0">
      {/* Interactive 187-State Vector Map Viewport */}
      <div
        className="flex flex-col flex-1 min-h-[240px] overflow-hidden border-b md:border-b-0 md:border-r relative"
        style={{
          backgroundColor: 'var(--map-water)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Top Floating Controls: Camera Presets + Overlay + Zoom */}
        <div className="shrink-0 px-2.5 py-1.5 border-b flex items-center justify-between gap-2 flex-wrap"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-1 flex-wrap">
            {(geoCfg.presets ?? []).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCam({ lon: p.lon, lat: p.lat, zoom: p.zoom })}
                className="px-2 py-0.5 rounded border text-[11px] font-medium cursor-pointer hover:opacity-85 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                }}
              >
                {language === 'ja' ? p.labelJa : p.labelEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="flex rounded border overflow-hidden text-[11px]"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <button
                type="button"
                onClick={() => setOverlayMode('political')}
                className="px-2 py-0.5 cursor-pointer flex items-center gap-1 whitespace-nowrap"
                style={{
                  backgroundColor: overlayMode === 'political' ? 'var(--accent-primary)' : 'transparent',
                  color: overlayMode === 'political' ? '#FFFFFF' : 'var(--ink-muted)',
                }}
              >
                <Layers className="w-3 h-3" />
                <span>{strings.map.modePolitical}</span>
              </button>
              <button
                type="button"
                onClick={() => setOverlayMode('tension')}
                className="px-2 py-0.5 cursor-pointer flex items-center gap-1 border-l whitespace-nowrap"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: overlayMode === 'tension' ? 'var(--accent-signal)' : 'transparent',
                  color: overlayMode === 'tension' ? '#FFFFFF' : 'var(--ink-muted)',
                }}
              >
                <Flame className="w-3 h-3" />
                <span>{strings.map.modeTension}</span>
              </button>
            </div>

            <div className="flex items-center rounded border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setCam((c) => ({ ...c, zoom: Math.max(1, Number((c.zoom / 1.35).toFixed(2))) }))}
                className="p-1 hover:opacity-75 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="px-1.5 text-[10px] font-mono-tabular border-x" style={{ borderColor: 'var(--border-subtle)' }}>
                {cam.zoom.toFixed(1)}x
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setCam((c) => ({ ...c, zoom: Math.min(8, Number((c.zoom * 1.35).toFixed(2))) }))}
                className="p-1 hover:opacity-75 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* SVG State Map */}
        <div className="flex-1 min-h-0 relative overflow-hidden">
          {loadError ? (
            <div className="p-4 text-xs" style={{ color: 'var(--accent-signal)' }}>
              {loadError}
            </div>
          ) : (
            <svg
              viewBox={viewBox}
              preserveAspectRatio="xMidYMid slice"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onWheel={handleWheel}
              className="w-full h-full select-none cursor-grab active:cursor-grabbing"
              role="img"
              aria-label={world.mapSubtitle}
            >
              {/* Ocean Graticule */}
              {[-120, -60, 0, 60, 120].map((lon) => (
                <line
                  key={`lon-${lon}`}
                  x1={projectLon(lon)}
                  y1={0}
                  x2={projectLon(lon)}
                  y2={SVG_H}
                  stroke="var(--map-grid)"
                  strokeWidth={0.6 / cam.zoom}
                  strokeDasharray={`${3 / cam.zoom} ${3 / cam.zoom}`}
                />
              ))}
              {[-30, 0, 30, 60].map((lat) => (
                <line
                  key={`lat-${lat}`}
                  x1={0}
                  y1={projectLat(lat)}
                  x2={SVG_W}
                  y2={projectLat(lat)}
                  stroke="var(--map-grid)"
                  strokeWidth={0.6 / cam.zoom}
                  strokeDasharray={`${3 / cam.zoom} ${3 / cam.zoom}`}
                />
              ))}

              {/* 187 State Polygons */}
              {features.map((feat) => {
                const effFaction = getEffectiveFaction(feat);
                const fStyle = GEO_FACTION_STYLES[effFaction] ?? GEO_FACTION_STYLES.neutral;
                const isSelected = selectedFeature?.id === feat.id;
                const ov = overrides[feat.id];
                const isRecentlyTransferred = ov && ov.updatedTurn === world.turn && world.turn > 1;
                const isFlashpoint = FLASHPOINT_IDS.has(feat.id) || Boolean(ov);

                const fillColor =
                  overlayMode === 'tension'
                    ? isFlashpoint
                      ? '#B93815'
                      : effFaction === geoCfg.playerFactionId
                        ? '#1C4D7A'
                        : '#ACA699'
                    : fStyle.color;

                return (
                  <path
                    key={feat.id}
                    d={feat.pathD}
                    fill={fillColor}
                    fillOpacity={isSelected ? 0.96 : overlayMode === 'tension' && !isFlashpoint ? 0.52 : 0.84}
                    stroke={
                      isSelected
                        ? '#FFFFFF'
                        : isRecentlyTransferred
                          ? '#FDE047'
                          : 'var(--bg-desk)'
                    }
                    strokeWidth={
                      (isSelected ? 1.8 : isRecentlyTransferred ? 1.4 : 0.65) /
                      Math.sqrt(cam.zoom)
                    }
                    className="cursor-pointer transition-opacity"
                    onClick={() => selectState(feat.id)}
                    onMouseEnter={() =>
                      setHoverInfo({
                        id: feat.id,
                        label: getDisplayName(feat),
                        faction: language === 'ja' ? fStyle.labelJa : fStyle.labelEn,
                      })
                    }
                    onMouseLeave={() => setHoverInfo(null)}
                  />
                );
              })}

              {/* Sea Lanes */}
              {(world.sealanes ?? []).map((lane) => {
                const d = buildSealanePath(lane.coords);
                if (!d) return null;
                return (
                  <g key={lane.id} pointerEvents="none">
                    <path
                      d={d}
                      fill="none"
                      stroke={lane.active ? '#1C4D7A' : '#B93815'}
                      strokeWidth={1.6 / Math.sqrt(cam.zoom)}
                      strokeDasharray={`${5 / cam.zoom} ${3.5 / cam.zoom}`}
                      strokeOpacity={0.85}
                      className={lane.active ? 'map-route-flow' : undefined}
                    />
                  </g>
                );
              })}

              {/* Strategic Labels */}
              {features
                .filter((f) => FEATURED_LABEL_IDS.has(f.id))
                .map((feat) => {
                  const off = LABEL_OFFSETS[feat.id] ?? {};
                  const labelText =
                    language === 'ja'
                      ? off.shortJa || feat.props.name_ja || feat.id
                      : off.shortEn || feat.props.name || feat.id;
                  const x = feat.cx + (off.dx ?? 0);
                  const y = feat.cy + (off.dy ?? 0);
                  const fontSize = Math.max(3.6, 11 / Math.pow(cam.zoom, 0.72));
                  const isSel = selectedFeature?.id === feat.id;

                  return (
                    <text
                      key={`lbl-${feat.id}`}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      fontSize={fontSize}
                      fontWeight={isSel ? '700' : '600'}
                      fill="var(--ink-primary)"
                      paintOrder="stroke"
                      stroke="var(--bg-surface)"
                      strokeOpacity={0.9}
                      strokeWidth={fontSize * 0.34}
                      strokeLinejoin="round"
                      pointerEvents="none"
                    >
                      {labelText}
                    </text>
                  );
                })}
            </svg>
          )}

          {/* Hover Readout Chip */}
          {hoverInfo && (
            <div
              className="absolute left-2.5 top-2.5 px-2.5 py-1 rounded border text-[11px] pointer-events-none shadow-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <strong>{hoverInfo.label}</strong>
              <span className="ml-1.5 opacity-75">· {hoverInfo.faction}</span>
            </div>
          )}
        </div>

        {/* Footer Faction Legend */}
        <div
          className="shrink-0 px-3 py-1 border-t flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {['japan', 'china_roc', 'cpc', 'uk', 'usa', 'ussr', 'germany', 'dutch', 'neutral'].map(
            (key) => {
              const s = GEO_FACTION_STYLES[key];
              return (
                <span key={key} className="flex items-center gap-1 whitespace-nowrap">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: s.color }}
                  />
                  <span>{language === 'ja' ? s.labelJa : s.labelEn}</span>
                </span>
              );
            },
          )}
        </div>
      </div>

      {/* Right Panel: State Intel & Immediate Order Drawer */}
      <aside className="w-full md:w-72 lg:w-72 xl:w-80 shrink-0 p-2.5 overflow-y-auto flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Crosshair className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span>{strings.map.immediateDesk}</span>
          </div>
          {selectedFeature && (
            <span
              className="font-mono-tabular text-[10px] px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-muted)',
              }}
            >
              {selectedFeature.id}
            </span>
          )}
        </div>

        {selectedFeature ? (
          <>
            <div
              className="p-2 rounded border space-y-1"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[13px] font-bold leading-snug m-0">
                  {getDisplayName(selectedFeature)}
                </h3>
                {selectedOverride && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded font-medium whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-signal-soft)',
                      color: 'var(--accent-signal)',
                    }}
                  >
                    T{selectedOverride.updatedTurn} {strings.map.updatedBadge}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-[11px]">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: selectedFactionStyle.color }}
                />
                <span className="font-medium truncate">
                  {selectedOverride?.controllerName ||
                    selectedFeature.props.controller ||
                    (language === 'ja' ? selectedFactionStyle.labelJa : selectedFactionStyle.labelEn)}
                </span>
              </div>

              <div className="text-[11px] space-y-0.5 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}>
                {selectedFeature.props.resources && (
                  <div className="truncate">
                    <strong style={{ color: 'var(--ink-primary)' }}>{strings.map.resourcesLabel}:</strong>{' '}
                    {selectedFeature.props.resources}
                  </div>
                )}
                {selectedFeature.props.defense !== undefined && (
                  <div className="truncate">
                    <strong style={{ color: 'var(--ink-primary)' }}>{strings.map.defenseLabel}:</strong>{' '}
                    {String(selectedFeature.props.defense)}
                  </div>
                )}
                <div className="line-clamp-2">
                  {selectedOverride?.statusNote || selectedFeature.props.situation}
                </div>
              </div>
            </div>

            {/* 5 Quick Tactical Action Buttons */}
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => fillTacticalTemplate('invade')}
                className="px-2 py-1 rounded border text-[11px] font-semibold flex items-center gap-1 cursor-pointer hover:opacity-85"
                style={{
                  backgroundColor: 'var(--accent-signal-soft)',
                  borderColor: 'var(--accent-signal)',
                  color: 'var(--accent-signal)',
                }}
              >
                <Swords className="w-3 h-3 shrink-0" />
                <span className="truncate">{strings.map.actionInvade}</span>
              </button>

              <button
                type="button"
                onClick={() => fillTacticalTemplate('defend')}
                className="px-2 py-1 rounded border text-[11px] font-semibold flex items-center gap-1 cursor-pointer hover:opacity-85"
                style={{
                  backgroundColor: 'var(--accent-primary-soft)',
                  borderColor: 'var(--accent-primary)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Shield className="w-3 h-3 shrink-0" />
                <span className="truncate">{strings.map.actionDefend}</span>
              </button>

              <button
                type="button"
                onClick={() => fillTacticalTemplate('diplomacy')}
                className="px-2 py-1 rounded border text-[11px] font-semibold flex items-center gap-1 cursor-pointer hover:opacity-85"
                style={{
                  backgroundColor: 'var(--accent-positive-soft)',
                  borderColor: 'var(--accent-positive)',
                  color: 'var(--accent-positive)',
                }}
              >
                <Handshake className="w-3 h-3 shrink-0" />
                <span className="truncate">{strings.map.actionDiplomacy}</span>
              </button>

              <button
                type="button"
                onClick={() => fillTacticalTemplate('covert')}
                className="px-2 py-1 rounded border text-[11px] font-semibold flex items-center gap-1 cursor-pointer hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span className="truncate">{strings.map.actionCovert}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenComms}
              className="w-full px-2.5 py-1 rounded border text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >
              <MessageSquare className="w-3 h-3" />
              <span>{strings.map.actionComms}</span>
            </button>

            {/* Direct Execution Form inside Map Drawer */}
            <form onSubmit={handleExecuteFromDrawer} className="space-y-1 mt-auto pt-0.5">
              <textarea
                rows={2}
                value={orderDraft}
                onChange={(e) => setOrderDraft(e.target.value)}
                placeholder={strings.map.orderPlaceholder}
                disabled={isSimulating}
                className="w-full resize-none rounded border px-2 py-1 text-[11px] leading-snug focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              />
              <button
                type="submit"
                disabled={isSimulating || !orderDraft.trim()}
                className="w-full py-1.5 px-3 rounded text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                <Play className="w-3.5 h-3.5" />
                <span>
                  {isSimulating ? strings.command.runningTurn : strings.map.executeInState}
                </span>
              </button>
            </form>
          </>
        ) : (
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {strings.map.selectHint}
          </p>
        )}
      </aside>
    </div>
  );
}
