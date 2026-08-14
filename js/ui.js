/* Peças de interface reaproveitadas por todas as telas:
   ícones, bottom sheet, toast, confirmação. */

import { escapeHtml } from "./util.js";

/* ---------- DOM ----------------------------------------------------------- */

/** cria um elemento a partir de uma string de HTML */
export function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

export function vibrate(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }

/** texto do usuário é escapado; só <b> e <br> dos textos do plano passam */
export function rich(s) {
  return escapeHtml(s)
    .replace(/&lt;b&gt;/g, "<b>").replace(/&lt;\/b&gt;/g, "</b>")
    .replace(/&lt;br\s*\/?&gt;/g, "<br>");
}

/* ---------- ícones -------------------------------------------------------- */

const PATHS = {
  dumbbell: "M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11",
  calendar: "M4.5 7.5h15v12h-15zM4.5 11.5h15M8.5 4v4M15.5 4v4",
  chart: "M4 19V5M4 19h16M7.5 15.5l3.5-4.5 3 2.5 4.5-6",
  plans: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  gear: "M12 9.4a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2M19.4 13a7.6 7.6 0 000-2l2-1.5-2-3.4-2.3 1a7.6 7.6 0 00-1.7-1L15 3.5h-4l-.4 2.6a7.6 7.6 0 00-1.7 1l-2.3-1-2 3.4L4.6 11a7.6 7.6 0 000 2l-2 1.5 2 3.4 2.3-1a7.6 7.6 0 001.7 1l.4 2.6h4l.4-2.6a7.6 7.6 0 001.7-1l2.3 1 2-3.4z",
  run: "M3 12h4l3 8 4-16 3 8h4",
  plus: "M12 5.5v13M5.5 12h13",
  chevron: "M9.5 6l6 6-6 6",
  back: "M14.5 6l-6 6 6 6",
  down: "M6 9.5l6 6 6-6",
  check: "M5 12.5l4.5 4.5L19 7",
  trash: "M4 7h16M9.5 7V4h5v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  pencil: "M4 20h4L18.5 9.5l-4-4L4 16zM14 6l4 4",
  x: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  play: "M7.5 4.8l12 7.2-12 7.2z",
  pause: "M8.5 5v14M15.5 5v14",
  timer: "M12 8.5V13l3 2M12 21a8 8 0 100-16 8 8 0 000 16M9.5 2.5h5",
  download: "M12 4v11M7.5 10.5l4.5 4.5 4.5-4.5M4 20h16",
  upload: "M12 20V9M7.5 12.5L12 8l4.5 4.5M4 4h16",
  up: "M12 19V6M6.5 11.5L12 6l5.5 5.5",
  arrowdown: "M12 5v13M6.5 12.5L12 18l5.5-5.5",
  flame: "M12 3s5.2 4.4 5.2 9.2a5.2 5.2 0 11-10.4 0c0-1.9 1-3.4 1-3.4s.1 2 1.2 3c0-3.2 3-8.8 3-8.8z",
  copy: "M9 9h11v11H9zM5.5 15H4V4h11v1.5",
  trophy: "M7 4h10v5a5 5 0 01-10 0zM7 6H4.5v1.5A2.5 2.5 0 007 10M17 6h2.5v1.5A2.5 2.5 0 0117 10M12 14v3M8.5 20h7M10 17h4",
  note: "M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4",
  info: "M12 21a9 9 0 100-18 9 9 0 000 18M12 11v5M12 7.6h.01"
};

export function icon(name, size = 20, stroke = 1.75) {
  const d = PATHS[name] || PATHS.info;
  const fill = name === "play" ? "currentColor" : "none";
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}"
    stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

/* ---------- bottom sheet -------------------------------------------------- */

let openSheets = 0;

export function openSheet({ title, body, foot, onClose, closeLabel }) {
  const back = h(`<div class="sheet-back"></div>`);
  const sheet = h(`
    <div class="sheet" role="dialog" aria-modal="true">
      <div class="sheet-grab"></div>
      <div class="sheet-head">
        <h3></h3>
        <button class="iconbtn plain" data-close aria-label="Fechar">${icon("x", 20)}</button>
      </div>
      <div class="sheet-body"></div>
    </div>`);

  sheet.querySelector("h3").textContent = title || "";
  const bodyEl = sheet.querySelector(".sheet-body");
  if (typeof body === "string") bodyEl.innerHTML = body;
  else if (body) bodyEl.appendChild(body);

  if (foot) {
    const f = h(`<div class="sheet-foot"></div>`);
    if (typeof foot === "string") f.innerHTML = foot;
    else f.appendChild(foot);
    sheet.appendChild(f);
  } else if (closeLabel) {
    const f = h(`<div class="sheet-foot"><button class="btn block" data-close>${escapeHtml(closeLabel)}</button></div>`);
    sheet.appendChild(f);
  }

  const host = document.getElementById("sheets");
  host.appendChild(back);
  host.appendChild(sheet);
  if (openSheets++ === 0) document.body.style.overflow = "hidden";

  const api = {
    root: sheet,
    body: bodyEl,
    close() {
      if (!sheet.isConnected) return;
      sheet.remove(); back.remove();
      if (--openSheets <= 0) { openSheets = 0; document.body.style.overflow = ""; }
      if (onClose) onClose();
    }
  };

  back.onclick = api.close;
  sheet.querySelectorAll("[data-close]").forEach(b => (b.onclick = api.close));
  return api;
}

export function confirmSheet({ title, text, confirm = "Confirmar", danger = false }) {
  return new Promise(resolve => {
    let answered = false;
    const foot = h(`
      <div class="sheet-foot">
        <button class="btn" data-no>Cancelar</button>
        <button class="btn ${danger ? "danger" : "solid"}" data-yes>${escapeHtml(confirm)}</button>
      </div>`);
    const s = openSheet({
      title,
      body: `<p style="color:var(--muted);font-size:14px;line-height:1.55;padding:4px 0 12px">${rich(text)}</p>`,
      foot,
      onClose: () => { if (!answered) resolve(false); }
    });
    foot.querySelector("[data-no]").onclick = () => { answered = true; s.close(); resolve(false); };
    foot.querySelector("[data-yes]").onclick = () => { answered = true; s.close(); resolve(true); };
  });
}

/* ---------- toast --------------------------------------------------------- */

export function toast(msg, kind = "", ms = 2600) {
  const el = h(`<div class="toast ${kind}">${rich(msg)}</div>`);
  const host = document.getElementById("toasts");
  host.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity .25s";
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 250);
  }, ms);
}

/* ---------- campos -------------------------------------------------------- */

export function field({ label, name, value = "", type = "text", placeholder = "", hint = "", inputmode }) {
  return `
    <div class="f">
      <label for="f-${name}">${escapeHtml(label)}</label>
      <input id="f-${name}" name="${name}" type="${type}" value="${escapeHtml(value)}"
        placeholder="${escapeHtml(placeholder)}" ${inputmode ? `inputmode="${inputmode}"` : ""}>
      ${hint ? `<span class="hint">${rich(hint)}</span>` : ""}
    </div>`;
}

export function selectField({ label, name, value, options, hint = "" }) {
  return `
    <div class="f">
      <label for="f-${name}">${escapeHtml(label)}</label>
      <select id="f-${name}" name="${name}">
        ${options.map(o => {
          const v = typeof o === "string" ? o : o.value;
          const t = typeof o === "string" ? o : o.label;
          return `<option value="${escapeHtml(v)}" ${v === value ? "selected" : ""}>${escapeHtml(t)}</option>`;
        }).join("")}
      </select>
      ${hint ? `<span class="hint">${rich(hint)}</span>` : ""}
    </div>`;
}
