import type { Language, ThemeMode, WorldState } from '../types/world';

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): number {
  const chars = Array.from(text);
  let line = '';
  let linesDrawn = 0;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\n') {
      ctx.fillText(line, x, y + linesDrawn * lineHeight);
      linesDrawn++;
      line = '';
      if (linesDrawn >= maxLines) break;
      continue;
    }
    const testLine = line + ch;
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      if (linesDrawn === maxLines - 1) {
        ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, y + linesDrawn * lineHeight);
        linesDrawn++;
        line = '';
        break;
      }
      ctx.fillText(line, x, y + linesDrawn * lineHeight);
      linesDrawn++;
      line = ch;
    } else {
      line = testLine;
    }
  }
  if (line && linesDrawn < maxLines) {
    ctx.fillText(line, x, y + linesDrawn * lineHeight);
    linesDrawn++;
  }
  return y + linesDrawn * lineHeight;
}

/**
 * Render a 1200x675 shareable situation report PNG using HTML5 Canvas.
 */
export function exportReportCardPng(
  world: WorldState,
  theme: ThemeMode,
  lang: Language,
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const night = theme === 'night';
  const bgDesk = night ? '#11161D' : '#E4E0D7';
  const bgSurface = night ? '#18202A' : '#F7F5EF';
  const bgElevated = night ? '#202A37' : '#FFFFFF';
  const bgChrome = night ? '#0D1117' : '#1B232C';
  const inkPrimary = night ? '#E8E5DC' : '#172026';
  const inkMuted = night ? '#93A0AE' : '#5A6570';
  const borderColor = night ? '#2C3745' : '#CEC8BC';
  const accentBlue = night ? '#5B9BD5' : '#1C4D7A';
  const accentSignal = night ? '#E06C4B' : '#B93815';
  const accentPositive = night ? '#4BA882' : '#1F6F50';

  // Background + subtle grid
  ctx.fillStyle = bgDesk;
  ctx.fillRect(0, 0, 1200, 675);
  ctx.strokeStyle = night ? 'rgba(255,255,255,0.04)' : 'rgba(23,32,38,0.05)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < 1200; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 675);
    ctx.stroke();
  }
  for (let gy = 0; gy < 675; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(1200, gy);
    ctx.stroke();
  }

  // Main Card Frame
  ctx.fillStyle = bgSurface;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.fillRect(36, 28, 1128, 619);
  ctx.strokeRect(36, 28, 1128, 619);

  // Header Chrome Bar
  ctx.fillStyle = bgChrome;
  ctx.fillRect(36, 28, 1128, 64);

  ctx.fillStyle = '#F7F5EF';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`ChronicleOS  /  ${world.title}`, 64, 68);

  ctx.fillStyle = '#8FC1EA';
  ctx.font = '600 18px monospace';
  const badgeText = `${world.date}  ·  Turn ${world.turn}`;
  const badgeW = ctx.measureText(badgeText).width;
  ctx.fillText(badgeText, 1136 - badgeW, 67);

  // Objective Status Strip
  if (world.objective) {
    const obj = world.objective;
    const statusColor =
      obj.status === 'victory'
        ? accentPositive
        : obj.status === 'defeat'
          ? accentSignal
          : accentBlue;
    const statusLabel =
      obj.status === 'victory'
        ? lang === 'ja'
          ? '目標達成'
          : 'VICTORY'
        : obj.status === 'defeat'
          ? lang === 'ja'
            ? '危機悪化'
            : 'FAILED'
          : lang === 'ja'
            ? `進行中 (期限 T${obj.deadlineTurn})`
            : `ACTIVE (Due T${obj.deadlineTurn})`;

    ctx.fillStyle = bgElevated;
    ctx.fillRect(64, 112, 1072, 42);
    ctx.strokeStyle = borderColor;
    ctx.strokeRect(64, 112, 1072, 42);

    ctx.fillStyle = statusColor;
    ctx.fillRect(76, 121, 130, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(statusLabel, 86, 138);

    ctx.fillStyle = inkPrimary;
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText(obj.title, 222, 139);
  }

  // 4 Metrics Row
  const metricsTop = world.objective ? 174 : 114;
  const cardW = 256;
  const gap = 16;
  world.metrics.slice(0, 4).forEach((m, i) => {
    const cx = 64 + i * (cardW + gap);
    ctx.fillStyle = bgElevated;
    ctx.fillRect(cx, metricsTop, cardW, 116);
    ctx.strokeStyle = borderColor;
    ctx.strokeRect(cx, metricsTop, cardW, 116);

    ctx.fillStyle = inkMuted;
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(m.name, cx + 16, metricsTop + 26);

    ctx.fillStyle = inkPrimary;
    ctx.font = 'bold 28px monospace';
    ctx.fillText(`${m.value}${m.unit}`, cx + 16, metricsTop + 62);

    if (world.turn > 1) {
      const diff = Number((m.value - m.previousValue).toFixed(1));
      if (diff !== 0) {
        const isGood =
          m.polarity === 'higher_better' ? diff > 0 : m.polarity === 'lower_better' ? diff < 0 : true;
        ctx.fillStyle = isGood ? accentPositive : accentSignal;
        ctx.font = '600 15px monospace';
        ctx.fillText(diff > 0 ? `+${diff}` : `${diff}`, cx + 140, metricsTop + 60);
      }
    }

    // Mini sparkline
    const pts = m.history.length > 0 ? m.history : [m.value];
    const span = Math.max(1, m.max - m.min);
    if (pts.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle =
        m.polarity === 'lower_better' ? accentSignal : m.polarity === 'higher_better' ? accentPositive : accentBlue;
      ctx.lineWidth = 2.5;
      pts.forEach((v, idx) => {
        const px = cx + 16 + (idx / (pts.length - 1)) * (cardW - 32);
        const py = metricsTop + 102 - ((v - m.min) / span) * 26;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }
  });

  // Bottom Left: Latest Turn Narrative & Command
  const bodyTop = metricsTop + 138;
  ctx.fillStyle = bgElevated;
  ctx.fillRect(64, bodyTop, 620, 290);
  ctx.strokeStyle = borderColor;
  ctx.strokeRect(64, bodyTop, 620, 290);

  const latestTurn = world.timeline[0];
  ctx.fillStyle = accentBlue;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(
    `${lang === 'ja' ? '最新指令' : 'LATEST DIRECTIVE'}: ${latestTurn?.action ?? world.subtitle}`,
    84,
    bodyTop + 30,
  );

  ctx.fillStyle = inkPrimary;
  ctx.font = '16px Georgia, serif';
  drawWrappedText(
    ctx,
    latestTurn?.narrative ?? world.premise,
    84,
    bodyTop + 62,
    580,
    25,
    8,
  );

  // Bottom Right: Lead Headline
  ctx.fillStyle = bgElevated;
  ctx.fillRect(704, bodyTop, 432, 290);
  ctx.strokeStyle = borderColor;
  ctx.strokeRect(704, bodyTop, 432, 290);

  const leadNews = world.news[0];
  ctx.fillStyle = leadNews?.severity === 'breaking' ? accentSignal : accentBlue;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(
    `${leadNews?.outlet ?? world.pressName}  ·  ${leadNews?.date ?? world.date}`,
    724,
    bodyTop + 30,
  );

  ctx.fillStyle = inkPrimary;
  ctx.font = 'bold 20px Georgia, serif';
  const afterHeadlineY = drawWrappedText(
    ctx,
    leadNews?.headline ?? world.title,
    724,
    bodyTop + 66,
    392,
    28,
    3,
  );

  ctx.fillStyle = inkMuted;
  ctx.font = '15px system-ui, sans-serif';
  drawWrappedText(
    ctx,
    leadNews?.summary ?? world.premise,
    724,
    afterHeadlineY + 14,
    392,
    23,
    5,
  );

  // Footer
  ctx.fillStyle = inkMuted;
  ctx.font = '12px monospace';
  ctx.fillText(
    `ChronicleOS MIT Open-Source Simulation Snapshot  ·  ${world.era}`,
    64,
    628,
  );

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  const slug =
    world.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'chronicle';
  a.href = url;
  a.download = `${slug}-turn-${world.turn}.png`;
  a.click();
}
