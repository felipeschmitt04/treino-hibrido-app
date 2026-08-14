/* Tela Hoje — onde o treino acontece. */

import {
  DB, activePlan, dayOf, toggleSet, setLoad, sessionLoad,
  setsDoneFor, isSetDone, finishSession, discardSession, staleSession,
  logRun, bestLoad, sessionsOn, setActivePlan
} from "./store.js";
import { finishLine, prLine, runLine } from "./voice.js";
import { planSummary } from "./plan-library.js";
import { JS_DAY_TO_KEY, DAY_KEYS, DAY_NAMES, RUN_TYPES } from "./data.js";
import { h, icon, rich, toast, openSheet, confirmSheet, vibrate, selectField } from "./ui.js";
import {
  todayISO, fmtDate, fmtDateFull, fmtDuration, fmtPace, parseDuration, parseNum,
  fmtNum, fmtVolume, escapeHtml, startOfWeek, toISO, addDays, parseReps
} from "./util.js";
import { start as startRest, showRest } from "./timer.js";

let selected = JS_DAY_TO_KEY[new Date().getDay()];

export const id = "today";
export const tab = { icon: "dumbbell", label: "Hoje" };

export function head() {
  return {
    title: selected === JS_DAY_TO_KEY[new Date().getDay()] ? "Hoje" : DAY_NAMES[selected],
    sub: fmtDateFull(dateForKey(selected)),
    actions: [{ icon: "note", label: "Registrar corrida", onClick: () => openRunSheet() }]
  };
}

const weekStart = () => startOfWeek(new Date());
const dateForKey = k => toISO(addDays(weekStart(), DAY_KEYS.indexOf(k)));

export function render(root, rerender) {
  const plan = activePlan();
  const day = dayOf(plan, selected) || plan.days[0];
  const isLift = day.kind === "lift" && day.exercises.length > 0;
  showRest(isLift);

  const totalSets = day.exercises.reduce((a, e) => a + (e.sets || 3), 0);
  const doneSets = day.exercises.reduce((a, e) => a + setsDoneFor(selected, e.id, e.sets || 3), 0);
  const pct = totalSets ? (doneSets / totalSets) * 100 : 0;

  root.innerHTML = `
    ${staleBanner()}
    ${planPill(plan)}
    <div class="daystrip">${DAY_KEYS.map(dayChip).join("")}</div>

    <div class="hero">
      <div class="eyebrow ${day.kind}">
        <span class="dot"></span>
        <span>${day.kind === "lift" ? "Musculação" : day.kind === "run" ? "Corrida" : "Recuperação"}</span>
        ${day.run && day.kind === "lift" ? `<span style="color:var(--accent)">+ corrida</span>` : ""}
      </div>
      <h2>${escapeHtml(day.title || "—")}</h2>
      ${day.sub ? `<p>${escapeHtml(day.sub)}</p>` : ""}
      ${totalSets ? `
        <div class="progress">
          <div class="track"><div class="fill ${doneSets === totalSets ? "full" : ""}"
            style="width:${pct}%"></div></div>
          <span class="val num">${doneSets}/${totalSets} séries</span>
        </div>` : ""}
    </div>

    ${day.exercises.map(exCard).join("")}
    ${day.run ? runCard(day.run) : ""}
    ${day.note ? `<div class="note"><h3>${escapeHtml(day.note.title)}</h3>${rich(day.note.body)}</div>` : ""}
    ${doneSets > 0 ? `
      <button class="btn ok block" id="finishBtn">${icon("check", 18)} Finalizar treino</button>` : ""}
    ${loggedToday()}
    ${isLift ? `<div class="footnote">
      1ª série a 80% da carga · 2ª a 100% · última no esforço indicado.<br>
      <b>1 RIR</b> = pare com 1 repetição na reserva. <b>Falha</b> = até não sair mais nenhuma limpa.<br>
      Suba a carga quando a última série passar de ~15 reps.</div>` : ""}
  `;

  /* ---- ligações ---- */
  const pill = root.querySelector("#planPill");
  if (pill) pill.onclick = () => openPlanSwitcher();

  root.querySelectorAll("[data-day]").forEach(b => {
    b.onclick = () => { selected = b.dataset.day; rerender(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  });

  root.querySelectorAll("[data-set]").forEach(b => {
    b.onclick = () => {
      const [exId, i] = b.dataset.set.split("|");
      const on = toggleSet(selected, exId, Number(i));
      if (on) { startRest(); vibrate(12); }
    };
  });

  root.querySelectorAll("[data-load]").forEach(inp => {
    inp.oninput = () => setLoad(selected, inp.dataset.load, inp.value);
  });

  const fin = root.querySelector("#finishBtn");
  if (fin) fin.onclick = () => openFinishSheet(doneSets, day);

  const runBtn = root.querySelector("#logRunBtn");
  if (runBtn) runBtn.onclick = () => openRunSheet({ date: dateForKey(selected) });

  root.querySelectorAll("[data-stale]").forEach(b => {
    b.onclick = async () => {
      if (b.dataset.stale === "finish") {
        selected = DB.active.dayKey;
        rerender();
        openFinishSheet(null, dayOf(activePlan(), DB.active.dayKey));
      } else {
        if (await confirmSheet({
          title: "Descartar treino?", danger: true, confirm: "Descartar",
          text: "As séries marcadas nesse treino em aberto serão perdidas. As cargas digitadas continuam salvas."
        })) { discardSession(); toast("Treino descartado"); }
      }
    };
  });
}

/* ---------- pedaços ------------------------------------------------------- */

function planPill(plan) {
  if (DB.plans.length < 2) return "";
  const accent = plan.accent || "var(--accent)";
  return `
    <button id="planPill" style="display:flex;align-items:center;gap:9px;width:100%;
      padding:9px 12px;border-radius:var(--r-md);background:var(--surface);
      border:1px solid var(--line);border-left:3px solid ${accent};text-align:left">
      <span style="font-size:10.5px;font-weight:700;letter-spacing:.1em;
        text-transform:uppercase;color:var(--faint)">Plano</span>
      <span style="flex:1;font-size:13.5px;font-weight:600;white-space:nowrap;
        overflow:hidden;text-overflow:ellipsis">${escapeHtml(plan.name)}</span>
      <span style="color:var(--faint)">${icon("down", 16)}</span>
    </button>`;
}

function openPlanSwitcher() {
  const body = h(`<div class="card"><div class="rows">
    ${DB.plans.map(p => `
      <button class="row" data-pick="${p.id}">
        <span class="row-icon" style="background:${p.accent || "var(--accent)"}1F;
          color:${p.accent || "var(--accent)"}">${icon("plans", 18)}</span>
        <div class="row-main">
          <div class="t">${escapeHtml(p.name)}</div>
          <div class="s">${escapeHtml(p.tagline || planSummary(p))}</div>
        </div>
        ${p.id === DB.activePlanId ? `<span style="color:var(--ok)">${icon("check", 18)}</span>` : ""}
      </button>`).join("")}
  </div></div>`);
  const sheet = openSheet({ title: "Trocar de plano", body, closeLabel: "Fechar" });
  body.querySelectorAll("[data-pick]").forEach(b => {
    b.onclick = () => { setActivePlan(b.dataset.pick); sheet.close(); };
  });
}

function dayChip(k) {
  const plan = activePlan();
  const d = dayOf(plan, k);
  const iso = dateForKey(k);
  const logged = sessionsOn(iso).length > 0;
  const kind = d ? (d.run && d.kind === "lift" ? "lift" : d.kind) : "rest";
  return `<button class="daychip ${iso === todayISO() ? "today" : ""} ${logged ? "logged" : ""}"
    data-day="${k}" data-kind="${kind}" aria-selected="${k === selected}">
    <span class="d">${k}</span><span class="mark"></span></button>`;
}

function exCard(e, i) {
  const sets = e.sets || 3;
  const done = setsDoneFor(selected, e.id, sets);
  const val = sessionLoad(e.id);
  const best = bestLoad(e.id);
  /* só é recorde se já houver histórico pra superar */
  const isPR = best > 0 && parseNum(val) > best;

  /* a progressão 80%/100% é a convenção de hipertrofia; em circuito,
     carry ou prancha ela não quer dizer nada — aí a série é só a série */
  const freeform = /livre/i.test(e.last);
  const setBtns = Array.from({ length: sets }, (_, s) => {
    const last = s === sets - 1;
    const label = freeform ? `${s + 1}ª` : s === 0 ? "1 · 80%" : `${s + 1} · 100%`;
    const txt = last && !freeform ? e.last : e.reps;
    return `<button class="set ${last && /falha/i.test(e.last) ? "tofail" : ""}"
      data-set="${e.id}|${s}" aria-pressed="${isSetDone(selected, e.id, s)}">
      <span class="n">${label}</span><span class="t">${escapeHtml(txt || "")}</span></button>`;
  }).join("");

  return `
    <div class="ex ${done === sets ? "done" : ""}">
      <div class="ex-head">
        <span class="ex-idx">${String(i + 1).padStart(2, "0")}</span>
        <div class="ex-title">
          <h3>${escapeHtml(e.name)}</h3>
          <div class="tags">
            <span class="tag">${escapeHtml(e.group)}</span>
            <span class="tag">${escapeHtml(e.type)}</span>
            <span class="tag ${/falha/i.test(e.last) ? "hard" : ""}">última: ${escapeHtml(e.last)}</span>
            ${isPR ? `<span class="tag pr">recorde</span>` : ""}
          </div>
        </div>
      </div>
      <div class="loadrow">
        <div class="field">
          <label for="ld-${e.id}">Carga</label>
          <input id="ld-${e.id}" data-load="${e.id}" inputmode="decimal"
            placeholder="—" value="${escapeHtml(val)}">
          <span class="unit">kg</span>
        </div>
        ${best ? `<span class="last">melhor ${fmtNum(best)}</span>` : ""}
      </div>
      <div class="sets">${setBtns}</div>
      ${e.why ? `<div class="why">${rich(e.why)}</div>` : ""}
    </div>`;
}

function runCard(run) {
  return `
    <div class="ex is-run">
      <div class="ex-head">
        <span class="ex-idx">${icon("run", 15)}</span>
        <div class="ex-title"><h3>${escapeHtml(run.title)}</h3></div>
      </div>
      ${run.body ? `<div class="why">${rich(run.body)}</div>` : ""}
      <div style="padding:0 13px 13px">
        <button class="btn block" id="logRunBtn">${icon("plus", 17)} Registrar corrida</button>
      </div>
    </div>`;
}

function staleBanner() {
  const s = staleSession();
  if (!s) return "";
  const d = dayOf(activePlan(), s.dayKey);
  return `
    <div class="banner">
      <span style="color:var(--accent)">${icon("info", 20)}</span>
      <span class="t"><b>${escapeHtml(d ? d.title : "Treino")}</b> de
        ${escapeHtml(fmtDate(s.date).toLowerCase())} ficou sem finalizar.</span>
      <button class="btn sm" data-stale="finish">Finalizar</button>
      <button class="iconbtn plain danger" data-stale="discard"
        aria-label="Descartar">${icon("trash", 18)}</button>
    </div>`;
}

function loggedToday() {
  const list = sessionsOn(dateForKey(selected));
  if (!list.length) return "";
  return `
    <div class="card">
      <div class="card-head">${icon("check", 17)}<h3>Registrado neste dia</h3></div>
      <div class="rows">
        ${list.map(s => `
          <div class="row">
            <span class="row-icon ${s.type === "run" ? "run" : ""}">${icon(s.type === "run" ? "run" : "dumbbell", 18)}</span>
            <div class="row-main">
              <div class="t">${escapeHtml(s.type === "run" ? "Corrida " + s.runType : s.title)}</div>
              <div class="s">${s.type === "run"
                ? fmtNum(s.distanceKm) + " km · " + fmtPace(s.paceSec) + " /km"
                : s.setsDone + " séries · " + fmtVolume(s.volumeKg)}</div>
            </div>
            <div class="row-side"><div class="s">${fmtDuration(s.durationSec)}</div></div>
          </div>`).join("")}
      </div>
    </div>`;
}

/* ---------- finalizar treino ---------------------------------------------- */

export function openFinishSheet(doneSets, day) {
  const a = DB.active;
  if (!a) { toast("Nenhum treino em andamento"); return; }
  const mins = Math.max(1, Math.round((Date.now() - a.startedAt) / 60000));

  let volume = 0, sets = 0;
  (day ? day.exercises : []).forEach(e => {
    const n = setsDoneFor(a.dayKey, e.id, e.sets || 3);
    sets += n;
    volume += parseNum(sessionLoad(e.id)) * n * parseReps(e.reps);
  });

  const body = h(`
    <div class="form">
      <div class="tiles">
        <div class="tile"><div class="k">Séries</div><div class="v num">${sets}</div></div>
        <div class="tile"><div class="k">Volume</div><div class="v num">${fmtVolume(volume)}</div></div>
      </div>
      <div class="f2">
        <div class="f"><label for="fDate">Data</label>
          <input id="fDate" type="date" value="${a.date}"></div>
        <div class="f"><label for="fMin">Duração (min)</label>
          <input id="fMin" type="number" inputmode="numeric" value="${mins}"></div>
      </div>
      <div class="f"><label for="fNotes">Como foi</label>
        <textarea id="fNotes" placeholder="Sensação, dores, o que mudar na próxima…"></textarea></div>
      <button class="btn danger block" id="fDiscard">Descartar treino</button>
    </div>`);

  const foot = h(`<div class="sheet-foot">
    <button class="btn" data-close>Voltar</button>
    <button class="btn ok" id="fSave">Salvar treino</button></div>`);

  const sheet = openSheet({ title: "Finalizar treino", body, foot });

  foot.querySelector("#fSave").onclick = () => {
    const min = parseNum(body.querySelector("#fMin").value);
    const res = finishSession({
      date: body.querySelector("#fDate").value || todayISO(),
      notes: body.querySelector("#fNotes").value.trim(),
      durationSec: Math.max(0, min * 60)
    });
    sheet.close();
    if (!res) return;
    vibrate([30, 40, 60]);
    if (res.prs.length) {
      toast(prLine(res.prs), "ok", 4600);
    } else {
      toast(finishLine({ sets, volume, minutes: min }), "ok");
    }
  };

  body.querySelector("#fDiscard").onclick = async () => {
    sheet.close();
    if (await confirmSheet({
      title: "Descartar treino?", danger: true, confirm: "Descartar",
      text: "As séries marcadas somem e nada vai pro histórico."
    })) { discardSession(); toast("Treino descartado"); }
  };
}

/* ---------- registrar corrida --------------------------------------------- */

export function openRunSheet({ date, session } = {}) {
  const s = session || {};
  const body = h(`
    <div class="form">
      <div class="f2">
        <div class="f"><label for="rKm">Distância (km)</label>
          <input id="rKm" inputmode="decimal" placeholder="5,2"
            value="${s.distanceKm ? fmtNum(s.distanceKm) : ""}"></div>
        <div class="f"><label for="rTime">Tempo</label>
          <input id="rTime" inputmode="numeric" placeholder="28:30"
            value="${s.durationSec ? Math.floor(s.durationSec / 60) + ":" + String(s.durationSec % 60).padStart(2, "0") : ""}"></div>
      </div>
      <div class="f"><label>Pace</label>
        <div style="font-size:27px;font-weight:800;letter-spacing:-.03em" class="num" id="rPace">—</div>
        <span class="hint">Calculado sozinho a partir da distância e do tempo.</span></div>
      ${selectField({ label: "Tipo", name: "rType", value: s.runType || "Leve", options: RUN_TYPES })}
      <div class="f"><label for="rDate">Data</label>
        <input id="rDate" type="date" value="${s.date || date || todayISO()}"></div>
      <div class="f"><label for="rNotes">Notas</label>
        <textarea id="rNotes" placeholder="Percurso, clima, como as pernas responderam…">${escapeHtml(s.notes || "")}</textarea></div>
    </div>`);

  const foot = h(`<div class="sheet-foot">
    <button class="btn" data-close>Cancelar</button>
    <button class="btn primary" id="rSave">${session ? "Salvar" : "Registrar"}</button></div>`);

  const sheet = openSheet({ title: session ? "Editar corrida" : "Registrar corrida", body, foot });

  const km = body.querySelector("#rKm");
  const time = body.querySelector("#rTime");
  const pace = body.querySelector("#rPace");
  const paint = () => {
    const d = parseNum(km.value), t = parseDuration(time.value);
    pace.textContent = d > 0 && t > 0 ? fmtPace(t / d) + " /km" : "—";
  };
  km.oninput = time.oninput = paint;
  paint();

  foot.querySelector("#rSave").onclick = () => {
    const d = parseNum(km.value), t = parseDuration(time.value);
    if (!d && !t) { toast("Preencha distância ou tempo", "warn"); return; }
    logRun({
      id: session ? session.id : undefined,
      date: body.querySelector("#rDate").value || todayISO(),
      runType: body.querySelector("[name=rType]").value,
      distanceKm: d,
      durationSec: t,
      notes: body.querySelector("#rNotes").value.trim()
    });
    sheet.close();
    vibrate(20);
    toast(session ? "Corrida atualizada" : runLine(d), "ok");
  };
}
