/* Boot, roteador e barra superior. */

import { load, onChange } from "./store.js";
import { icon } from "./ui.js";
import { initRest, showRest } from "./timer.js";
import { applyTheme, openSettings } from "./settings.js";

import * as today from "./screen-today.js";
import * as history from "./screen-history.js";
import * as stats from "./screen-stats.js";
import * as plans from "./screen-plans.js";

const SCREENS = [today, history, stats, plans];
let current = today;

const $topbar = document.getElementById("topbar");
const $screen = document.getElementById("screen");
const $tabbar = document.getElementById("tabbar");

function buildTabs() {
  $tabbar.innerHTML = SCREENS.map(s => `
    <button class="tab" data-go="${s.id}" role="tab">
      ${icon(s.tab.icon, 21)}<span>${s.tab.label}</span>
    </button>`).join("");
  $tabbar.querySelectorAll("[data-go]").forEach(b => {
    b.onclick = () => {
      const next = SCREENS.find(s => s.id === b.dataset.go);
      if (next === current && next.resetView) next.resetView();
      current = next;
      if (current !== today) showRest(false);
      window.scrollTo({ top: 0 });
      render();
    };
  });
}

function render() {
  const head = current.head ? current.head() : { title: "" };

  $topbar.innerHTML = `
    <div class="topbar-row">
      ${head.back ? `<button class="iconbtn" id="backBtn" aria-label="Voltar">${icon("back", 19)}</button>` : ""}
      <div class="topbar-title">
        <h1>${head.title}</h1>
        ${head.sub ? `<div class="sub">${head.sub}</div>` : ""}
      </div>
      ${(head.actions || []).map((a, i) =>
        `<button class="iconbtn" data-act="${i}" aria-label="${a.label || ""}">${icon(a.icon, 19)}</button>`).join("")}
      <button class="iconbtn" id="gearBtn" aria-label="Ajustes">${icon("gear", 19)}</button>
    </div>`;

  const back = $topbar.querySelector("#backBtn");
  if (back) back.onclick = () => { head.back(); render(); };
  $topbar.querySelector("#gearBtn").onclick = openSettings;
  $topbar.querySelectorAll("[data-act]").forEach(b => {
    b.onclick = () => head.actions[Number(b.dataset.act)].onClick();
  });

  $tabbar.querySelectorAll("[data-go]").forEach(b =>
    b.setAttribute("aria-selected", b.dataset.go === current.id));

  current.render($screen, render);
}

/* sombra na barra superior só depois de rolar */
addEventListener("scroll", () => {
  $topbar.classList.toggle("scrolled", window.scrollY > 4);
}, { passive: true });

/* ---------- start --------------------------------------------------------- */

load();
applyTheme();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
initRest();
buildTabs();
render();
onChange(render);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => { }));
}
