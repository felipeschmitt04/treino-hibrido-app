/* Gráficos em SVG escritos à mão — nenhuma biblioteca, funciona offline.
   Todas as funções devolvem string de HTML. */

import { escapeHtml, toISO, fromISO, addDays, startOfWeek, MONTHS_ABBR } from "./util.js";

const VW = 320; // largura do viewBox; o SVG estica pra largura do card

/* ---------- barras verticais --------------------------------------------- */

export function barChart(data, { height = 132, fmt = v => v, showLast = true } = {}) {
  if (!data.length || !data.some(d => d.value > 0)) return emptyChart();
  const max = Math.max(...data.map(d => d.value), 1);
  const bottom = 18;
  const top = 14;
  const usable = height - bottom - top;
  const pitch = VW / data.length;
  const bw = Math.min(pitch - 4, 26);

  const bars = data.map((d, i) => {
    const bh = Math.max(d.value > 0 ? 2 : 0, (d.value / max) * usable);
    const x = i * pitch + (pitch - bw) / 2;
    const y = top + usable - bh;
    const dim = i < data.length - 1 && showLast ? "" : "";
    return `<rect class="bar${dim}" x="${x.toFixed(1)}" y="${y.toFixed(1)}"
      width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3"
      opacity="${i === data.length - 1 ? 1 : 0.55}"><title>${escapeHtml(d.label + ": " + fmt(d.value))}</title></rect>`;
  }).join("");

  const step = data.length > 8 ? 3 : 2;
  const labels = data.map((d, i) =>
    i % step === 0 || i === data.length - 1
      ? `<text class="lbl" x="${(i * pitch + pitch / 2).toFixed(1)}" y="${height - 4}"
          text-anchor="middle">${escapeHtml(d.label)}</text>`
      : "").join("");

  return `<svg class="chart" viewBox="0 0 ${VW} ${height}" role="img">
    <line class="grid" x1="0" y1="${top + usable}" x2="${VW}" y2="${top + usable}"/>
    <text class="lbl" x="0" y="9">${escapeHtml(fmt(max))}</text>
    ${bars}${labels}
  </svg>`;
}

/* ---------- linha --------------------------------------------------------- */

export function lineChart(points, { height = 148, fmt = v => String(v), lower = false } = {}) {
  if (points.length === 0) return emptyChart();
  if (points.length === 1) {
    return `<div style="padding:22px 4px;text-align:center;color:var(--muted);font-size:13px">
      Um registro só: <b style="color:var(--text)">${escapeHtml(fmt(points[0].value))}</b>.<br>
      <span style="font-size:12px;color:var(--faint)">A linha aparece a partir do segundo.</span></div>`;
  }

  const vals = points.map(p => p.value);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (max === min) { max += 1; min -= 1; }
  const padY = (max - min) * 0.15;
  min -= padY; max += padY;

  const top = 16, bottom = 20;
  const usable = height - top - bottom;
  const padX = 10;
  const w = VW - padX * 2;
  const x = i => padX + (i / (points.length - 1)) * w;
  const y = v => top + usable - ((v - min) / (max - min)) * usable;

  const line = points.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.value).toFixed(1)).join(" ");
  const area = line + ` L${x(points.length - 1).toFixed(1)} ${top + usable} L${x(0).toFixed(1)} ${top + usable} Z`;

  const dots = points.map((p, i) =>
    `<circle class="pt" cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="${points.length > 20 ? 2 : 3}">
      <title>${escapeHtml(p.label + ": " + fmt(p.value))}</title></circle>`).join("");

  const best = lower ? Math.min(...vals) : Math.max(...vals);

  return `<svg class="chart" viewBox="0 0 ${VW} ${height}" role="img">
    <line class="grid" x1="0" y1="${top + usable}" x2="${VW}" y2="${top + usable}"/>
    <path class="area" d="${area}"/>
    <path class="line" d="${line}"/>
    ${dots}
    <text class="lbl" x="0" y="9">${escapeHtml(fmt(best))} ${lower ? "melhor" : "máx"}</text>
    <text class="lbl" x="0" y="${height - 4}">${escapeHtml(points[0].label)}</text>
    <text class="lbl" x="${VW}" y="${height - 4}" text-anchor="end">${escapeHtml(points[points.length - 1].label)}</text>
  </svg>`;
}

function emptyChart() {
  return `<div style="padding:26px 4px;text-align:center;color:var(--faint);font-size:13px">
    Ainda sem dados aqui.</div>`;
}

/* ---------- calendário anual (estilo GitHub) ------------------------------ */

const CELL = 11, GAP = 3, PITCH = CELL + GAP, GUTTER = 20, HEADER = 15;
const WEEKS = 53;

export function heatmapSVG(index, heatLevel) {
  const thisWeek = startOfWeek(new Date());              // segunda da semana atual
  const start = addDays(thisWeek, -(WEEKS - 1) * 7);     // 52 semanas atrás
  const now = new Date();

  const width = GUTTER + WEEKS * PITCH;
  const height = HEADER + 7 * PITCH;

  let cells = "", months = "";
  let lastMonth = -1;

  for (let w = 0; w < WEEKS; w++) {
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      if (date > now) continue;
      const iso = toISO(date);
      const info = index[iso];
      const lvl = heatLevel(info);
      const x = GUTTER + w * PITCH;
      const y = HEADER + d * PITCH;
      cells += `<rect data-date="${iso}" x="${x}" y="${y}" width="${CELL}" height="${CELL}"
        rx="2.5" fill="${levelColor(lvl)}" style="cursor:pointer">
        <title>${cellTitle(iso, info)}</title></rect>`;
    }
    const first = addDays(start, w * 7);
    if (first.getMonth() !== lastMonth && first.getDate() <= 7) {
      lastMonth = first.getMonth();
      months += `<text class="lbl" x="${GUTTER + w * PITCH}" y="9">${MONTHS_ABBR[lastMonth]}</text>`;
    }
  }

  const rows = [[0, "Seg"], [2, "Qua"], [4, "Sex"]].map(([i, t]) =>
    `<text class="lbl" x="0" y="${HEADER + i * PITCH + CELL - 1.5}" font-size="9">${t}</text>`).join("");

  return `<svg class="chart" id="heatSvg" width="${width}" height="${height}"
    viewBox="0 0 ${width} ${height}" role="img" aria-label="Calendário de treinos">
    ${months}${rows}${cells}</svg>`;
}

export function levelColor(lvl) {
  if (!lvl) return "var(--surface-3)";
  return ["", "rgba(255,91,46,.32)", "rgba(255,91,46,.55)", "rgba(255,91,46,.78)", "rgba(255,91,46,1)"][lvl];
}

function cellTitle(iso, info) {
  const d = fromISO(iso);
  const date = d.getDate() + " " + MONTHS_ABBR[d.getMonth()].toLowerCase();
  if (!info) return date + ": descanso";
  const parts = [];
  if (info.sets) parts.push(info.sets + " séries");
  if (info.km) parts.push(info.km.toFixed(1).replace(".", ",") + " km");
  return date + ": " + (parts.join(" · ") || "treino");
}

export function heatLegend() {
  return `<div class="heat-legend">
    <span>Menos</span>
    ${[0, 1, 2, 3, 4].map(l => `<i class="sq" style="background:${levelColor(l)}"></i>`).join("")}
    <span>Mais</span>
  </div>`;
}

/* ---------- barras horizontais (grupo muscular) --------------------------- */

export function hBars(data, { fmt = v => String(v) } = {}) {
  if (!data.length) return emptyChart();
  const max = Math.max(...data.map(d => d.value), 1);
  return `<div style="display:flex;flex-direction:column;gap:9px">
    ${data.map(d => `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px">
          <span style="font-weight:600">${escapeHtml(d.label)}</span>
          <span class="num" style="color:var(--muted)">${escapeHtml(fmt(d.value))}</span>
        </div>
        <div style="height:7px;border-radius:99px;background:var(--surface-3);overflow:hidden">
          <div style="height:100%;width:${(d.value / max * 100).toFixed(1)}%;
            border-radius:99px;background:${d.color || "var(--accent)"}"></div>
        </div>
      </div>`).join("")}
  </div>`;
}
