/* Utilidades: ids, datas, formatação. Sem estado. */

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- datas ---------------------------------------------------------
   Tudo em horário local. Nunca usar toISOString(), que desloca pro UTC e
   troca o dia de quem treina de noite.                                     */

export const pad2 = n => String(n).padStart(2, "0");

export function toISO(d) {
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}

export function fromISO(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const todayISO = () => toISO(new Date());

export function addDays(d, n) {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

/* segunda-feira da semana da data */
export function startOfWeek(d) {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return addDays(c, -((c.getDay() + 6) % 7));
}

export const weekKey = d => toISO(startOfWeek(d));

export function daysBetween(a, b) {
  const ms = fromISO(b) - fromISO(a);
  return Math.round(ms / 86400000);
}

export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const WEEKDAYS_ABBR = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const MONTHS_ABBR = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

/* "13 de agosto" · "13 ago" · "Hoje" / "Ontem" quando cabe */
export function fmtDate(iso, style = "long") {
  const d = fromISO(iso);
  const t = todayISO();
  if (style !== "raw") {
    if (iso === t) return "Hoje";
    if (daysBetween(iso, t) === 1) return "Ontem";
  }
  if (style === "short") return d.getDate() + " " + MONTHS_ABBR[d.getMonth()].toLowerCase();
  return d.getDate() + " de " + MONTHS[d.getMonth()].toLowerCase();
}

export function fmtDateFull(iso) {
  const d = fromISO(iso);
  return WEEKDAYS[d.getDay()] + ", " + d.getDate() + " de " + MONTHS[d.getMonth()].toLowerCase();
}

/* ---------- números e tempo ---------------------------------------------- */

/* 1:30 — para o cronômetro */
export function fmtClock(sec) {
  sec = Math.max(0, Math.round(sec));
  return Math.floor(sec / 60) + ":" + pad2(sec % 60);
}

/* 48 min · 1h12 — para duração de sessão */
export function fmtDuration(sec) {
  if (!sec || sec < 60) return Math.round(sec || 0) + "s";
  const m = Math.round(sec / 60);
  if (m < 60) return m + " min";
  return Math.floor(m / 60) + "h" + (m % 60 ? pad2(m % 60) : "");
}

/* 5:29 /km */
export function fmtPace(secPerKm) {
  if (!secPerKm || !isFinite(secPerKm)) return "—";
  return Math.floor(secPerKm / 60) + ":" + pad2(Math.round(secPerKm % 60));
}

/* aceita "28:30", "28m30", "28.5" (minutos) e devolve segundos */
export function parseDuration(str) {
  if (!str) return 0;
  const s = String(str).trim().replace(",", ".");
  if (s.includes(":")) {
    const p = s.split(":").map(x => parseFloat(x) || 0);
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
  }
  const n = parseFloat(s);
  return isNaN(n) ? 0 : Math.round(n * 60);
}

export function parseNum(v) {
  if (v === null || v === undefined || v === "") return 0;
  const n = parseFloat(String(v).replace(",", "."));
  return isNaN(n) ? 0 : n;
}

/* "12" → 12 · "10 /perna" → 10 · "30-45s" → 30 · "" → 0 */
export function parseReps(v) {
  const m = String(v || "").match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

/* Sempre com unidade: 940 → "940 kg" · 12500 → "12,5 t" */
export function fmtVolume(kg) {
  if (!kg) return "0 kg";
  if (kg >= 10000) return Math.round(kg / 1000) + " t";
  if (kg >= 1000) return (kg / 1000).toFixed(1).replace(".", ",") + " t";
  return Math.round(kg) + " kg";
}

export function fmtNum(n, dec = 1) {
  return Number(n).toFixed(dec).replace(".", ",").replace(/,0$/, "");
}

export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/* Os textos do plano guardam <b> e <br>. No editor eles viram texto puro,
   e o que o usuário escrever volta com as quebras de linha preservadas. */
export function htmlToText(s) {
  return String(s || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?b>/gi, "");
}

export function textToHtml(s) {
  return String(s || "").trim().replace(/\n/g, "<br>");
}

export function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
