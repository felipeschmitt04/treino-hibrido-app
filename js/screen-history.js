/* Tela Histórico — calendário do ano + tudo que já foi registrado. */

import {
  DB, sortedSessions, sessionsOn, dayIndex, heatLevel,
  deleteSession, weekStreak, totals
} from "./store.js";
import { heatmapSVG, heatLegend } from "./charts.js";
import { h, icon, rich, toast, openSheet, confirmSheet } from "./ui.js";
import {
  fmtDate, fmtDateFull, fmtDuration, fmtPace, fmtNum, fmtVolume,
  escapeHtml, fromISO, MONTHS
} from "./util.js";
import { openRunSheet } from "./screen-today.js";
import { streakLine, EMPTY } from "./voice.js";

export const id = "history";
export const tab = { icon: "calendar", label: "Histórico" };

export function head() {
  const t = totals();
  return {
    title: "Histórico",
    sub: t.total ? `${t.total} sessões registradas` : "Nada registrado ainda"
  };
}

export function render(root, rerender) {
  const sessions = sortedSessions();
  const idx = dayIndex();
  const year = totals(365);

  root.innerHTML = `
    <div class="card">
      <div class="card-head">${icon("calendar", 17)}<h3>Últimas 52 semanas</h3></div>
      <div class="card-pad">
        <div class="heat-wrap" id="heatWrap">${heatmapSVG(idx, heatLevel)}</div>
        ${heatLegend()}
      </div>
    </div>

    <div class="tiles">
      <div class="tile"><div class="k">No ano</div>
        <div class="v num">${year.total}</div>
        <div class="sub">${year.lift} musculação · ${year.run} corridas</div></div>
      <div class="tile accent"><div class="k">Sequência</div>
        <div class="v num">${weekStreak()}</div>
        <div class="sub">${streakLine(weekStreak())}</div></div>
    </div>

    ${sessions.length ? renderList(sessions) : `
      <div class="card"><div class="empty">
        <div class="big">${EMPTY.history.title}</div>
        ${EMPTY.history.body}
      </div></div>`}
  `;

  /* rola o calendário pro fim (semana atual) */
  const wrap = root.querySelector("#heatWrap");
  if (wrap) wrap.scrollLeft = wrap.scrollWidth;

  root.querySelectorAll("#heatSvg rect[data-date]").forEach(r => {
    r.onclick = () => openDay(r.dataset.date, rerender);
  });

  root.querySelectorAll("[data-session]").forEach(b => {
    b.onclick = () => openSessionSheet(b.dataset.session, rerender);
  });
}

function renderList(sessions) {
  let out = "", lastMonth = "";
  for (const s of sessions) {
    const d = fromISO(s.date);
    const mk = d.getFullYear() + "-" + d.getMonth();
    if (mk !== lastMonth) {
      if (lastMonth) out += `</div></div>`;
      lastMonth = mk;
      out += `<div class="daygroup">${MONTHS[d.getMonth()]} ${d.getFullYear()}</div>
        <div class="card"><div class="rows">`;
    }
    out += sessionRow(s);
  }
  return out + (lastMonth ? `</div></div>` : "");
}

function sessionRow(s) {
  const run = s.type === "run";
  return `
    <button class="row" data-session="${s.id}">
      <span class="row-icon ${run ? "run" : ""}">${icon(run ? "run" : "dumbbell", 18)}</span>
      <div class="row-main">
        <div class="t">${escapeHtml(run ? "Corrida " + s.runType : s.title)}</div>
        <div class="s">${fmtDate(s.date, "short")} · ${run
          ? fmtNum(s.distanceKm) + " km · " + fmtPace(s.paceSec) + " /km"
          : s.setsDone + " séries · " + fmtVolume(s.volumeKg)}</div>
      </div>
      <div class="row-side">
        <div class="s">${fmtDuration(s.durationSec)}</div>
      </div>
      <span class="chev">${icon("chevron", 17)}</span>
    </button>`;
}

/* ---------- dia do calendário --------------------------------------------- */

function openDay(iso, rerender) {
  const list = sessionsOn(iso);
  if (!list.length) {
    openSheet({
      title: fmtDateFull(iso),
      body: `<div class="empty">Descanso — nada registrado neste dia.</div>`,
      closeLabel: "Fechar"
    });
    return;
  }
  const body = h(`<div class="card"><div class="rows">
    ${list.map(sessionRow).join("")}</div></div>`);
  const sheet = openSheet({ title: fmtDateFull(iso), body, closeLabel: "Fechar" });
  body.querySelectorAll("[data-session]").forEach(b => {
    b.onclick = () => { sheet.close(); openSessionSheet(b.dataset.session, rerender); };
  });
}

/* ---------- detalhe da sessão --------------------------------------------- */

export function openSessionSheet(sid, rerender) {
  const s = DB.sessions.find(x => x.id === sid);
  if (!s) return;
  const run = s.type === "run";

  const stats = run
    ? [["Distância", fmtNum(s.distanceKm) + " km"], ["Tempo", fmtDuration(s.durationSec)],
       ["Pace", fmtPace(s.paceSec) + " /km"], ["Tipo", s.runType]]
    : [["Séries", s.setsDone], ["Volume", fmtVolume(s.volumeKg)],
       ["Duração", fmtDuration(s.durationSec)], ["Exercícios", s.exercises.length]];

  const body = h(`
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="tiles">
        ${stats.map(([k, v]) => `<div class="tile"><div class="k">${k}</div>
          <div class="v num" style="font-size:21px">${escapeHtml(String(v))}</div></div>`).join("")}
      </div>

      ${!run && s.exercises.length ? `
        <div class="card"><div class="rows">
          ${s.exercises.map(e => `
            <div class="row">
              <div class="row-main">
                <div class="t">${escapeHtml(e.name)}</div>
                <div class="s">${e.setsDone}×${escapeHtml(e.reps)} · ${escapeHtml(e.group)}</div>
              </div>
              <div class="row-side">
                <div class="t">${e.load ? fmtNum(e.load) + " kg" : "—"}</div>
                <div class="s">${e.volumeKg ? fmtVolume(e.volumeKg) : ""}</div>
              </div>
            </div>`).join("")}
        </div></div>` : ""}

      ${s.notes ? `<div class="note"><h3>Notas</h3>${rich(s.notes)}</div>` : ""}

      <div class="btnrow">
        ${run ? `<button class="btn" id="sEdit">${icon("pencil", 17)} Editar</button>` : ""}
        <button class="btn danger" id="sDel">${icon("trash", 17)} Excluir</button>
      </div>
    </div>`);

  const sheet = openSheet({
    title: run ? "Corrida " + s.runType : s.title,
    body, closeLabel: "Fechar"
  });
  sheet.body.insertAdjacentHTML("afterbegin",
    `<p style="color:var(--faint);font-size:12px;margin:-2px 0 12px">${fmtDateFull(s.date)}</p>`);

  const edit = body.querySelector("#sEdit");
  if (edit) edit.onclick = () => { sheet.close(); openRunSheet({ session: s }); };

  body.querySelector("#sDel").onclick = async () => {
    sheet.close();
    if (await confirmSheet({
      title: "Excluir registro?", danger: true, confirm: "Excluir",
      text: "Some do histórico e dos gráficos. Não dá pra desfazer."
    })) { deleteSession(s.id); toast("Registro excluído"); }
  };
}
