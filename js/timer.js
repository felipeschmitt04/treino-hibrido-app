/* Cronômetro de descanso. Vive fora das telas porque a barra flutua
   por cima de tudo e não pode reiniciar a cada redesenho. */

import { DB, save } from "./store.js";
import { fmtClock } from "./util.js";
import { icon, vibrate } from "./ui.js";

let bar, clockEl, lenEl, playEl;
let left = 0, endAt = 0, tick = null;

const lens = () => DB.settings.rest;
const len = () => lens()[DB.settings.restIdx % lens().length];

export function initRest() {
  bar = document.getElementById("restbar");
  bar.innerHTML = `
    <span class="clock num" id="restClock">0:00</span>
    <span class="lbl">Descanso</span>
    <button class="btn sm" id="restLen">90s</button>
    <button class="iconbtn" id="restPlay" aria-label="Iniciar descanso">${icon("play", 18)}</button>`;
  clockEl = bar.querySelector("#restClock");
  lenEl = bar.querySelector("#restLen");
  playEl = bar.querySelector("#restPlay");

  lenEl.onclick = () => {
    DB.settings.restIdx = (DB.settings.restIdx + 1) % lens().length;
    save();
    if (tick) start(); else { left = len(); paint(); }
  };
  playEl.onclick = () => (tick ? stop() : start());

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && tick) { left = (endAt - Date.now()) / 1000; paint(); }
  });

  left = len();
  paint();
}

function paint() {
  clockEl.textContent = fmtClock(Math.max(0, left));
  clockEl.classList.toggle("running", !!tick);
  lenEl.textContent = len() + "s";
  playEl.innerHTML = icon(tick ? "pause" : "play", 18);
}

export function start() {
  clearInterval(tick);
  endAt = Date.now() + len() * 1000;
  left = len();
  tick = setInterval(() => {
    left = (endAt - Date.now()) / 1000;
    if (left <= 0) { vibrate([180, 90, 180]); stop(); return; }
    paint();
  }, 250);
  paint();
}

export function stop() {
  clearInterval(tick);
  tick = null;
  left = len();
  paint();
}

export function showRest(on) {
  if (!bar) return;
  bar.hidden = !on;
  /* a barra flutua sobre o conteúdo — o corpo ganha folga extra embaixo */
  document.body.classList.toggle("has-rest", !!on);
  if (!on && tick) stop();
}
