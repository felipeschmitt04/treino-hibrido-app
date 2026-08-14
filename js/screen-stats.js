/* Tela Progresso — os números do que já foi feito. */

import {
  totals, weeklyStats, loggedExercises, exerciseSeries, runSeries,
  groupVolume, weekStreak, bestLoad
} from "./store.js";
import { barChart, lineChart, hBars } from "./charts.js";
import { icon } from "./ui.js";
import { deloadHint, EMPTY } from "./voice.js";
import {
  fmtVolume, fmtNum, fmtDuration, fmtPace, fmtDate, escapeHtml
} from "./util.js";

export const id = "stats";
export const tab = { icon: "chart", label: "Progresso" };

/* seleções que sobrevivem ao redesenho */
let range = 30;                 // dias
let exId = null;                // exercício do gráfico de carga
let runMetric = "pace";         // pace | dist

export function head() {
  return { title: "Progresso", sub: "Tudo que os registros mostram" };
}

const rangeLabel = () =>
  range === 0 ? "Todo o histórico" : range === 90 ? "Últimos 3 meses" : `Últimos ${range} dias`;

export function render(root, rerender) {
  const t = totals(range);
  const weeks = weeklyStats(12);
  const exs = loggedExercises();
  if (exs.length && !exs.some(e => e.exId === exId)) exId = exs[0].exId;
  const runs = runSeries();
  const groups = groupVolume(range);

  const hint = deloadHint(weekStreak());

  root.innerHTML = `
    ${hint ? `<div class="banner">
      <span style="color:var(--accent)">${icon("flame", 20)}</span>
      <span class="t">${hint}</span></div>` : ""}

    <div class="seg" id="rangeSeg">
      ${[[7, "7 dias"], [30, "30 dias"], [90, "3 meses"], [0, "Tudo"]].map(([v, l]) =>
        `<button data-range="${v}" aria-selected="${range === v}">${l}</button>`).join("")}
    </div>

    <div class="tiles">
      <div class="tile"><div class="k">Treinos</div>
        <div class="v num">${t.total}</div>
        <div class="sub">${t.lift} musculação · ${t.run} corridas</div></div>
      <div class="tile accent"><div class="k">Volume</div>
        <div class="v num">${fmtVolume(t.volume)}</div>
        <div class="sub">${t.sets} séries no total</div></div>
      <div class="tile"><div class="k">Distância</div>
        <div class="v num">${fmtNum(t.km)}<small>km</small></div>
        <div class="sub">${t.run ? "média de " + fmtNum(t.km / t.run) + " km" : "nenhuma corrida"}</div></div>
      <div class="tile ok"><div class="k">Tempo</div>
        <div class="v num">${fmtDuration(t.sec)}</div>
        <div class="sub">${range ? "no período" : "desde o começo"}</div></div>
    </div>

    <div class="card">
      <div class="card-head">${icon("chart", 17)}<h3>Volume por semana</h3></div>
      <div class="card-pad">
        ${barChart(weeks.map(w => ({ label: w.label, value: Math.round(w.volume) })),
          { fmt: v => fmtVolume(v) })}
        <div class="legend"><span>Últimas 12 semanas · carga × séries × repetições.</span></div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">${icon("dumbbell", 17)}<h3>Carga por exercício</h3></div>
      ${exs.length ? `
        <div class="card-pad" style="padding-bottom:6px">
          <div class="pills" id="exPills" style="margin:0;padding:0 0 4px">
            ${exs.slice(0, 14).map(e => `<button class="pill" data-ex="${e.exId}"
              aria-selected="${e.exId === exId}">${escapeHtml(e.name)}</button>`).join("")}
          </div>
        </div>
        <div class="card-pad" style="padding-top:4px">
          ${loadChart(exId)}
        </div>` : `<div class="empty">${EMPTY.exercise}</div>`}
    </div>

    <div class="card">
      <div class="card-head">${icon("run", 17)}<h3>Corridas</h3>
        ${runs.length > 1 ? `<div class="seg" style="flex:0 0 auto" id="runSeg">
          <button data-metric="pace" aria-selected="${runMetric === "pace"}">Pace</button>
          <button data-metric="dist" aria-selected="${runMetric === "dist"}">Km</button>
        </div>` : ""}
      </div>
      <div class="card-pad">
        ${runs.length ? runChart(runs) : `<div class="empty">${EMPTY.runs}</div>`}
      </div>
    </div>

    <div class="card">
      <div class="card-head">${icon("plans", 17)}<h3>Séries por grupo muscular</h3></div>
      <div class="card-pad">
        ${groups.length
          ? hBars(groups.map(g => ({ label: g.group, value: g.sets })), { fmt: v => v + " séries" })
          : `<div class="empty">${EMPTY.groups}</div>`}
        <div class="legend"><span>${rangeLabel()}. Serve pra ver se algum grupo está ficando pra trás.</span></div>
      </div>
    </div>

    <div class="footnote">
      Volume é carga × séries × repetições — serve pra comparar semanas, não pra
      comparar com outra pessoa. Exercícios sem carga (prancha, abdominal) contam
      as séries, mas não somam volume.
    </div>
  `;

  root.querySelectorAll("[data-range]").forEach(b => {
    b.onclick = () => { range = Number(b.dataset.range); rerender(); };
  });
  root.querySelectorAll("[data-ex]").forEach(b => {
    b.onclick = () => { exId = b.dataset.ex; rerender(); };
  });
  root.querySelectorAll("[data-metric]").forEach(b => {
    b.onclick = () => { runMetric = b.dataset.metric; rerender(); };
  });

  const pills = root.querySelector("#exPills");
  const sel = pills && pills.querySelector('[aria-selected="true"]');
  if (sel) sel.scrollIntoView({ inline: "center", block: "nearest" });
}

function loadChart(exId) {
  const series = exerciseSeries(exId).filter(p => p.load > 0);
  if (!series.length) {
    return `<div class="empty">Esse exercício ainda não teve carga registrada.</div>`;
  }
  const first = series[0].load, last = series[series.length - 1].load;
  const delta = last - first;
  const best = bestLoad(exId);

  return `
    ${lineChart(series.map(p => ({ label: fmtDate(p.date, "short"), value: p.load })),
      { fmt: v => fmtNum(v) + " kg" })}
    <div class="legend">
      <span><b style="color:var(--text);margin-right:4px">${fmtNum(last)} kg</b> atual</span>
      <span><b style="color:var(--text);margin-right:4px">${fmtNum(best)} kg</b> recorde</span>
      <span style="color:${delta > 0 ? "var(--ok)" : delta < 0 ? "var(--muted)" : "var(--muted)"}">
        ${delta > 0 ? "+" : ""}${fmtNum(delta)} kg desde o começo</span>
    </div>`;
}

function runChart(runs) {
  const pace = runMetric === "pace";
  const pts = runs
    .filter(r => (pace ? r.paceSec > 0 : r.distanceKm > 0))
    .map(r => ({ label: fmtDate(r.date, "short"), value: pace ? r.paceSec : r.distanceKm }));

  const totalKm = runs.reduce((a, r) => a + r.distanceKm, 0);
  const best = runs.filter(r => r.paceSec > 0).sort((a, b) => a.paceSec - b.paceSec)[0];
  const longest = runs.slice().sort((a, b) => b.distanceKm - a.distanceKm)[0];

  return `
    ${lineChart(pts, {
      fmt: v => (pace ? fmtPace(v) + " /km" : fmtNum(v) + " km"),
      lower: pace
    })}
    <div class="legend">
      <span><b style="color:var(--text);margin-right:4px">${fmtNum(totalKm)} km</b> no histórico</span>
      ${best ? `<span><b style="color:var(--text);margin-right:4px">${fmtPace(best.paceSec)}</b> melhor pace</span>` : ""}
      ${longest ? `<span><b style="color:var(--text);margin-right:4px">${fmtNum(longest.distanceKm)} km</b> mais longa</span>` : ""}
    </div>`;
}
