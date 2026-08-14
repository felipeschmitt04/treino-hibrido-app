/* Estado do app: planos, sessão em andamento, histórico e estatísticas.
   Tudo vive no localStorage do aparelho — nenhum dado sai daqui. */

import { defaultPlan, DAY_KEYS } from "./data.js";
import {
  uid, toISO, todayISO, fromISO, addDays, startOfWeek, weekKey,
  parseReps, parseNum
} from "./util.js";

const KEY = "treino-hibrido-v2";
const KEY_V1 = "treino-hibrido-v1";

export const DB = {
  version: 2,
  plans: [],
  activePlanId: null,
  active: null,
  sessions: [],
  loads: {},
  settings: { theme: "dark", rest: [90, 120, 60], restIdx: 0 }
};

const listeners = new Set();
export const onChange = fn => listeners.add(fn);

/** grava sem avisar ninguém — para digitação em campo de texto */
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* cota cheia */ }
}
/** grava e redesenha */
export function commit() {
  save();
  listeners.forEach(fn => fn());
}

/* ---------- carga inicial e migração ------------------------------------- */

export function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { }

  if (raw) {
    try { Object.assign(DB, JSON.parse(raw)); } catch (e) { }
  } else {
    seed();
    migrateV1();
    save();
  }

  if (!DB.plans.length) seed();
  if (!DB.plans.some(p => p.id === DB.activePlanId)) DB.activePlanId = DB.plans[0].id;
  if (!DB.settings) DB.settings = { theme: "dark", rest: [90, 120, 60], restIdx: 0 };
  if (!Array.isArray(DB.settings.rest)) DB.settings.rest = [90, 120, 60];
}

function seed() {
  const p = defaultPlan();
  DB.plans = [p];
  DB.activePlanId = p.id;
}

/* v1 guardava só as cargas por posição ("seg-0") e as marcações da semana.
   As cargas são o que importa — é o histórico de quanto ele levantava. */
function migrateV1() {
  let old = null;
  try { old = JSON.parse(localStorage.getItem(KEY_V1) || "null"); } catch (e) { }
  if (!old || !old.loads) return;

  const plan = DB.plans[0];
  let n = 0;
  for (const [k, v] of Object.entries(old.loads)) {
    const val = parseNum(v);
    if (!val) continue;
    const i = k.lastIndexOf("-");
    const day = plan.days.find(d => d.key === k.slice(0, i));
    const exercise = day && day.exercises[parseInt(k.slice(i + 1), 10)];
    if (exercise) { DB.loads[exercise.id] = val; n++; }
  }
  return n;
}

/* ---------- planos -------------------------------------------------------- */

export const activePlan = () =>
  DB.plans.find(p => p.id === DB.activePlanId) || DB.plans[0];

export const planById = id => DB.plans.find(p => p.id === id);

export function dayOf(plan, key) {
  return (plan && plan.days.find(d => d.key === key)) || null;
}

export function findExercise(exId) {
  for (const p of DB.plans)
    for (const d of p.days) {
      const e = d.exercises.find(x => x.id === exId);
      if (e) return e;
    }
  return null;
}

export function addPlan(plan) {
  DB.plans.push(plan);
  commit();
  return plan;
}

export function duplicatePlan(id) {
  const src = planById(id);
  if (!src) return null;
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = uid();
  copy.name = src.name + " (cópia)";
  copy.createdAt = Date.now();
  /* ids novos: senão o histórico do original gruda na cópia */
  copy.days.forEach(d => d.exercises.forEach(e => { e.id = uid(); }));
  DB.plans.push(copy);
  commit();
  return copy;
}

export function deletePlan(id) {
  if (DB.plans.length <= 1) return false;
  DB.plans = DB.plans.filter(p => p.id !== id);
  if (DB.activePlanId === id) DB.activePlanId = DB.plans[0].id;
  commit();
  return true;
}

export function setActivePlan(id) {
  DB.activePlanId = id;
  commit();
}

/* ---------- sessão em andamento ------------------------------------------ */

export function activeSession() { return DB.active; }

export function ensureSession(dayKey) {
  if (!DB.active || DB.active.dayKey !== dayKey || DB.active.planId !== DB.activePlanId) {
    DB.active = {
      planId: DB.activePlanId,
      dayKey,
      date: todayISO(),
      startedAt: Date.now(),
      sets: {},
      loads: {}
    };
  }
  return DB.active;
}

/** sessão aberta que ficou de outro dia — vira aviso na tela */
export function staleSession() {
  const a = DB.active;
  if (!a || a.date === todayISO()) return null;
  return Object.keys(a.sets).some(k => a.sets[k]) ? a : null;
}

export const setKey = (exId, i) => exId + ":" + i;

export function toggleSet(dayKey, exId, i) {
  const s = ensureSession(dayKey);
  const k = setKey(exId, i);
  s.sets[k] = !s.sets[k];
  if (!s.sets[k]) delete s.sets[k];
  commit();
  return !!s.sets[k];
}

export function setLoad(dayKey, exId, value) {
  const s = ensureSession(dayKey);
  s.loads[exId] = value;
  save();
}

export function sessionLoad(exId) {
  const a = DB.active;
  if (a && a.loads[exId] !== undefined && a.loads[exId] !== "") return a.loads[exId];
  return DB.loads[exId] !== undefined ? String(DB.loads[exId]) : "";
}

export function setsDoneFor(dayKey, exId, total) {
  const a = DB.active;
  if (!a || a.dayKey !== dayKey) return 0;
  let n = 0;
  for (let i = 0; i < total; i++) if (a.sets[setKey(exId, i)]) n++;
  return n;
}

export function isSetDone(dayKey, exId, i) {
  const a = DB.active;
  return !!(a && a.dayKey === dayKey && a.sets[setKey(exId, i)]);
}

export function discardSession() {
  DB.active = null;
  commit();
}

/** grava a sessão no histórico. Devolve { record, prs } */
export function finishSession({ date, notes, durationSec } = {}) {
  const a = DB.active;
  if (!a) return null;
  const plan = planById(a.planId) || activePlan();
  const day = dayOf(plan, a.dayKey);
  if (!day) { DB.active = null; commit(); return null; }

  const prs = [];
  const exercises = [];
  let volumeKg = 0, setsDone = 0;

  day.exercises.forEach(e => {
    let done = 0;
    for (let i = 0; i < (e.sets || 3); i++) if (a.sets[setKey(e.id, i)]) done++;
    if (!done) return;
    const load = parseNum(a.loads[e.id] !== undefined ? a.loads[e.id] : DB.loads[e.id]);
    const reps = parseReps(e.reps);
    const vol = load * done * reps;

    /* o primeiro registro de um exercício não é recorde: não há o que superar */
    const prev = bestLoad(e.id);
    if (load > 0 && prev > 0 && load > prev) prs.push({ name: e.name, load });

    exercises.push({
      exId: e.id, name: e.name, group: e.group, type: e.type,
      load, reps: e.reps, setsDone: done, setsTotal: e.sets || 3, volumeKg: vol
    });
    if (load > 0) DB.loads[e.id] = load;
    volumeKg += vol;
    setsDone += done;
  });

  const record = {
    id: uid(),
    type: "lift",
    date: date || a.date || todayISO(),
    planId: plan.id,
    dayKey: a.dayKey,
    title: day.title,
    durationSec: durationSec != null
      ? Math.round(durationSec)
      : Math.max(0, Math.round((Date.now() - a.startedAt) / 1000)),
    notes: notes || "",
    exercises, volumeKg, setsDone
  };

  DB.sessions.push(record);
  DB.active = null;
  commit();
  return { record, prs };
}

/* ---------- corrida ------------------------------------------------------- */

export function logRun({ date, runType, distanceKm, durationSec, notes, id }) {
  const km = parseNum(distanceKm);
  const sec = Math.round(durationSec || 0);
  const rec = {
    id: id || uid(),
    type: "run",
    date: date || todayISO(),
    runType: runType || "Leve",
    distanceKm: km,
    durationSec: sec,
    paceSec: km > 0 && sec > 0 ? sec / km : 0,
    notes: notes || ""
  };
  const i = id ? DB.sessions.findIndex(s => s.id === id) : -1;
  if (i >= 0) DB.sessions[i] = rec; else DB.sessions.push(rec);
  commit();
  return rec;
}

export function deleteSession(id) {
  DB.sessions = DB.sessions.filter(s => s.id !== id);
  commit();
}

export function updateSessionNotes(id, notes) {
  const s = DB.sessions.find(x => x.id === id);
  if (s) { s.notes = notes; commit(); }
}

/* ---------- consultas ----------------------------------------------------- */

export const sortedSessions = () =>
  [...DB.sessions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export function sessionsOn(iso) {
  return DB.sessions.filter(s => s.date === iso);
}

export function bestLoad(exId) {
  let best = 0;
  for (const s of DB.sessions) {
    if (s.type !== "lift") continue;
    for (const e of s.exercises) if (e.exId === exId && e.load > best) best = e.load;
  }
  return best;
}

/** {iso: {sets, km, volume, lift, run}} — base do calendário e dos gráficos */
export function dayIndex() {
  const map = {};
  for (const s of DB.sessions) {
    const d = map[s.date] || (map[s.date] = { sets: 0, km: 0, volume: 0, lift: 0, run: 0 });
    if (s.type === "lift") {
      d.lift++; d.sets += s.setsDone || 0; d.volume += s.volumeKg || 0;
    } else {
      d.run++; d.km += s.distanceKm || 0;
    }
  }
  return map;
}

/** 0 a 4 — intensidade da célula do calendário */
export function heatLevel(d) {
  if (!d || (!d.lift && !d.run)) return 0;
  const score = (d.sets || 0) / 7 + (d.km || 0) / 3;
  if (score >= 5) return 4;
  if (score >= 3.2) return 3;
  if (score >= 1.6) return 2;
  return 1;
}

/** últimas n semanas: [{key, label, volume, sets, km, sessions}] */
export function weeklyStats(n = 12) {
  const out = [];
  const thisWeek = startOfWeek(new Date());
  for (let i = n - 1; i >= 0; i--) {
    const start = addDays(thisWeek, -7 * i);
    const key = toISO(start);
    out.push({
      key, start,
      label: start.getDate() + "/" + (start.getMonth() + 1),
      volume: 0, sets: 0, km: 0, sessions: 0, runs: 0
    });
  }
  const byKey = Object.fromEntries(out.map(w => [w.key, w]));
  for (const s of DB.sessions) {
    const w = byKey[weekKey(fromISO(s.date))];
    if (!w) continue;
    w.sessions++;
    if (s.type === "lift") { w.volume += s.volumeKg || 0; w.sets += s.setsDone || 0; }
    else { w.km += s.distanceKm || 0; w.runs++; }
  }
  return out;
}

/** exercícios que já apareceram no histórico, mais recentes primeiro */
export function loggedExercises() {
  const map = new Map();
  for (const s of sortedSessions()) {
    if (s.type !== "lift") continue;
    for (const e of s.exercises) {
      if (!map.has(e.exId)) map.set(e.exId, { exId: e.exId, name: e.name, group: e.group, count: 0 });
      map.get(e.exId).count++;
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

/** evolução de um exercício: [{date, load, volume, setsDone}] em ordem */
export function exerciseSeries(exId) {
  const out = [];
  for (const s of DB.sessions) {
    if (s.type !== "lift") continue;
    for (const e of s.exercises)
      if (e.exId === exId) out.push({ date: s.date, load: e.load, volume: e.volumeKg, setsDone: e.setsDone });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function runSeries() {
  return DB.sessions
    .filter(s => s.type === "run" && s.distanceKm > 0)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** volume por grupo muscular nos últimos n dias */
export function groupVolume(days = 28) {
  const from = days ? toISO(addDays(new Date(), -days)) : "0000-00-00";
  const map = {};
  for (const s of DB.sessions) {
    if (s.type !== "lift" || s.date < from) continue;
    for (const e of s.exercises) {
      const g = map[e.group] || (map[e.group] = { group: e.group, sets: 0, volume: 0 });
      g.sets += e.setsDone; g.volume += e.volumeKg;
    }
  }
  return Object.values(map).sort((a, b) => b.sets - a.sets);
}

/** semanas consecutivas com pelo menos um treino, contando de trás pra frente */
export function weekStreak() {
  const weeks = new Set(DB.sessions.map(s => weekKey(fromISO(s.date))));
  if (!weeks.size) return 0;
  let n = 0;
  let cur = startOfWeek(new Date());
  /* a semana corrente ainda pode estar vazia sem quebrar a sequência */
  if (!weeks.has(toISO(cur))) cur = addDays(cur, -7);
  while (weeks.has(toISO(cur))) { n++; cur = addDays(cur, -7); }
  return n;
}

export function totals(days) {
  const from = days ? toISO(addDays(new Date(), -days)) : "0000-00-00";
  let lift = 0, run = 0, volume = 0, km = 0, sets = 0, sec = 0;
  for (const s of DB.sessions) {
    if (s.date < from) continue;
    if (s.type === "lift") {
      lift++; volume += s.volumeKg || 0; sets += s.setsDone || 0; sec += s.durationSec || 0;
    } else {
      run++; km += s.distanceKm || 0; sec += s.durationSec || 0;
    }
  }
  return { lift, run, volume, km, sets, sec, total: lift + run };
}

/* ---------- backup -------------------------------------------------------- */

export function exportJSON() {
  return JSON.stringify({ ...DB, exportedAt: new Date().toISOString() }, null, 2);
}

export function importJSON(text) {
  const data = JSON.parse(text);
  if (!data || !Array.isArray(data.plans) || !Array.isArray(data.sessions))
    throw new Error("Arquivo não parece um backup do Treino Híbrido.");
  DB.plans = data.plans;
  DB.sessions = data.sessions;
  DB.loads = data.loads || {};
  DB.activePlanId = data.activePlanId || data.plans[0].id;
  DB.active = data.active || null;
  DB.settings = Object.assign({ theme: "dark", rest: [90, 120, 60], restIdx: 0 }, data.settings || {});
  commit();
  return { plans: DB.plans.length, sessions: DB.sessions.length };
}

export function resetAll() {
  DB.plans = []; DB.sessions = []; DB.loads = {}; DB.active = null;
  seed();
  commit();
}

export { DAY_KEYS };
